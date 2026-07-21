import axiosClient from "./axiosClient";

const userApi = {
  getAll: () => {
    const url = '/api/users'; 
    return axiosClient.get(url);
  },
  
  // HÀM MỚI: Lấy thông tin chi tiết user bằng username
  // Dùng để đồng bộ dữ liệu vào localStorage sau khi login thành công
  getByUsername: (username) => {
    const url = `/api/users/username/${username}`;
    return axiosClient.get(url);
  },

  add: (data) => {
    const url = '/api/users';
    return axiosClient.post(url, data);
  },

  delete: (id) => {
    const url = `/api/users/${id}`;
    return axiosClient.delete(url);
  },

  update: (id, data) => {
    const url = `/api/users/${id}`;
    return axiosClient.put(url, data);
  }
};

export default userApi;