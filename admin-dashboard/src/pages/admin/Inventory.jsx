import React, { useEffect, useState } from 'react';
import inventoryApi from '../../api/inventoryApi';

export default function Inventory() {
    const [inventoryList, setInventoryList] = useState([]);
    const [filteredList, setFilteredList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    // State cho Modal Form
    const [showForm, setShowForm] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({ productId: '', stock: '' });

    // 1. Fetch dữ liệu
    const fetchInventory = async () => {
        setLoading(true);
        try {
            const response = await inventoryApi.getAll();
            const data = response.data || response || [];
            setInventoryList(Array.isArray(data) ? data : []);
            setFilteredList(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error("Lỗi khi tải kho:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchInventory();
    }, []);

    // 2. Xử lý Tìm kiếm
    useEffect(() => {
        if (!searchTerm.trim()) {
            setFilteredList(inventoryList);
        } else {
            const lowercasedTerm = searchTerm.toLowerCase();
            const filtered = inventoryList.filter(item => 
                item.productId?.toString().includes(lowercasedTerm)
            );
            setFilteredList(filtered);
        }
    }, [searchTerm, inventoryList]);

    // 3. Mở Form Thêm/Sửa
    const handleOpenAdd = () => {
        setIsEditing(false);
        setFormData({ productId: '', stock: '' });
        setShowForm(true);
    };

    const handleOpenEdit = (item) => {
        setIsEditing(true);
        setFormData({ productId: item.productId, stock: item.stock });
        setShowForm(true);
    };

    // 4. Lưu Dữ Liệu (POST/PUT)
    const handleSave = async (e) => {
        e.preventDefault();
        try {
            // Chuẩn hóa dữ liệu sang kiểu số
            const payload = {
                productId: parseInt(formData.productId),
                stock: parseInt(formData.stock)
            };

            if (isEditing) {
                // Backend dùng productId để update
                await inventoryApi.update(payload.productId, payload);
            } else {
                await inventoryApi.create(payload);
            }
            
            setShowForm(false);
            fetchInventory(); // Tải lại bảng sau khi lưu
            alert(isEditing ? "Cập nhật thành công!" : "Nhập kho thành công!");
        } catch (error) {
            console.error("Lỗi khi lưu kho:", error);
            alert("Thao tác thất bại, vui lòng kiểm tra xem Mã SP đã tồn tại trong kho chưa!");
        }
    };

    // 5. Xóa dữ liệu
    const handleDelete = async (productId) => {
        if (window.confirm(`Bạn có chắc chắn muốn xóa sản phẩm mang ID #${productId} khỏi kho?`)) {
            try {
                await inventoryApi.delete(productId); // Backend nhận productId
                fetchInventory();
            } catch (error) {
                console.error("Lỗi khi xóa:", error);
                alert("Xóa thất bại!");
            }
        }
    };

    return (
        <div className="space-y-6 animate-fade-in p-6 bg-slate-50 min-h-screen">
            {/* Header & Actions */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Inventory Management</h1>
                    <p className="text-slate-500 text-sm mt-1">Quản lý số lượng và tình trạng sản phẩm trong kho.</p>
                </div>
                <div className="flex items-center gap-3 w-full md:w-auto">
                    <input 
                        type="text" 
                        placeholder="Tìm theo Mã sản phẩm..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="bg-white border border-slate-200 text-sm rounded-xl px-4 py-2.5 outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all w-full md:w-64"
                    />
                    <button 
                        onClick={handleOpenAdd}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors shadow-sm shadow-blue-600/20 flex-shrink-0"
                    >
                        + Nhập kho
                    </button>
                </div>
            </div>

            {/* Modal Form */}
            {showForm && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <form onSubmit={handleSave} className="bg-white p-6 rounded-2xl w-full max-w-sm shadow-xl transform transition-all">
                        <div className="flex justify-between items-center mb-5">
                            <h2 className="font-bold text-xl text-slate-800">
                                {isEditing ? 'Cập nhật Tồn kho' : 'Nhập kho mới'}
                            </h2>
                            <button type="button" onClick={() => setShowForm(false)} className="text-slate-400 hover:text-slate-600 text-2xl leading-none">&times;</button>
                        </div>
                        
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Mã Sản Phẩm (Product ID)</label>
                                <input 
                                    type="number" 
                                    required
                                    disabled={isEditing} // Không cho sửa ID nếu đang Edit
                                    className={`w-full border border-slate-200 px-4 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${isEditing ? 'bg-slate-100 cursor-not-allowed' : ''}`}
                                    placeholder="VD: 101" 
                                    value={formData.productId} 
                                    onChange={e => setFormData({...formData, productId: e.target.value})} 
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Số lượng (Stock)</label>
                                <input 
                                    type="number" 
                                    required
                                    min="0"
                                    className="w-full border border-slate-200 px-4 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                                    placeholder="VD: 50" 
                                    value={formData.stock} 
                                    onChange={e => setFormData({...formData, stock: e.target.value})} 
                                />
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 mt-8">
                            <button type="button" onClick={() => setShowForm(false)} className="px-5 py-2.5 text-slate-600 hover:bg-slate-100 rounded-xl text-sm font-semibold transition-colors">Hủy</button>
                            <button type="submit" className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold shadow-sm transition-colors">
                                {isEditing ? 'Lưu cập nhật' : 'Thêm vào kho'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Table */}
            <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 text-slate-500 text-[11px] font-bold uppercase tracking-wider border-b border-slate-100">
                                <th className="p-5">ID Bản ghi</th>
                                <th className="p-5">Mã SP (Product ID)</th>
                                <th className="p-5">Tồn kho (Stock)</th>
                                <th className="p-5">Tình trạng</th>
                                <th className="p-5 text-right">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                            {loading ? (
                                <tr><td colSpan="5" className="p-8 text-center text-slate-400">Đang tải dữ liệu từ API...</td></tr>
                            ) : filteredList.length === 0 ? (
                                <tr><td colSpan="5" className="p-8 text-center text-slate-400">Không tìm thấy sản phẩm nào trong kho.</td></tr>
                            ) : (
                                filteredList.map((item) => (
                                    <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                                        <td className="p-5 font-semibold text-slate-400">#{item.id}</td>
                                        <td className="p-5 font-semibold text-slate-900">SP-{item.productId}</td>
                                        <td className="p-5 font-bold text-blue-600">{item.stock}</td>
                                        <td className="p-5">
                                            {item.stock > 0 ? (
                                                <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold">Còn hàng</span>
                                            ) : (
                                                <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-xs font-semibold">Hết hàng</span>
                                            )}
                                        </td>
                                        <td className="p-5 text-right space-x-3">
                                            <button 
                                                onClick={() => handleOpenEdit(item)}
                                                className="text-blue-500 hover:text-blue-700 font-medium"
                                            >
                                                Sửa
                                            </button>
                                            <button 
                                                onClick={() => handleDelete(item.productId)}
                                                className="text-red-500 hover:text-red-700 font-medium"
                                            >
                                                Xóa
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                
                {/* Footer / Pagination Info */}
                <div className="p-4 border-t border-slate-100 flex items-center justify-between text-sm text-slate-500 bg-slate-50/50">
                    <span className="font-medium">Tổng số: <span className="text-slate-800">{filteredList.length}</span> bản ghi</span>
                </div>
            </div>
        </div>
    );
}