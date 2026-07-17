import React, { useState } from 'react';
import { useNavigate } from "react-router-dom";
import authApi from '../api/authApi';

export default function Login() {
    const navigate = useNavigate();
    
    // State quản lý dữ liệu nhập và trạng thái
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const handleLogin = async (e) => {
        e.preventDefault(); // Ngăn trình duyệt tự động tải lại trang
        setErrorMessage('');
        setIsLoading(true);

        try {
            // Gọi API đăng nhập
            const response = await authApi.login({ username, password });
            
            // Trích xuất Token từ dữ liệu Backend trả về 
            // (Cấu trúc này có thể cần chỉnh lại tùy vào file Java của bạn)
            const token = response.token || response.data?.token || response.accessToken;
            
            if (token) {
                // Lưu vé thông hành vào két sắt trình duyệt
                localStorage.setItem('access_token', token);
                
                // Chuyển hướng vào trang quản lý chính
                navigate("/dashboard"); 
            } else {
                setErrorMessage("Đăng nhập thành công nhưng không nhận được mã xác thực!");
            }
        } catch (error) {
            console.error("Lỗi đăng nhập:", error);
            setErrorMessage("Sai tài khoản hoặc mật khẩu. Vui lòng kiểm tra lại!");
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

                {/* Thay div bằng form để hỗ trợ nhấn phím Enter */}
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