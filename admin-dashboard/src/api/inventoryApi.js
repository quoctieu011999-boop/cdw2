import axiosClient from "./axiosClient";

const inventoryApi = {
    getAll: () => axiosClient.get('/api/inventory'),
    
    getByProductId: (productId) => axiosClient.get(`/api/inventory/${productId}`),
    
    create: (data) => axiosClient.post('/api/inventory', data),
    
    update: (productId, data) => axiosClient.put(`/api/inventory/${productId}`, data),
    
    delete: (productId) => axiosClient.delete(`/api/inventory/${productId}`),
};

export default inventoryApi;