import React, { useEffect, useState } from 'react';
import productApi from '../../api/productApi';

export default function Products() {
    const [products, setProducts] = useState([]);
    const [filteredProducts, setFilteredProducts] = useState([]); // State lọc
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState(''); // State từ khóa
    
    const [showForm, setShowForm] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [formData, setFormData] = useState({ name: '', pricePerDay: '', image: '', licensePlate: '', status: 'Available' });

    const loadProducts = async () => {
        setLoading(true);
        try {
            const response = await productApi.getAll();
            const data = Array.isArray(response.data || response) ? (response.data || response) : [];
            setProducts(data);
            setFilteredProducts(data);
        } catch (error) {
            console.error("Lỗi khi tải dữ liệu:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { loadProducts(); }, []);

    // Xử lý tìm kiếm
    useEffect(() => {
        if (!searchTerm.trim()) {
            setFilteredProducts(products);
        } else {
            const term = searchTerm.toLowerCase();
            const filtered = products.filter(p => 
                p.name?.toLowerCase().includes(term) ||
                p.licensePlate?.toLowerCase().includes(term) ||
                p.id?.toString().includes(term)
            );
            setFilteredProducts(filtered);
        }
    }, [searchTerm, products]);

    const handleDelete = async (id) => {
        if (window.confirm("Bạn có chắc chắn muốn xóa xe này?")) {
            try {
                await productApi.delete(id);
                loadProducts();
            } catch (error) { alert("Lỗi xóa sản phẩm!"); }
        }
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 2 * 1024 * 1024) return alert("Vui lòng chọn ảnh nhỏ hơn 2MB!");
            const reader = new FileReader();
            reader.onloadend = () => setFormData(prev => ({ ...prev, image: reader.result }));
            reader.readAsDataURL(file);
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        try {
            if (editingProduct) await productApi.update(editingProduct.id, formData);
            else await productApi.create(formData);
            
            setShowForm(false);
            setEditingProduct(null);
            loadProducts();
        } catch (error) { alert("Lỗi lưu sản phẩm!"); }
    };

    return (
        <div className="space-y-6 animate-fade-in p-6 bg-slate-50 min-h-screen">
            {/* Header & Actions */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Quản lý xe (Sản phẩm)</h1>
                    <p className="text-slate-500 text-sm mt-1">Quản lý danh sách xe cho thuê, giá cả và trạng thái.</p>
                </div>
                <div className="flex items-center gap-3 w-full md:w-auto">
                    <input 
                        type="text" 
                        placeholder="Tìm tên xe, biển số, ID..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="bg-white border border-slate-200 text-sm rounded-xl px-4 py-2.5 outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all w-full md:w-64"
                    />
                    <button 
                        onClick={() => { 
                            setEditingProduct(null); 
                            setFormData({ name: '', pricePerDay: '', image: '', licensePlate: '', status: 'Available' });
                            setShowForm(true); 
                        }}
                        className="bg-blue-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700 flex-shrink-0"
                    >
                        + Thêm xe mới
                    </button>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-slate-50 text-slate-500 text-[11px] font-bold uppercase tracking-wider border-b border-slate-100">
                            <tr>
                                <th className="p-5">ID</th>
                                <th className="p-5">Hình ảnh</th>
                                <th className="p-5">Tên Xe</th>
                                <th className="p-5">Biển số</th>
                                <th className="p-5">Trạng thái</th>
                                <th className="p-5">Giá Thuê / Ngày</th>
                                <th className="p-5 text-right">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                            {loading ? (
                                <tr><td colSpan="7" className="p-8 text-center text-slate-400">Đang tải dữ liệu...</td></tr>
                            ) : filteredProducts.length === 0 ? (
                                <tr><td colSpan="7" className="p-8 text-center text-slate-400">Không tìm thấy xe nào.</td></tr>
                            ) : (
                                filteredProducts.map((p) => (
                                    <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                                        <td className="p-5 font-semibold text-slate-500">#{p.id}</td>
                                        <td className="p-4">
                                            {p.image ? <img src={p.image} className="w-16 h-12 object-cover rounded-lg border border-slate-200" /> : <div className="w-16 h-12 bg-slate-100 rounded-lg flex items-center justify-center text-slate-400 text-xs">No Image</div>}
                                        </td>
                                        <td className="p-4 font-semibold text-slate-900">{p.name}</td>
                                        <td className="p-4">{p.licensePlate || 'N/A'}</td>
                                        <td className="p-4">
                                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${p.status === 'Available' ? 'bg-green-100 text-green-700' : p.status === 'Rented' ? 'bg-blue-100 text-blue-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                                {p.status || 'Available'}
                                            </span>
                                        </td>
                                        <td className="p-4 font-medium text-blue-600">{(p.pricePerDay ?? 0).toLocaleString()}đ</td>
                                        <td className="p-4 text-right space-x-3">
                                            <button onClick={() => { setEditingProduct(p); setFormData(p); setShowForm(true); }} className="text-blue-500 hover:text-blue-700 font-medium">Sửa</button>
                                            <button onClick={() => handleDelete(p.id)} className="text-red-500 hover:text-red-700 font-medium">Xóa</button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal Form giữ nguyên */}
            {showForm && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <form onSubmit={handleSave} className="bg-white p-6 rounded-2xl w-full max-w-lg shadow-xl max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-center mb-5">
                            <h2 className="font-bold text-xl text-slate-800">{editingProduct ? 'Cập nhật thông tin xe' : 'Thêm xe mới'}</h2>
                            <button type="button" onClick={() => setShowForm(false)} className="text-slate-400 text-2xl">&times;</button>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="col-span-2"><label className="block text-sm font-semibold mb-1">Tên Xe</label><input className="w-full border p-2.5 rounded-xl text-sm" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required /></div>
                            <div><label className="block text-sm font-semibold mb-1">Giá Thuê</label><input type="number" className="w-full border p-2.5 rounded-xl text-sm" value={formData.pricePerDay} onChange={e => setFormData({...formData, pricePerDay: e.target.value})} required /></div>
                            <div><label className="block text-sm font-semibold mb-1">Biển số</label><input className="w-full border p-2.5 rounded-xl text-sm" value={formData.licensePlate} onChange={e => setFormData({...formData, licensePlate: e.target.value})} required /></div>
                            <div className="col-span-2"><label className="block text-sm font-semibold mb-1">Ảnh (File)</label><input type="file" accept="image/*" onChange={handleImageChange} className="w-full text-sm" /></div>
                            <div className="col-span-2">
                                <label className="block text-sm font-semibold mb-1">Trạng thái</label>
                                <select className="w-full border p-2.5 rounded-xl text-sm" value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})}>
                                    <option value="Available">Available</option>
                                    <option value="Rented">Rented</option>
                                    <option value="Maintenance">Maintenance</option>
                                </select>
                            </div>
                        </div>
                        <div className="flex justify-end gap-3 mt-8">
                            <button type="button" onClick={() => setShowForm(false)} className="px-5 py-2.5 bg-slate-100 rounded-xl text-sm">Hủy</button>
                            <button type="submit" className="px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm">{editingProduct ? 'Cập nhật' : 'Lưu'}</button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}