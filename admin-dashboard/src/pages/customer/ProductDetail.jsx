import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, LogOut, ChevronLeft, Shield, Check, Star, CalendarDays, FileText, AlertCircle } from 'lucide-react';
import productApi from '../../api/productApi';

export default function ProductDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    
    // State Header
    const [currentUser, setCurrentUser] = useState(null);
    const [cartCount, setCartCount] = useState(0);

    // State mới cho form đặt xe
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [agreeTerms, setAgreeTerms] = useState(false);

    useEffect(() => {
        // Mock User
        const user = { name: 'Trần Quốc Tựu', role: 'VIP' }; 
        if (user) setCurrentUser(user);

        const existingCart = JSON.parse(localStorage.getItem('cart')) || [];
        setCartCount(existingCart.length);

        const fetchProductDetail = async () => {
            try {
                const response = await productApi.getById(id);
                setProduct(response.data || response);
            } catch (error) {
                console.error("Lỗi khi tải chi tiết xe:", error);
                alert("Không tìm thấy thông tin xe!");
                navigate('/');
            } finally {
                setLoading(false);
            }
        };
        fetchProductDetail();
    }, [id, navigate]);

    const handleAddToCart = () => {
        if (!product || product.status !== 'Available') return;

        // 1. Validate dữ liệu đầu vào
        if (!startDate || !endDate) {
            alert("Vui lòng chọn đầy đủ ngày nhận và ngày trả xe!");
            return;
        }

        const start = new Date(startDate);
        const end = new Date(endDate);
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (start < today) {
            alert("Ngày nhận xe không được ở trong quá khứ!");
            return;
        }

        if (end < start) {
            alert("Ngày trả xe phải bằng hoặc sau ngày nhận xe!");
            return;
        }

        if (!agreeTerms) {
            alert("Vui lòng đọc và đồng ý với các điều khoản hợp đồng & giấy tờ!");
            return;
        }

        // 2. Tính số ngày thuê
        const diffTime = Math.abs(end - start);
        const rentDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1; // Thuê trong ngày tính là 1 ngày

        // 3. Xử lý giỏ hàng
        let cart = JSON.parse(localStorage.getItem('cart')) || [];
        
        const isExists = cart.find(item => item.id === product.id);
        if (isExists) {
            alert("Xe này đã có trong giỏ hàng của bạn!");
            return;
        }

        // Lưu thêm thông tin ngày và số ngày thuê vào giỏ hàng
        cart.push({ 
            ...product, 
            quantity: 1,
            rentStartDate: startDate,
            rentEndDate: endDate,
            rentDays: rentDays
        });
        
        localStorage.setItem('cart', JSON.stringify(cart));
        setCartCount(cart.length);
        alert(`Đã thêm ${product.name} vào giỏ hàng!\nThời gian: ${rentDays} ngày.`);
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setCurrentUser(null);
        navigate('/'); 
    };

    const fallbackImage = "https://images.unsplash.com/photo-1617531653332-bd46c24f2068?q=80&w=1000&auto=format&fit=crop";

    if (loading) {
        return <div className="min-h-screen bg-slate-900 flex items-center justify-center text-blue-400 text-xl animate-pulse">Đang nạp dữ liệu xe...</div>;
    }

    if (!product) return null;

    return (
        <div className="bg-slate-900 min-h-screen text-slate-50 font-sans selection:bg-blue-500 selection:text-white pb-20">
            
            {/* NAVBAR */}
            <nav className="w-full z-50 px-8 py-6 flex justify-between items-center bg-slate-900 border-b border-slate-800">
                <Link to="/" className="text-2xl font-black tracking-tighter text-white flex items-center gap-2 hover:opacity-80 transition-opacity">
                    <span className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center text-sm shadow-[0_0_15px_rgba(37,99,235,0.5)]">T</span>
                    LUXURY<span className="text-blue-500 font-light">RIDE</span>
                </Link>
                
                <div className="flex items-center gap-4">
                    {currentUser && (
                        <div className="flex items-center gap-5">
                            <Link to="/cart" className="relative text-slate-300 hover:text-white transition-colors p-2">
                                <ShoppingCart size={22} />
                                {cartCount > 0 && (
                                    <span className="absolute top-0 right-0 w-4 h-4 bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center rounded-full shadow-lg shadow-blue-500/50">
                                        {cartCount}
                                    </span>
                                )}
                            </Link>

                            <div className="flex items-center gap-3 pl-5 border-l border-slate-700/60">
                                <Link to="/profile" className="flex items-center gap-3 group">
                                    <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-blue-600 to-cyan-400 flex items-center justify-center text-sm font-bold text-white shadow-lg shadow-blue-500/30 group-hover:scale-105 transition-transform">
                                        {currentUser.name.charAt(0).toUpperCase()}
                                    </div>
                                </Link>
                                <button onClick={handleLogout} className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-400/10 rounded-full transition-all ml-2">
                                    <LogOut size={20} />
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </nav>

            {/* MAIN CONTENT */}
            <div className="max-w-7xl mx-auto px-8 mt-12 animate-fade-in">
                
                <Link to="/" className="inline-flex items-center gap-2 text-slate-400 hover:text-blue-400 mb-8 transition-colors font-semibold">
                    <ChevronLeft size={20} /> Quay lại danh sách xe
                </Link>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
                    
                    {/* Cột trái: Hình ảnh & Đặc quyền (Chiếm 7 cột) */}
                    <div className="lg:col-span-7 space-y-8">
                        <div className="bg-slate-800/50 border border-slate-700/50 rounded-3xl overflow-hidden aspect-[16/10] relative group">
                            <img 
                                src={product.image || fallbackImage} 
                                alt={product.name} 
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                            />
                            <div className="absolute top-4 left-4 bg-black/50 backdrop-blur-md text-white px-4 py-1.5 rounded-full text-sm font-semibold border border-white/10 flex items-center gap-2">
                                <Star size={16} className="text-yellow-400 fill-yellow-400" /> Premium
                            </div>
                        </div>

                        {/* Đặc quyền */}
                        <div className="bg-slate-800/30 border border-slate-700/50 rounded-2xl p-6">
                            <h3 className="text-xl font-bold text-white mb-4">Đặc quyền khi thuê:</h3>
                            <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <li className="flex items-center gap-3 text-slate-300">
                                    <div className="w-8 h-8 rounded-full bg-blue-600/20 text-blue-400 flex items-center justify-center shrink-0"><Check size={16}/></div>
                                    Bảo hiểm toàn diện
                                </li>
                                <li className="flex items-center gap-3 text-slate-300">
                                    <div className="w-8 h-8 rounded-full bg-blue-600/20 text-blue-400 flex items-center justify-center shrink-0"><Check size={16}/></div>
                                    Giao xe tận nơi miễn phí
                                </li>
                                <li className="flex items-center gap-3 text-slate-300">
                                    <div className="w-8 h-8 rounded-full bg-blue-600/20 text-blue-400 flex items-center justify-center shrink-0"><Shield size={16}/></div>
                                    Hỗ trợ sự cố 24/7
                                </li>
                            </ul>
                        </div>
                    </div>

                    {/* Cột phải: Form đặt xe & Hợp đồng (Chiếm 5 cột) */}
                    <div className="lg:col-span-5 flex flex-col space-y-6">
                        
                        {/* Tiêu đề & Giá */}
                        <div>
                            <div className="mb-3 flex items-center gap-3">
                                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${product.status === 'Available' ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 'bg-red-500/20 text-red-400 border border-red-500/30'}`}>
                                    {product.status === 'Available' ? 'Sẵn sàng giao xe' : 'Đang cho thuê'}
                                </span>
                            </div>
                            <h1 className="text-4xl font-black text-white mb-3 leading-tight">{product.name}</h1>
                            <div className="text-3xl font-bold text-blue-400">
                                {(product.pricePerDay || product.price || 0).toLocaleString('vi-VN')}đ <span className="text-lg text-slate-500 font-normal">/ ngày</span>
                            </div>
                        </div>

                        <hr className="border-slate-800" />

                        {/* Chọn thời gian */}
                        <div className="space-y-4">
                            <h3 className="text-lg font-bold flex items-center gap-2"><CalendarDays size={20} className="text-blue-400"/> Thời gian thuê</h3>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm text-slate-400 mb-1">Ngày nhận</label>
                                    <input 
                                        type="date" 
                                        value={startDate}
                                        onChange={(e) => setStartDate(e.target.value)}
                                        className="w-full bg-slate-900 border border-slate-700 text-white rounded-xl p-3 focus:border-blue-500 outline-none transition-colors"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm text-slate-400 mb-1">Ngày trả</label>
                                    <input 
                                        type="date" 
                                        value={endDate}
                                        onChange={(e) => setEndDate(e.target.value)}
                                        className="w-full bg-slate-900 border border-slate-700 text-white rounded-xl p-3 focus:border-blue-500 outline-none transition-colors"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Yêu cầu giấy tờ & Hợp đồng */}
                        <div className="bg-slate-800/40 border border-slate-700 rounded-2xl p-5 space-y-4">
                            <h3 className="text-lg font-bold flex items-center gap-2"><FileText size={20} className="text-blue-400"/> Yêu cầu giấy tờ & Cọc</h3>
                            <ul className="text-sm text-slate-300 space-y-2">
                                <li className="flex items-start gap-2">
                                    <AlertCircle size={16} className="text-amber-400 shrink-0 mt-0.5" />
                                    <span>Căn cước công dân (Gắn chip) & GPLX hợp lệ.</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <AlertCircle size={16} className="text-amber-400 shrink-0 mt-0.5" />
                                    <span>Đặt cọc: Khách hàng cần chuẩn bị tài sản thế chấp (xe máy chính chủ) hoặc tiền mặt 20.000.000đ khi ký hợp đồng.</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <AlertCircle size={16} className="text-amber-400 shrink-0 mt-0.5" />
                                    <span>Hợp đồng: Ký kết trực tiếp lúc nhận xe. Tuân thủ tuyệt đối quy định không sử dụng xe vào mục đích vi phạm pháp luật.</span>
                                </li>
                            </ul>
                        </div>

                        {/* Xác nhận điều khoản */}
                        <label className="flex items-start gap-3 cursor-pointer mt-4">
                            <input 
                                type="checkbox" 
                                checked={agreeTerms}
                                onChange={(e) => setAgreeTerms(e.target.checked)}
                                className="mt-1 w-5 h-5 rounded border-slate-600 bg-slate-900 accent-blue-600 cursor-pointer"
                            />
                            <span className="text-sm text-slate-400 select-none">
                                Tôi đã đọc và đồng ý với các yêu cầu về giấy tờ, tiền cọc và <Link to="#" className="text-blue-400 hover:underline">điều khoản hợp đồng</Link> của LuxuryRide.
                            </span>
                        </label>

                        {/* Nút hành động */}
                        <div className="mt-4">
                            <button 
                                onClick={handleAddToCart}
                                disabled={product.status !== 'Available'}
                                className={`w-full py-4 rounded-2xl font-bold text-lg transition-all shadow-lg flex items-center justify-center gap-3 
                                    ${product.status === 'Available' 
                                        ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-600/25 hover:shadow-blue-500/40 hover:-translate-y-1' 
                                        : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                                    }`}
                            >
                                <ShoppingCart size={24} />
                                {product.status === 'Available' ? 'Thêm vào giỏ hàng' : 'Tạm thời hết xe'}
                            </button>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
}