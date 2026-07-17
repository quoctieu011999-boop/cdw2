// src/api/orderApi.js
import axiosClient from "./axiosClient";

const orderApi = {
    // Lấy danh sách đơn hàng
    getAll: () => axiosClient.get('/api/orders'),
    
    // Đổi tên từ "add" thành "create" cho khớp với Orders.jsx
    create: (data) => axiosClient.post('/api/orders', data),
    
    // Cập nhật đơn hàng (nếu backend của bạn có hỗ trợ API này)
    update: (id, data) => axiosClient.put(`/api/orders/${id}`, data),
    
    // Xóa đơn hàng (nếu backend của bạn có hỗ trợ API này)
    delete: (id) => axiosClient.delete(`/api/orders/${id}`),
};

export default orderApi;