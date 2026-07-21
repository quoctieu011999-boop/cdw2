import React, { useState, useEffect } from 'react';
import userApi from '../../api/userApi';

export default function Users() {
    const [users, setUsers] = useState([]);
    const [filteredUsers, setFilteredUsers] = useState([]); 
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState(''); 
    
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState('add'); 
    const [actionMenuId, setActionMenuId] = useState(null); 
    
    // Khởi tạo form với các trường mới
    const [formData, setFormData] = useState({ 
        name: '', 
        email: '', 
        phoneNumber: '', 
        identityCard: '', 
        driverLicense: '' 
    });

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const response = await userApi.getAll();
            const data = response.data || response || [];
            const dataArray = Array.isArray(data) ? data : [];
            setUsers(dataArray); 
            setFilteredUsers(dataArray);
        } catch (error) {
            console.error('Lỗi khi lấy danh sách user:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    // Xử lý logic tìm kiếm mở rộng cho các trường mới
    useEffect(() => {
        if (!searchTerm.trim()) {
            setFilteredUsers(users);
        } else {
            const term = searchTerm.toLowerCase();
            setFilteredUsers(users.filter(user => 
                user.name?.toLowerCase().includes(term) ||
                user.email?.toLowerCase().includes(term) ||
                user.phoneNumber?.includes(term) ||
                user.identityCard?.includes(term) ||
                user.id?.toString().includes(term)
            ));
        }
    }, [searchTerm, users]);

    const handleOpenAdd = () => {
        setModalMode('add');
        setFormData({ name: '', email: '', phoneNumber: '', identityCard: '', driverLicense: '' });
        setIsModalOpen(true);
    };

    const handleOpenEdit = (user) => {
        setModalMode('edit');
        setFormData(user); 
        setIsModalOpen(true);
        setActionMenuId(null); 
    };

    const handleDelete = async (id) => {
        setActionMenuId(null); 
        if (window.confirm('Bạn có chắc chắn muốn xóa người dùng này?')) {
            try {
                await userApi.delete(id);
                fetchUsers();
            } catch (error) {
                alert('Xóa thất bại!');
            }
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmitUser = async (e) => {
        e.preventDefault();
        try {
            if (modalMode === 'add') await userApi.add(formData);
            else await userApi.update(formData.id, formData);
            setIsModalOpen(false);
            fetchUsers();
            alert('Thành công!');
        } catch (error) {
            alert('Thao tác thất bại!');
        }
    };

    return (
        <div className="space-y-6 animate-fade-in p-6 bg-slate-50 min-h-screen">
            {actionMenuId !== null && <div className="fixed inset-0 z-10" onClick={() => setActionMenuId(null)}></div>}

            {/* Header & Actions */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">User Management</h1>
                    <p className="text-slate-500 text-sm mt-1">Quản lý nhân viên, khách hàng và thông tin xác thực.</p>
                </div>
                <div className="flex items-center gap-3 w-full md:w-auto">
                    <input 
                        type="text" placeholder="Tìm tên, SĐT, CCCD..." value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="bg-white border border-slate-200 text-sm rounded-xl px-4 py-2.5 outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all w-full md:w-64"
                    />
                    <button onClick={handleOpenAdd} className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold shadow-sm flex-shrink-0">
                        + Thêm User
                    </button>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 text-slate-500 text-[11px] font-bold uppercase tracking-wider border-b border-slate-100">
                                <th className="p-5">ID</th>
                                <th className="p-5">Họ & Tên</th>
                                <th className="p-5">Thông tin liên hệ</th>
                                <th className="p-5">Giấy tờ tùy thân</th>
                                <th className="p-5 text-right">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                            {filteredUsers.map((user) => (
                                <tr key={user.id} className="hover:bg-slate-50/50">
                                    <td className="p-5 font-semibold text-slate-900">#{user.id}</td>
                                    <td className="p-5 font-medium">{user.name}</td>
                                    <td className="p-5">
                                        <div className="text-slate-900">{user.email}</div>
                                        <div className="text-slate-500 text-xs">{user.phoneNumber || 'Chưa cập nhật SĐT'}</div>
                                    </td>
                                    <td className="p-5">
                                        <div className="text-xs text-slate-500">CCCD: {user.identityCard || 'N/A'}</div>
                                        <div className="text-xs text-slate-500">GPLX: {user.driverLicense || 'N/A'}</div>
                                    </td>
                                    <td className="p-5 text-right relative">
                                        <button onClick={() => setActionMenuId(actionMenuId === user.id ? null : user.id)} className="p-2 text-slate-400 hover:bg-slate-100 rounded-lg">⋮</button>
                                        {actionMenuId === user.id && (
                                            <div className="absolute right-6 top-12 w-32 bg-white shadow-lg border rounded-xl z-30">
                                                <button onClick={() => handleOpenEdit(user)} className="w-full text-left px-4 py-2 text-sm hover:bg-slate-50">Sửa</button>
                                                <button onClick={() => handleDelete(user.id)} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50">Xóa</button>
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal Form cập nhật các trường mới */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
                        <h2 className="text-xl font-bold mb-5">{modalMode === 'add' ? 'Thêm Người Dùng' : 'Cập Nhật Người Dùng'}</h2>
                        <form onSubmit={handleSubmitUser} className="space-y-4">
                            <input name="name" placeholder="Họ & Tên" value={formData.name} onChange={handleInputChange} required className="w-full px-4 py-2.5 rounded-xl border text-sm" />
                            <input name="email" type="email" placeholder="Email" value={formData.email} onChange={handleInputChange} required className="w-full px-4 py-2.5 rounded-xl border text-sm" />
                            <input name="phoneNumber" placeholder="Số điện thoại" value={formData.phoneNumber} onChange={handleInputChange} className="w-full px-4 py-2.5 rounded-xl border text-sm" />
                            <input name="identityCard" placeholder="Số CCCD" value={formData.identityCard} onChange={handleInputChange} className="w-full px-4 py-2.5 rounded-xl border text-sm" />
                            <input name="driverLicense" placeholder="Giấy phép lái xe" value={formData.driverLicense} onChange={handleInputChange} className="w-full px-4 py-2.5 rounded-xl border text-sm" />
                            <div className="flex justify-end gap-3 mt-6">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 text-slate-600 font-semibold">Hủy</button>
                                <button type="submit" className="px-5 py-2.5 bg-blue-600 text-white rounded-xl font-semibold">Lưu</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}