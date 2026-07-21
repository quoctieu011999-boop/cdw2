import React, { useEffect, useState } from 'react';
import orderApi from '../../api/orderApi'; 

export default function Orders() {
    const [orders, setOrders] = useState([]);
    const [filteredOrders, setFilteredOrders] = useState([]); 
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState(''); 

    // State quản lý Modal
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [isDetailOpen, setIsDetailOpen] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState(null);

    // State cho Form tạo đơn hàng mới
    const [formData, setFormData] = useState({
        userId: '',
        items: [{ productId: '', quantity: 1 }] 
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
            setFilteredOrders(reversedData); 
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

    // 5. Hàm Helper Format Ngày tháng
    const formatDate = (dateInput) => {
        if (!dateInput) return "Chưa cập nhật";
        if (Array.isArray(dateInput)) {
            return `${dateInput[0]}-${dateInput[1].toString().padStart(2, '0')}-${dateInput[2].toString().padStart(2, '0')} ${dateInput[3].toString().padStart(2, '0')}:${dateInput[4].toString().padStart(2, '0')}`;
        }
        return new Date(dateInput).toLocaleString('vi-VN');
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
                                            {formatDate(order.createdAt)}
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

            {/* Modal Chi tiết */}
            {isDetailOpen && selectedOrder && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl">
                        {/* Header */}
                        <div className="flex justify-between items-center px-6 py-5 border-b">
                            <div>
                                <h2 className="text-2xl font-bold text-slate-800">
                                    Chi tiết đơn hàng
                                </h2>
                                <p className="text-slate-500 mt-1">
                                    ORD-{selectedOrder.id}
                                </p>
                            </div>
                            <button
                                onClick={() => setIsDetailOpen(false)}
                                className="text-2xl text-slate-400 hover:text-red-500"
                            >
                                ×
                            </button>
                        </div>

                        {/* Body */}
                        <div className="p-6">
                            {/* Thông tin đơn */}
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-6 mb-8">
                                <div>
                                    <p className="text-xs uppercase text-slate-500">Mã đơn</p>
                                    <p className="font-semibold">ORD-{selectedOrder.id}</p>
                                </div>
                                <div>
                                    <p className="text-xs uppercase text-slate-500">Khách hàng</p>
                                    <p className="font-semibold">ID: {selectedOrder.userId}</p>
                                </div>
                                <div>
                                    <p className="text-xs uppercase text-slate-500">Trạng thái</p>
                                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                        selectedOrder.status === "COMPLETED"
                                            ? "bg-green-100 text-green-700"
                                            : selectedOrder.status === "PENDING"
                                            ? "bg-yellow-100 text-yellow-700"
                                            : "bg-red-100 text-red-700"
                                    }`}>
                                        {selectedOrder.status}
                                    </span>
                                </div>
                                <div>
                                    <p className="text-xs uppercase text-slate-500">Ngày tạo</p>
                                    <p className="font-semibold">{formatDate(selectedOrder.createdAt)}</p>
                                </div>
                                <div>
                                    <p className="text-xs uppercase text-slate-500">Ngày cập nhật</p>
                                    <p className="font-semibold">{formatDate(selectedOrder.updatedAt)}</p>
                                </div>
                                <div>
                                    <p className="text-xs uppercase text-slate-500">Tổng tiền</p>
                                    <p className="font-bold text-blue-600">
                                        {Number(selectedOrder.totalAmount || 0).toLocaleString("vi-VN")}đ
                                    </p>
                                </div>
                            </div>

                            {/* Danh sách sản phẩm */}
                            <div className="border rounded-xl overflow-hidden">
                                <table className="w-full">
                                    <thead className="bg-slate-100">
                                        <tr>
                                            <th className="text-left px-4 py-3">STT</th>
                                            <th className="text-left px-4 py-3">ID Sản phẩm</th>
                                            <th className="text-center px-4 py-3">Số lượng</th>
                                            <th className="text-right px-4 py-3">Đơn giá</th>
                                            <th className="text-right px-4 py-3">Thành tiền</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {selectedOrder.items?.map((item, index) => (
                                            <tr key={index} className="border-t">
                                                <td className="px-4 py-3">{index + 1}</td>
                                                <td className="px-4 py-3">#{item.productId}</td>
                                                <td className="text-center px-4 py-3">{item.quantity}</td>
                                                <td className="text-right px-4 py-3">
                                                    {Number(item.price).toLocaleString("vi-VN")}đ
                                                </td>
                                                <td className="text-right px-4 py-3 font-semibold text-blue-600">
                                                    {(item.quantity * item.price).toLocaleString("vi-VN")}đ
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Tổng tiền */}
                            <div className="bg-slate-50 rounded-xl p-5 mt-6">
                                <div className="flex justify-between mb-2">
                                    <span>Tạm tính</span>
                                    <span>{Number(selectedOrder.totalAmount || 0).toLocaleString("vi-VN")}đ</span>
                                </div>
                                <div className="flex justify-between mb-2">
                                    <span>Phí vận chuyển</span>
                                    <span>0đ</span>
                                </div>
                                <div className="border-t pt-3 flex justify-between">
                                    <span className="font-bold text-lg">Tổng thanh toán</span>
                                    <span className="text-2xl font-bold text-blue-600">
                                        {Number(selectedOrder.totalAmount || 0).toLocaleString("vi-VN")}đ
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}