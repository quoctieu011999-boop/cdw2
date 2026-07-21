import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import authApi from "../../api/authApi"; // Đảm bảo đường dẫn import đúng

export default function Register() {
    const navigate = useNavigate();
    
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phoneNumber: '',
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
        setErrorMessage('');

        if (formData.password !== formData.confirmPassword) {
            return setErrorMessage("Mật khẩu xác nhận không khớp!");
        }

        setIsLoading(true);
        try {
            // Giả định API register nằm trong authApi
            await authApi.register(formData);
            alert("Đăng ký thành công! Chào mừng bạn đến với LUXURY RIDE.");
            navigate('/customer-login');
        } catch (error) {
            console.error("Lỗi đăng ký:", error);
            setErrorMessage("Đăng ký thất bại. Vui lòng kiểm tra lại thông tin!");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-900 flex justify-center items-center p-4 font-sans text-slate-50 relative overflow-hidden">
            {/* Background Effect */}
            <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-900/20 via-slate-900 to-slate-900"></div>

            <div className="bg-slate-800/50 backdrop-blur-xl p-10 rounded-3xl shadow-2xl w-full max-w-lg relative z-10 border border-slate-700/50">
                <div className="text-center mb-8">
                    <Link to="/" className="text-3xl font-black text-white tracking-tighter">
                        LUXURY<span className="text-blue-500 font-light">RIDE</span>
                    </Link>
                    <p className="text-slate-400 mt-2 font-medium">Tạo tài khoản để bắt đầu hành trình</p>
                </div>

                {errorMessage && (
                    <div className="mb-6 p-3 bg-red-500/10 border border-red-500/50 text-red-400 rounded-xl text-sm text-center">
                        {errorMessage}
                    </div>
                )}

                <form onSubmit={handleRegister} className="space-y-4">
                    <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Họ và tên</label>
                        <input name="name" type="text" required onChange={handleChange} 
                            className="w-full bg-slate-950/50 border border-slate-700 text-white px-4 py-3 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                            placeholder="Nguyễn Văn A" />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Email</label>
                            <input name="email" type="email" required onChange={handleChange} 
                                className="w-full bg-slate-950/50 border border-slate-700 text-white px-4 py-3 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                                placeholder="email@example.com" />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Số điện thoại</label>
                            <input name="phoneNumber" type="text" required onChange={handleChange} 
                                className="w-full bg-slate-950/50 border border-slate-700 text-white px-4 py-3 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                                placeholder="090xxxxxxx" />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Mật khẩu</label>
                        <input name="password" type="password" required onChange={handleChange} 
                            className="w-full bg-slate-950/50 border border-slate-700 text-white px-4 py-3 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                            placeholder="••••••••" />
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Xác nhận mật khẩu</label>
                        <input name="confirmPassword" type="password" required onChange={handleChange} 
                            className="w-full bg-slate-950/50 border border-slate-700 text-white px-4 py-3 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                            placeholder="••••••••" />
                    </div>

                    <button type="submit" disabled={isLoading}
                        className={`w-full text-white font-bold py-3.5 rounded-xl transition-all mt-4 ${
                            isLoading ? 'bg-slate-700' : 'bg-blue-600 hover:bg-blue-500 shadow-lg shadow-blue-600/20'
                        }`}
                    >
                        {isLoading ? 'Đang xử lý...' : 'Đăng Ký Ngay'}
                    </button>
                </form>

                <div className="mt-6 text-center text-sm text-slate-400">
                    Đã có tài khoản?{' '}
                    <Link to="/customer-login" className="text-blue-400 font-semibold hover:underline">
                        Đăng nhập ngay
                    </Link>
                </div>
            </div>
        </div>
    );
}