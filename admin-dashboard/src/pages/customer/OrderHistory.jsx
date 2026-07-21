import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, LogOut, ChevronLeft, Package, CalendarDays, Clock, CheckCircle2 } from 'lucide-react';
import orderApi from '../../api/orderApi'; 

export default function OrderHistory() {
    const navigate = useNavigate();
    
    const [currentUser, setCurrentUser] = useState(null);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Đọc thông tin user thật từ localStorage
        const storedUser = JSON.parse(localStorage.getItem('user'));
        
        if (!storedUser) {
            alert("Vui lòng đăng nhập để xem lịch sử đặt xe!");
            navigate('/login');
            return;
        }
        
        setCurrentUser(storedUser);

        // Hàm gọi API lấy danh sách đơn hàng của User từ Backend
        const fetchMyOrders = async () => {
            try {
                const response = await orderApi.getByUserId(storedUser.id);
                const data = response.data || response || [];
                setOrders(data);
            } catch (error) {
                console.error("Lỗi khi tải lịch sử đơn hàng:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchMyOrders();
    }, [navigate]);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setCurrentUser(null);
        navigate('/'); 
    };

    // Hàm format ngày giờ từ DB (LocalDateTime) sang định dạng hiển thị đẹp
    const formatDate = (dateString) => {
        if (!dateString) return "Chưa cập nhật";
        const date = new Date(dateString);
        return date.toLocaleDateString('vi-VN');
    };

    // Hàm render màu sắc badge trạng thái
    const renderStatusBadge = (status) => {
        switch(status) {
            case 'CREATED':
            case 'PENDING':
                return <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30"><Clock size={14}/> Chờ duyệt</span>;
            case 'CONFIRMED':
                return <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-500/20 text-blue-400 border border-blue-500/30"><Package size={14}/> Đã xác nhận</span>;
            case 'COMPLETED':
                return <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-green-500/20 text-green-400 border border-green-500/30"><CheckCircle2 size={14}/> Hoàn thành</span>;
            default:
                return <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-700 text-slate-300">{status || 'Không rõ'}</span>;
        }
    };

    const fallbackImage = "https://images.unsplash.com/photo-1617531653332-bd46c24f2068?q=80&w=1000&auto=format&fit=crop";

    return (
        <div className="bg-slate-900 min-h-screen text-slate-50 font-sans selection:bg-blue-500 selection:text-white pb-20">
            
            {/* NAVBAR */}
            <nav className="w-full z-50 px-8 py-6 flex justify-between items-center bg-slate-900 border-b border-slate-800">
                <Link to="/" className="text-2xl font-black tracking-tighter text-white flex items-center gap-2 hover:opacity-80 transition-opacity">
                    <span className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center text-sm shadow-[0_0_15px_rgba(37,99,235,0.5)]">T</span>
                    LUXURY<span className="text-blue-500 font-light">RIDE</span>
                </Link>
                
                <div className="flex items-center gap-4">
                    {currentUser && (
                        <div className="flex items-center gap-5 pl-5 border-l border-slate-700/60">
                            <div className="flex items-center gap-3 group">
                                <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-blue-600 to-cyan-400 flex items-center justify-center text-sm font-bold text-white shadow-lg shadow-blue-500/30">
                                    {currentUser.name.charAt(0).toUpperCase()}
                                </div>
                                <div className="hidden md:block text-left">
                                    <div className="text-sm font-bold text-white">{currentUser.name}</div>
                                </div>
                            </div>
                            <button onClick={handleLogout} className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-400/10 rounded-full transition-all ml-2" title="Đăng xuất">
                                <LogOut size={20} />
                            </button>
                        </div>
                    )}
                </div>
            </nav>

            {/* MAIN CONTENT */}
            <div className="max-w-5xl mx-auto px-8 mt-12 animate-fade-in">
                
                <div className="flex items-center gap-4 mb-8">
                    <Link to="/" className="p-2 bg-slate-800 text-slate-400 hover:text-blue-400 hover:bg-slate-700 rounded-full transition-colors">
                        <ChevronLeft size={24} />
                    </Link>
                    <h1 className="text-3xl font-black text-white">Lịch sử đặt xe</h1>
                </div>

                {loading ? (
                    <div className="text-center py-20 text-blue-400 animate-pulse">Đang nạp dữ liệu từ hệ thống...</div>
                ) : orders.length === 0 ? (
                    <div className="bg-slate-800/30 border border-slate-700/50 rounded-3xl p-16 text-center flex flex-col items-center">
                        <Package size={48} className="text-slate-500 mb-4" />
                        <h2 className="text-xl font-bold text-white mb-2">Chưa có đơn hàng nào</h2>
                        <p className="text-slate-400 mb-6">Bạn chưa thực hiện chuyến đi nào cùng chúng tôi.</p>
                        <Link to="/" className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2.5 rounded-xl font-bold transition-all shadow-lg">Bắt đầu khám phá</Link>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {orders.map((order) => (
                            <div key={order.id} className="bg-slate-800/40 border border-slate-700 rounded-2xl overflow-hidden hover:border-slate-600 transition-colors">
                                
                                {/* Header Đơn hàng */}
                                <div className="bg-slate-800/80 px-6 py-4 flex flex-col md:flex-row justify-between items-start md:items-center border-b border-slate-700 gap-4">
                                    <div>
                                        <div className="text-sm text-slate-400 mb-1">Mã đơn: <span className="font-bold text-white">#{order.id}</span></div>
                                        <div className="text-sm flex items-center gap-2 text-slate-400">
                                            <CalendarDays size={14}/> Ngày đặt: {formatDate(order.createdAt)}
                                        </div>
                                    </div>
                                    <div>{renderStatusBadge(order.status)}</div>
                                </div>

                                {/* Danh sách xe trong đơn */}
                                <div className="p-6 space-y-6">
                                    {order.items && order.items.map((item, index) => {
                                        const rentDays = item.rentDays || 1;
                                        const price = item.price || 0;
                                        
                                        return (
                                            <div key={index} className="flex gap-4 items-center">
                                                <img src={item.image || fallbackImage} alt={item.productName || item.name || 'Xe'} className="w-24 h-16 object-cover rounded-lg border border-slate-700" />
                                                <div className="flex-grow">
                                                    <h4 className="font-bold text-white">{item.productName || item.name || `Mã xe: ${item.productId}`}</h4>
                                                    <div className="text-sm text-slate-400">Thời gian thuê: {rentDays} ngày</div>
                                                </div>
                                                <div className="text-right font-bold text-slate-300">
                                                    {(price * rentDays).toLocaleString('vi-VN')}đ
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>

                                {/* Footer Đơn hàng */}
                                <div className="bg-slate-900/50 px-6 py-4 flex justify-between items-center border-t border-slate-700">
                                    <div className="text-slate-400">Tổng tiền thanh toán:</div>
                                    <div className="text-2xl font-black text-blue-400">{(order.totalAmount || 0).toLocaleString('vi-VN')}đ</div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}