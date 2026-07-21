import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import authApi from "../../api/authApi";

export default function Register() {
    const navigate = useNavigate();
    
    // Cập nhật các key để khớp với tên cột trong database của bạn (snake_case)
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone_number: '',    // Đã đổi từ phoneNumber
        identity_card: '',   // Thêm trường CCCD
        driver_license: '',  // Thêm trường GPLX
        password: '',
        confirmPassword: ''
    });
    
    const [isLoading, setIsLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleRegister = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    if (formData.password !== formData.confirmPassword) {
        setErrorMessage("Mật khẩu xác nhận không khớp!");
        return;
    }

    setIsLoading(true);

    try {

        await authApi.register({

            // ===== Auth =====
            username: formData.email,
            email: formData.email,
            password: formData.password,
            role: "ROLE_USER",

            // ===== User Profile =====
            name: formData.name,
            phoneNumber: formData.phone_number,
            identityCard: formData.identity_card,
            driverLicense: formData.driver_license

        });

        alert("Đăng ký tài khoản thành công!");
        navigate("/login");

    } catch (error) {

        console.error(error);

        if (error.response) {
            setErrorMessage(
                error.response.data.message || "Đăng ký thất bại!"
            );
        } else {
            setErrorMessage("Không thể kết nối tới máy chủ!");
        }

    } finally {
        setIsLoading(false);
    }
};

    return (
        <div className="min-h-screen bg-slate-900 flex justify-center items-center p-4 font-sans relative overflow-hidden text-slate-50">
            {/* Background */}
            <div className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat opacity-30"
                style={{ backgroundImage: "url('https://images.unsplash.com/photo-1603584173870-7f23fdae1b7a?q=80&w=1920&auto=format&fit=crop')" }}></div>
            <div className="absolute inset-0 z-0 bg-gradient-to-t from-slate-900 via-slate-900/80 to-transparent"></div>

            <div className="bg-slate-800/60 backdrop-blur-xl p-8 md:p-10 rounded-3xl shadow-2xl w-full max-w-lg relative z-10 border border-slate-700/50">
                <div className="text-center mb-8">
                    <Link to="/" className="inline-block text-2xl font-black tracking-tighter text-white hover:scale-105 transition-transform">
                        LUXURY<span className="text-blue-500 font-light">RIDE</span>
                    </Link>
                </div>

                <form onSubmit={handleRegister} className="space-y-4">
                    {/* Họ tên & Email */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input name="name" required placeholder="Họ và Tên" value={formData.name} onChange={handleChange} className="w-full bg-slate-900/50 border border-slate-700 p-3 rounded-xl outline-none focus:ring-2 focus:ring-blue-500" />
                        <input name="email" type="email" required placeholder="Email" value={formData.email} onChange={handleChange} className="w-full bg-slate-900/50 border border-slate-700 p-3 rounded-xl outline-none focus:ring-2 focus:ring-blue-500" />
                    </div>

                    {/* Số điện thoại & CCCD */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input name="phone_number" placeholder="Số điện thoại" value={formData.phone_number} onChange={handleChange} className="w-full bg-slate-900/50 border border-slate-700 p-3 rounded-xl outline-none focus:ring-2 focus:ring-blue-500" />
                        <input name="identity_card" placeholder="Số CCCD" value={formData.identity_card} onChange={handleChange} className="w-full bg-slate-900/50 border border-slate-700 p-3 rounded-xl outline-none focus:ring-2 focus:ring-blue-500" />
                    </div>

                    {/* GPLX */}
                    <input name="driver_license" placeholder="Giấy phép lái xe" value={formData.driver_license} onChange={handleChange} className="w-full bg-slate-900/50 border border-slate-700 p-3 rounded-xl outline-none focus:ring-2 focus:ring-blue-500" />

                    {/* Mật khẩu */}
                    <input name="password" type="password" required placeholder="Mật khẩu" value={formData.password} onChange={handleChange} className="w-full bg-slate-900/50 border border-slate-700 p-3 rounded-xl outline-none focus:ring-2 focus:ring-blue-500" />
                    <input name="confirmPassword" type="password" required placeholder="Xác nhận mật khẩu" value={formData.confirmPassword} onChange={handleChange} className="w-full bg-slate-900/50 border border-slate-700 p-3 rounded-xl outline-none focus:ring-2 focus:ring-blue-500" />

                    <button type="submit" disabled={isLoading} className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3.5 rounded-xl transition-all">
                        {isLoading ? 'Đang xử lý...' : 'Đăng Ký Ngay'}
                    </button>
                </form>

                <div className="mt-6 text-center text-sm text-slate-400">
                    Đã có tài khoản? <Link to="/login" className="text-blue-400 hover:underline">Đăng nhập</Link>
                </div>
            </div>
        </div>
    );
}