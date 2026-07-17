import React, { useEffect, useState } from 'react';
import orderApi from '../api/orderApi'; 

export default function Orders() {
    const [orders, setOrders] = useState([]);
    const [filteredOrders, setFilteredOrders] = useState([]); // State lưu danh sách đã lọc
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState(''); // State lưu từ khóa tìm kiếm

    // State quản lý Modal
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [isDetailOpen, setIsDetailOpen] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState(null);

    // State cho Form tạo đơn hàng mới
    const [formData, setFormData] = useState({
        userId: '',
        items: [{ productId: '', quantity: 1 }] // Khởi tạo sẵn 1 dòng sản phẩm trống
    });
    const [isSubmitting, setIsSubmitting] = useState(false);

    // 1. Fetch danh sách đơn hàng
    const fetchOrders = async () => {
        setLoading(true);
        try {
            const response = await orderApi.getAll();
            const data = response.data || response || [];
            // Đảo ngược mảng để đơn mới nhất lên đầu
            const reversedData = Array.isArray(data) ? data.reverse() : [];
            setOrders(reversedData);
            setFilteredOrders(reversedData); // Cập nhật luôn cho danh sách lọc ban đầu
        } catch (error) {
            console.error("Lỗi khi tải đơn hàng:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchOrders(); }, []);

    // Xử lý logic tìm kiếm
    useEffect(() => {
        if (!searchTerm.trim()) {
            setFilteredOrders(orders);
        } else {
            const term = searchTerm.toLowerCase();
            const filtered = orders.filter(order => 
                order.id?.toString().includes(term) ||
                order.userId?.toString().includes(term)
            );
            setFilteredOrders(filtered);
        }
    }, [searchTerm, orders]);

    // 2. Xử lý Form động (Thêm/Xóa dòng sản phẩm)
    const handleAddItem = () => {
        setFormData(prev => ({
            ...prev,
            items: [...prev.items, { productId: '', quantity: 1 }]
        }));
    };

    const handleRemoveItem = (index) => {
        const newItems = formData.items.filter((_, i) => i !== index);
        setFormData(prev => ({ ...prev, items: newItems }));
    };

    const handleItemChange = (index, field, value) => {
        const newItems = [...formData.items];
        newItems[index][field] = field === 'quantity' ? parseInt(value) || 1 : value;
        setFormData(prev => ({ ...prev, items: newItems }));
    };

    // 3. Submit tạo đơn hàng
    const handleSubmitCreate = async (e) => {
        e.preventDefault();
        
        // Validate cơ bản
        if (!formData.userId) return alert("Vui lòng nhập ID Khách hàng!");
        if (formData.items.length === 0) return alert("Đơn hàng phải có ít nhất 1 sản phẩm!");
        
        const hasEmptyProduct = formData.items.some(item => !item.productId);
        if (hasEmptyProduct) return alert("Vui lòng nhập đầy đủ ID Sản phẩm!");

        try {
            setIsSubmitting(true);
            // Chuẩn bị payload khớp với OrderRequest bên Java
            const payload = {
                userId: parseInt(formData.userId),
                items: formData.items.map(item => ({
                    productId: parseInt(item.productId),
                    quantity: item.quantity
                }))
            };

            await orderApi.create(payload); 
            
            alert("Tạo đơn hàng thành công!");
            setIsCreateOpen(false);
            setFormData({ userId: '', items: [{ productId: '', quantity: 1 }] });
            fetchOrders(); // Load lại bảng
        } catch (error) {
            console.error("Lỗi tạo đơn:", error);
            alert(error.response?.data || "Lỗi tạo đơn hàng. Vui lòng kiểm tra lại ID Khách hàng hoặc Sản phẩm!");
        } finally {
            setIsSubmitting(false);
        }
    };

    // 4. Mở modal chi tiết
    const openDetailModal = (order) => {
        setSelectedOrder(order);
        setIsDetailOpen(true);
    };

    return (
        <div className="space-y-6 animate-fade-in p-6 bg-slate-50 min-h-screen">
            {/* Header & Actions */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Quản lý Đơn hàng</h1>
                    <p className="text-slate-500 text-sm mt-1">Theo dõi và tạo mới các đơn hàng trong hệ thống.</p>
                </div>
                <div className="flex items-center gap-3 w-full md:w-auto">
                    {/* Thanh tìm kiếm */}
                    <input 
                        type="text" 
                        placeholder="Tìm Mã đơn, ID Khách hàng..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="bg-white border border-slate-200 text-sm rounded-xl px-4 py-2.5 outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all w-full md:w-64"
                    />
                    <button 
                        onClick={() => setIsCreateOpen(true)}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors shadow-sm shadow-blue-600/20 flex items-center gap-2 flex-shrink-0"
                    >
                        <span>+</span> Tạo đơn mới
                    </button>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 text-slate-500 text-[11px] font-bold uppercase tracking-wider border-b border-slate-100">
                                <th className="p-5">Mã Đơn</th>
                                <th className="p-5">Khách Hàng (ID)</th>
                                <th className="p-5">Tổng Tiền</th>
                                <th className="p-5">Ngày tạo</th>
                                <th className="p-5">Trạng Thái</th>
                                <th className="p-5 text-right">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                            {loading ? (
                                <tr><td colSpan="6" className="p-8 text-center text-slate-400">Đang tải dữ liệu...</td></tr>
                            ) : filteredOrders.length > 0 ? (
                                filteredOrders.map((order) => (
                                    <tr key={order.id} className="hover:bg-slate-50/50 transition-colors">
                                        <td className="p-5 font-semibold text-slate-900">#ORD-{order.id}</td>
                                        <td className="p-5 font-medium">User #{order.userId}</td>
                                        <td className="p-5 font-semibold text-blue-600">{(order.totalAmount || 0).toLocaleString()}đ</td>
                                        <td className="p-5 text-slate-500">
                                            {/* Parse ngày giờ tùy theo định dạng backend trả về */}
                                            {order.createdAt ? new Date(
                                                Array.isArray(order.createdAt) 
                                                ? `${order.createdAt[0]}-${order.createdAt[1]}-${order.createdAt[2]}T${order.createdAt[3]}:${order.createdAt[4]}`
                                                : order.createdAt
                                            ).toLocaleString('vi-VN') : 'N/A'}
                                        </td>
                                        <td className="p-5">
                                            <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold">
                                                {order.status || 'CREATED'}
                                            </span>
                                        </td>
                                        <td className="p-5 text-right">
                                            <button 
                                                onClick={() => openDetailModal(order)}
                                                className="text-blue-500 hover:text-blue-700 font-medium px-3 py-1.5 rounded-lg hover:bg-blue-50 transition-colors"
                                            >
                                                Chi tiết
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr><td colSpan="6" className="p-8 text-center text-slate-400">Không có đơn hàng nào.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* MODAL: TẠO ĐƠN MỚI */}
            {isCreateOpen && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <form onSubmit={handleSubmitCreate} className="bg-white p-6 rounded-2xl w-full max-w-xl shadow-xl max-h-[90vh] flex flex-col">
                        <div className="flex justify-between items-center mb-5 pb-4 border-b border-slate-100">
                            <h2 className="font-bold text-xl text-slate-800">Tạo Đơn Hàng Mới</h2>
                            <button type="button" onClick={() => setIsCreateOpen(false)} className="text-slate-400 hover:text-slate-600 text-2xl leading-none">&times;</button>
                        </div>
                        
                        <div className="overflow-y-auto flex-1 pr-2 space-y-6">
                            {/* Thông tin khách hàng */}
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">ID Khách Hàng</label>
                                <input 
                                    type="number" 
                                    className="w-full border border-slate-200 px-4 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-sm" 
                                    placeholder="Nhập ID Khách hàng (VD: 1)" 
                                    value={formData.userId} 
                                    onChange={e => setFormData({...formData, userId: e.target.value})} 
                                    required 
                                />
                            </div>

                            {/* Danh sách sản phẩm */}
                            <div>
                                <div className="flex justify-between items-center mb-3">
                                    <label className="block text-sm font-semibold text-slate-700">Danh sách Sản phẩm</label>
                                    <button 
                                        type="button" 
                                        onClick={handleAddItem}
                                        className="text-xs font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition-colors"
                                    >
                                        + Thêm sản phẩm
                                    </button>
                                </div>
                                
                                <div className="space-y-3">
                                    {formData.items.map((item, index) => (
                                        <div key={index} className="flex gap-3 items-start bg-slate-50 p-3 rounded-xl border border-slate-100 relative">
                                            <div className="flex-1">
                                                <label className="block text-[11px] font-semibold text-slate-500 uppercase mb-1">ID Sản Phẩm</label>
                                                <input 
                                                    type="number" 
                                                    className="w-full border border-slate-200 px-3 py-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20" 
                                                    placeholder="VD: 101" 
                                                    value={item.productId}
                                                    onChange={e => handleItemChange(index, 'productId', e.target.value)}
                                                    required
                                                />
                                            </div>
                                            <div className="w-24">
                                                <label className="block text-[11px] font-semibold text-slate-500 uppercase mb-1">Số lượng</label>
                                                <input 
                                                    type="number" 
                                                    min="1"
                                                    className="w-full border border-slate-200 px-3 py-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20" 
                                                    value={item.quantity}
                                                    onChange={e => handleItemChange(index, 'quantity', e.target.value)}
                                                    required
                                                />
                                            </div>
                                            {formData.items.length > 1 && (
                                                <button 
                                                    type="button" 
                                                    onClick={() => handleRemoveItem(index)}
                                                    className="mt-6 text-red-400 hover:text-red-600 p-2"
                                                    title="Xóa dòng này"
                                                >
                                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                                        <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                                                    </svg>
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-100">
                            <button type="button" onClick={() => setIsCreateOpen(false)} className="px-5 py-2.5 text-slate-600 hover:bg-slate-100 rounded-xl text-sm font-semibold transition-colors">Hủy</button>
                            <button 
                                type="submit" 
                                disabled={isSubmitting}
                                className={`px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold shadow-sm transition-colors ${isSubmitting ? 'opacity-70 cursor-not-allowed' : ''}`}
                            >
                                {isSubmitting ? 'Đang xử lý...' : 'Xác nhận Tạo Đơn'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* MODAL: CHI TIẾT ĐƠN HÀNG */}
            {isDetailOpen && selectedOrder && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white p-6 rounded-2xl w-full max-w-2xl shadow-xl max-h-[90vh] flex flex-col">
                        <div className="flex justify-between items-center mb-5 pb-4 border-b border-slate-100">
                            <div>
                                <h2 className="font-bold text-xl text-slate-800">Chi tiết đơn #ORD-{selectedOrder.id}</h2>
                                <p className="text-sm text-slate-500 mt-1">Khách hàng ID: {selectedOrder.userId}</p>
                            </div>
                            <button onClick={() => setIsDetailOpen(false)} className="text-slate-400 hover:text-slate-600 text-2xl leading-none">&times;</button>
                        </div>
                        
                        <div className="overflow-y-auto flex-1">
                            <h3 className="text-sm font-semibold text-slate-700 mb-3">Danh sách sản phẩm mua ({selectedOrder.orderItems?.length || 0})</h3>
                            {selectedOrder.orderItems && selectedOrder.orderItems.length > 0 ? (
                                <table className="w-full text-left border-collapse border border-slate-100 rounded-lg overflow-hidden">
                                    <thead className="bg-slate-50 text-slate-500 text-[11px] font-bold uppercase tracking-wider">
                                        <tr>
                                            <th className="p-3 border-b border-slate-100">ID Sản phẩm</th>
                                            <th className="p-3 border-b border-slate-100 text-center">Số lượng</th>
                                            <th className="p-3 border-b border-slate-100 text-right">Đơn giá lưu lúc mua</th>
                                            <th className="p-3 border-b border-slate-100 text-right">Thành tiền</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 text-sm">
                                        {selectedOrder.orderItems.map(item => (
                                            <tr key={item.id}>
                                                <td className="p-3 font-medium text-slate-800">#{item.productId}</td>
                                                <td className="p-3 text-center">{item.quantity}</td>
                                                <td className="p-3 text-right">{(item.price || 0).toLocaleString()}đ</td>
                                                <td className="p-3 text-right font-semibold text-blue-600">
                                                    {((item.price || 0) * (item.quantity || 1)).toLocaleString()}đ
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            ) : (
                                <div className="text-center p-6 bg-slate-50 rounded-xl text-slate-500 text-sm">
                                    Không có dữ liệu chi tiết sản phẩm cho đơn này.
                                </div>
                            )}
                        </div>

                        <div className="flex justify-between items-center mt-6 pt-4 border-t border-slate-100">
                            <span className="font-medium text-slate-500">Tổng cộng:</span>
                            <span className="text-xl font-bold text-blue-600">{(selectedOrder.totalAmount || 0).toLocaleString()}đ</span>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}