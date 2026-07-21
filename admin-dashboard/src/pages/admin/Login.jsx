import React, { useState } from 'react';
import { useNavigate } from "react-router-dom";
import authApi from "../../api/authApi";
import userApi from "../../api/userApi";

export default function Login() {
    const navigate = useNavigate();
    
    // State quản lý dữ liệu nhập và trạng thái
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

   const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
        // 1. Đăng nhập để lấy token và role
        const authResponse = await authApi.login({ username, password });

        localStorage.setItem("access_token", authResponse.accessToken);
        localStorage.setItem("role", authResponse.role);

        // 2. GỌI API LẤY THÔNG TIN USER TỪ USER-SERVICE
        // Bạn cần import userApi hoặc axios để gọi tới endpoint lấy thông tin user theo username
        const userResponse = await userApi.getByUsername(username); 

        // 3. LƯU THÔNG TIN USER CÁ NHÂN VÀO LOCALSTORAGE VỚI KEY 'user'
        // Đây chính là cái mà trang Home.jsx đang cần để hiển thị tên
        localStorage.setItem("user", JSON.stringify(userResponse));

        // 4. Điều hướng
        if (authResponse.role === "ROLE_ADMIN") {
            navigate("/admin/dashboard");
        } else {
            navigate("/");
        }

    } catch (error) {
        setErrorMessage("Sai tài khoản hoặc mật khẩu!");
    } finally {
        setIsLoading(false);
    }
};

    return (
        <div className="min-h-screen bg-slate-50 flex justify-center items-center p-4 font-sans relative">
            {/* Background */}
            <div className="absolute top-0 left-0 w-full h-96 bg-blue-600 rounded-b-[4rem] md:rounded-b-[8rem] shadow-lg"></div>

            <div className="bg-white p-10 rounded-3xl shadow-xl w-full max-w-md relative z-10 border border-slate-100">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-black text-slate-900 mb-2">
                        <span className="text-blue-600">ERP</span> TOY
                    </h1>
                    <p className="text-slate-500 font-medium">
                        Vehicle Management System
                    </p>
                </div>

                {/* Thông báo lỗi nếu có */}
                {errorMessage && (
                    <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-xl text-sm text-center">
                        {errorMessage}
                    </div>
                )}

                {/* Form hỗ trợ nhấn phím Enter */}
                <form onSubmit={handleLogin} className="space-y-5">
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">
                            Username
                        </label>
                        <input
                            type="text" 
                            required
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 text-slate-900 px-4 py-3 rounded-xl outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all"
                            placeholder="Nhập tài khoản: admin"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">
                            Password
                        </label>
                        <input
                            type="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 text-slate-900 px-4 py-3 rounded-xl outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all"
                            placeholder="••••••••"
                        />
                    </div>

                    <div className="flex items-center justify-between text-sm">
                        <label className="flex items-center text-slate-600 cursor-pointer">
                            <input type="checkbox" className="mr-2 rounded text-blue-600 focus:ring-blue-600 cursor-pointer" />
                            Remember me
                        </label>
                        <a href="#" className="text-blue-600 font-semibold hover:underline">Forgot password?</a>
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className={`w-full text-white font-bold py-3.5 rounded-xl shadow-md transition-all duration-200 mt-2 
                            ${isLoading ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 shadow-blue-600/30'}`}
                    >
                        {isLoading ? 'Đang xử lý...' : 'Sign In'}
                    </button>
                </form>
            </div>
        </div>
    );
}