import axios from 'axios';

const axiosClient = axios.create({
    baseURL: 'http://localhost:8080',
    headers: {
        'Content-Type': 'application/json',
    },
});

axiosClient.interceptors.request.use((config) => {
    // 1. KIỂM TRA TÊN KEY THẬT SỰ TRONG LOCAL STORAGE
    const token = localStorage.getItem('access_token');
    
    // DEBUG: In ra để biết token có thực sự tồn tại không
    console.log("DEBUG - Token lấy từ localStorage:", token);
    
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    } else {
        console.warn("DEBUG - Không tìm thấy token trong localStorage!");
    }
    
    return config;
}, (error) => {
    return Promise.reject(error);
});

axiosClient.interceptors.response.use((response) => {
    return response.data;
}, (error) => {
    // Nếu lỗi 401, in rõ lỗi ra Console để biết vì sao bị từ chối
    if (error.response?.status === 401) {
        console.error("LỖI 401: Gateway từ chối vì Token sai hoặc hết hạn.");
    }
    return Promise.reject(error);
});

export default axiosClient;