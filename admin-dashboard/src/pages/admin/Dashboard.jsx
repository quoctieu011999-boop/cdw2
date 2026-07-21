import React, { useState, useEffect } from 'react';
import userApi from '../../api/userApi';
import productApi from '../../api/productApi';
import orderApi from '../../api/orderApi';

export default function Dashboard() {
    const [loading, setLoading] = useState(true);
    const [statsData, setStatsData] = useState({
        totalVehicles: 0,
        rented: 0,
        maintenance: 0,
        available: 0,
        revenue: 0
    });
    const [recentOrders, setRecentOrders] = useState([]);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                // Gọi song song 3 API để tối ưu tốc độ load
                const [usersRes, productsRes, ordersRes] = await Promise.all([
                    userApi.getAll(),
                    productApi.getAll(),
                    orderApi.getAll()
                ]);

                // Xử lý dữ liệu trả về
                const users = Array.isArray(usersRes.data || usersRes) ? (usersRes.data || usersRes) : [];
                const products = Array.isArray(productsRes.data || productsRes) ? (productsRes.data || productsRes) : [];
                const orders = Array.isArray(ordersRes.data || ordersRes) ? (ordersRes.data || ordersRes) : [];

                // 1. TÍNH TOÁN THỐNG KÊ (STATS)
                const totalVehicles = products.length;
                const rented = products.filter(p => p.status === 'Rented').length;
                const maintenance = products.filter(p => p.status === 'Maintenance').length;
                const available = products.filter(p => p.status === 'Available' || !p.status).length;
                const revenue = orders.reduce((sum, order) => sum + (order.totalAmount || 0), 0);

                setStatsData({ totalVehicles, rented, maintenance, available, revenue });

                // 2. XỬ LÝ ĐƠN HÀNG GẦN ĐÂY (Lấy 5 đơn mới nhất)
                const latestOrders = [...orders].reverse().slice(0, 5);
                const mappedOrders = latestOrders.map(order => {
                    // Dò tìm tên Khách hàng
                    const customerName = users.find(u => u.id === order.userId)?.name || `User #${order.userId}`;
                    
                    // Dò tìm tên Xe (Lấy xe đầu tiên trong danh sách mua)
                    const firstItemProdId = order.orderItems?.[0]?.productId;
                    const vehicleName = firstItemProdId 
                        ? (products.find(p => p.id === firstItemProdId)?.name || `Xe ID #${firstItemProdId}`) 
                        : 'Không xác định';

                    // Xử lý hiển thị nếu mua nhiều xe
                    const vehicleDisplay = order.orderItems?.length > 1 
                        ? `${vehicleName} (+${order.orderItems.length - 1} xe khác)` 
                        : vehicleName;

                    // Parse ngày tháng
                    let dateStr = 'N/A';
                    if (order.createdAt) {
                        const dateObj = Array.isArray(order.createdAt) 
                            ? new Date(order.createdAt[0], order.createdAt[1] - 1, order.createdAt[2])
                            : new Date(order.createdAt);
                        dateStr = dateObj.toLocaleDateString('vi-VN');
                    }

                    return {
                        id: `#ORD-${order.id}`,
                        customer: customerName,
                        vehicle: vehicleDisplay,
                        status: order.status || 'CREATED',
                        date: dateStr
                    };
                });

                setRecentOrders(mappedOrders);
            } catch (error) {
                console.error("Lỗi khi tải dữ liệu Dashboard:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    // Tính toán phần trăm cho thanh Progress Bar
    const availablePercent = statsData.totalVehicles > 0 ? Math.round((statsData.available / statsData.totalVehicles) * 100) : 0;
    const maintenancePercent = statsData.totalVehicles > 0 ? Math.round((statsData.maintenance / statsData.totalVehicles) * 100) : 0;

    // Cấu hình mảng stats hiển thị
    const stats = [
        { 
            title: "Tổng số xe (Vehicles)", 
            value: statsData.totalVehicles, 
            trend: "Thực tế", 
            isPositive: true,
            icon: "🚗" 
        },
        { 
            title: "Đang cho thuê (Active)", 
            value: statsData.rented, 
            trend: "Đang chạy", 
            isPositive: true,
            icon: "🔑" 
        },
        { 
            title: "Tổng doanh thu", 
            value: `${statsData.revenue.toLocaleString()}đ`, 
            trend: "Tất cả", 
            isPositive: true,
            icon: "📈" 
        },
        { 
            title: "Bảo dưỡng (Maintenance)", 
            value: statsData.maintenance, 
            trend: "Cần chú ý", 
            isPositive: false,
            icon: "🛠️" 
        },
    ];

    if (loading) {
        return <div className="p-8 text-center text-slate-500 animate-pulse">Đang đồng bộ dữ liệu hệ thống...</div>;
    }

    return (
        <div className="space-y-8 animate-fade-in p-6 bg-slate-50 min-h-screen">
            {/* Header của Dashboard */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">
                        Overview Dashboard
                    </h1>
                    <p className="text-slate-500 text-sm mt-1">
                        Chào mừng trở lại! Đây là tổng quan hoạt động hệ thống ERP TOY dựa trên dữ liệu thực.
                    </p>
                </div>
                <button 
                    onClick={() => window.location.href = '/orders'}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors shadow-sm shadow-blue-600/20"
                >
                    + Tạo đơn hàng mới
                </button>
            </div>

            {/* Lưới thẻ thống kê (Stats Grid) */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat, index) => (
                    <div key={index} className="bg-white border border-slate-100 p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start mb-4">
                            <div className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center text-2xl shadow-sm">
                                {stat.icon}
                            </div>
                            <span className={`text-[10px] uppercase tracking-wider font-bold px-2.5 py-1.5 rounded-full ${
                                stat.isPositive ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
                            }`}>
                                {stat.trend}
                            </span>
                        </div>
                        <h3 className="text-slate-500 text-sm font-semibold mb-1">{stat.title}</h3>
                        <p className="text-3xl font-bold text-slate-800">{stat.value}</p>
                    </div>
                ))}
            </div>

            {/* Khu vực Bảng dữ liệu và Biểu đồ */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Bảng đơn hàng (Chiếm 2/3 không gian) */}
                <div className="lg:col-span-2 bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden flex flex-col">
                    <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-white">
                        <h3 className="font-bold text-slate-800 text-lg">Đơn hàng gần đây</h3>
                        <button onClick={() => window.location.href = '/orders'} className="text-blue-600 text-sm font-semibold hover:bg-blue-50 px-3 py-1.5 rounded-lg transition-colors">Xem tất cả</button>
                    </div>
                    <div className="overflow-x-auto flex-1">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50 text-slate-500 text-[11px] font-bold uppercase tracking-wider">
                                    <th className="p-5 border-b border-slate-100">Mã Đơn</th>
                                    <th className="p-5 border-b border-slate-100">Khách hàng</th>
                                    <th className="p-5 border-b border-slate-100">Xe</th>
                                    <th className="p-5 border-b border-slate-100">Ngày tạo</th>
                                    <th className="p-5 border-b border-slate-100">Trạng thái</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                                {recentOrders.length > 0 ? recentOrders.map((order, index) => (
                                    <tr key={index} className="hover:bg-slate-50/50 transition-colors">
                                        <td className="p-5 font-bold text-slate-800">{order.id}</td>
                                        <td className="p-5 font-medium">{order.customer}</td>
                                        <td className="p-5 text-blue-600 font-medium">{order.vehicle}</td>
                                        <td className="p-5 text-slate-500">{order.date}</td>
                                        <td className="p-5">
                                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                                order.status === 'CREATED' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-700'
                                            }`}>
                                                {order.status}
                                            </span>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr><td colSpan="5" className="p-8 text-center text-slate-400">Chưa có đơn hàng nào trong hệ thống.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Khung nhỏ: Tình trạng bãi xe */}
                <div className="bg-white border border-slate-100 rounded-2xl shadow-sm p-6 flex flex-col justify-between">
                    <div>
                        <h3 className="font-bold text-slate-800 text-lg mb-6">Tình trạng bãi xe</h3>
                        
                        <div className="space-y-6">
                            {/* Thanh 1: Sẵn sàng */}
                            <div>
                                <div className="flex justify-between text-sm mb-2">
                                    <span className="text-slate-600 font-medium">Sẵn sàng cho thuê</span>
                                    <span className="font-bold text-green-600">{availablePercent}%</span>
                                </div>
                                <div className="w-full bg-slate-100 rounded-full h-2.5">
                                    <div className="bg-green-500 h-2.5 rounded-full transition-all duration-1000" style={{ width: `${availablePercent}%` }}></div>
                                </div>
                                <p className="text-xs text-slate-400 mt-1">{statsData.available} / {statsData.totalVehicles} xe</p>
                            </div>
                            
                            {/* Thanh 2: Bảo dưỡng */}
                            <div>
                                <div className="flex justify-between text-sm mb-2">
                                    <span className="text-slate-600 font-medium">Đang bảo dưỡng</span>
                                    <span className="font-bold text-amber-600">{maintenancePercent}%</span>
                                </div>
                                <div className="w-full bg-slate-100 rounded-full h-2.5">
                                    <div className="bg-amber-500 h-2.5 rounded-full transition-all duration-1000" style={{ width: `${maintenancePercent}%` }}></div>
                                </div>
                                <p className="text-xs text-slate-400 mt-1">{statsData.maintenance} / {statsData.totalVehicles} xe</p>
                            </div>
                        </div>
                    </div>
                    
                    <button 
                        onClick={() => window.location.href = '/inventory'}
                        className="w-full mt-8 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 py-3 rounded-xl text-sm font-semibold transition-colors"
                    >
                        Quản lý chi tiết kho
                    </button>
                </div>

            </div>
        </div>
    );
}