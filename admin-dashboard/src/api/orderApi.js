// src/api/orderApi.js
import axiosClient from "./axiosClient";

const orderApi = {
    // Lấy danh sách toàn bộ đơn hàng (Dùng cho trang Quản lý Admin)
    getAll: () => axiosClient.get('/api/orders'),
    
    // Lấy danh sách đơn hàng theo ID người dùng (Dùng cho Lịch sử đặt xe của Khách)
    getByUserId: (userId) => axiosClient.get(`/api/orders/user/${userId}`),
    
    // Đổi tên từ "add" thành "create" cho khớp với Orders.jsx
    create: (data) => axiosClient.post('/api/orders', data),
    
    // Cập nhật đơn hàng (nếu backend của bạn có hỗ trợ API này)
    update: (id, data) => axiosClient.put(`/api/orders/${id}`, data),
    
    // Xóa đơn hàng (nếu backend của bạn có hỗ trợ API này)
    delete: (id) => axiosClient.delete(`/api/orders/${id}`),
};

export default orderApi;