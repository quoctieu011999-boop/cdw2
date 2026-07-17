import axiosClient from "./axiosClient";

const userApi = {
  getAll: () => {
    const url = '/api/users'; 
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
  // Bổ sung thêm hàm update để sau này bạn dùng sửa thông tin User
  update: (id, data) => {
    const url = `/api/users/${id}`;
    return axiosClient.put(url, data);
  }
};

export default userApi;