import axiosClient from "./axiosClient";

const authApi = {
  login: (credentials) => {
    // Giả sử Backend của bạn nhận API POST tại /api/auth/login
    return axiosClient.post('/api/auth/login', credentials); 
  }
};

export default authApi;