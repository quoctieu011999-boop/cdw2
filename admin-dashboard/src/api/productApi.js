import axiosClient from "./axiosClient";

const productApi = {
    // Lấy danh sách sản phẩm
    getAll: () => {
        const url = '/api/products'; 
        return axiosClient.get(url);
    },

    // Xóa sản phẩm
    delete: (id) => {
        const url = `/api/products/${id}`;
        return axiosClient.delete(url);
    },

    // Thêm sản phẩm mới
    create: (data) => {
        const url = '/api/products';
        return axiosClient.post(url, data);
    },

    // Sửa sản phẩm
    update: (id, data) => {
        const url = `/api/products/${id}`;
        return axiosClient.put(url, data);
    },
    getById: (id) => {
        const url = `/api/products/${id}`;
        return axiosClient.get(url);
    },
};

export default productApi;