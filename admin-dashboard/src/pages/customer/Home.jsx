import React, { useState, useEffect } from 'react';
import { 
    Search, Calendar, MapPin, ChevronRight, ShoppingCart, LogOut, 
    User, Eye, Phone, Mail, Clock, Send, ShieldCheck, MessageCircle 
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import productApi from '../../api/productApi';

export default function Home() {
    const [featuredCars, setFeaturedCars] = useState([]);
    const [loading, setLoading] = useState(true);
    
   
    const [currentUser, setCurrentUser] = useState(null);
    const [cartCount, setCartCount] = useState(0);
    const navigate = useNavigate();

    useEffect(() => {
        // Lấy thông tin User thật từ localStorage
        const storedUser = JSON.parse(localStorage.getItem('user'));
        if (storedUser) {
            setCurrentUser(storedUser);
        }

        // Lấy số lượng giỏ hàng từ localStorage khi load trang
        const existingCart = JSON.parse(localStorage.getItem('cart')) || [];
        setCartCount(existingCart.length);

        // Lấy dữ liệu xe
        const fetchFeaturedCars = async () => {
            try {
                const response = await productApi.getAll();
                const data = Array.isArray(response.data || response) ? (response.data || response) : [];
                setFeaturedCars(data); 

            } catch (error) {
                console.error("Lỗi khi tải xe nổi bật:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchFeaturedCars();
    }, []);

    // Hàm xử lý Thêm vào giỏ hàng
    const handleAddToCart = (car, e) => {
        e.preventDefault(); 
        e.stopPropagation();

        if (car.status !== 'Available') return;

        let cart = JSON.parse(localStorage.getItem('cart')) || [];
        
        // Kiểm tra xem xe đã có trong giỏ chưa
        const isExists = cart.find(item => item.id === car.id);
        if (isExists) {
            alert("Xe này đã có trong giỏ hàng của bạn!");
            return;
        }

        // Thêm xe vào giỏ
        cart.push({ ...car, quantity: 1 });
        localStorage.setItem('cart', JSON.stringify(cart));
        
        // Cập nhật state để icon Navbar nảy số
        setCartCount(cart.length);
        alert(`Đã thêm ${car.name} vào giỏ hàng thành công!`);
    };

    // Hàm xử lý đăng xuất
    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setCurrentUser(null);
        navigate('/'); 
    };

    const fallbackImage = "https://images.unsplash.com/photo-1617531653332-bd46c24f2068?q=80&w=1000&auto=format&fit=crop";

    return (
        <div className="bg-slate-900 min-h-screen text-slate-50 font-sans selection:bg-blue-500 selection:text-white overflow-x-hidden">
            
            {/* NAVBAR */}
            <nav className="absolute top-0 w-full z-50 px-8 py-6 flex justify-between items-center bg-gradient-to-b from-black/50 to-transparent">
                <div className="text-2xl font-black tracking-tighter text-white flex items-center gap-2">
                    <span className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center text-sm shadow-[0_0_15px_rgba(37,99,235,0.5)]">T</span>
                    LUXURY<span className="text-blue-500 font-light">RIDE</span>
                </div>
                
                <div className="hidden md:flex gap-8 text-sm font-medium text-slate-300">
                    <Link to="/" className="text-white hover:text-blue-400 transition-colors">Trang chủ</Link>
                    <Link to="/products" className="hover:text-white transition-colors">Đội xe</Link>
                    <Link to="#" className="hover:text-white transition-colors">Dịch vụ</Link>
                </div>

                <div className="flex items-center gap-4">
                    {currentUser ? (
                        <div className="flex items-center gap-5">
                            {/* Icon Giỏ hàng động */}
                            <Link to="/cart" className="relative text-slate-300 hover:text-white transition-colors p-2">
                                <ShoppingCart size={22} />
                                {cartCount > 0 && (
                                    <span className="absolute top-0 right-0 w-4 h-4 bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center rounded-full shadow-lg shadow-blue-500/50">
                                        {cartCount}
                                    </span>
                                )}
                            </Link>

                            <div className="flex items-center gap-3 pl-5 border-l border-slate-700/60">
                                <Link to="/orders" className="flex items-center gap-3 group" title="Xem lịch sử đặt xe">
                                    <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-blue-600 to-cyan-400 flex items-center justify-center text-sm font-bold text-white shadow-lg shadow-blue-500/30 group-hover:scale-105 transition-transform">
                                        {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : 'U'}
                                    </div>
                                    <div className="hidden md:block text-left">
                                        <div className="text-sm font-bold text-white group-hover:text-blue-400 transition-colors">
                                            {currentUser.name}
                                        </div>
                                        <div className="text-[11px] text-blue-400 tracking-wide uppercase font-semibold">
                                            {currentUser.role || 'Member'}
                                        </div>
                                    </div>
                                </Link>
                                
                                <button onClick={handleLogout} className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-400/10 rounded-full transition-all ml-2" title="Đăng xuất">
                                    <LogOut size={20} />
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="flex items-center gap-4">
                            <Link to="/login" className="text-sm font-semibold text-white hover:text-blue-400 transition-colors flex items-center">Đăng nhập</Link>
                            <Link to="/register" className="bg-white text-slate-900 px-5 py-2.5 rounded-full text-sm font-bold hover:bg-slate-200 transition-all shadow-[0_0_15px_rgba(255,255,255,0.2)] hover:shadow-[0_0_20px_rgba(255,255,255,0.4)]">
                                Đăng ký
                            </Link>
                        </div>
                    )}
                </div>
            </nav>

            {/* HERO SECTION */}
            <div className="relative h-[85vh] w-full flex flex-col justify-center items-center text-center px-4">
                <div className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1563720225384-9c0f67411643?q=80&w=1920&auto=format&fit=crop')" }}>
                    <div className="absolute inset-0 bg-gradient-to-b from-slate-900/70 via-slate-900/40 to-slate-900"></div>
                </div>

                <div className="relative z-10 max-w-4xl mx-auto mt-16 animate-in fade-in zoom-in duration-1000">
                    <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 drop-shadow-lg leading-tight">
                        Khẳng Định Đẳng Cấp <br/>
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300">Trên Mọi Hành Trình</span>
                    </h1>
                </div>

                {/* THANH TÌM KIẾM */}
                <div className="relative z-20 w-full max-w-5xl bg-slate-900/40 backdrop-blur-2xl border border-white/10 p-4 md:p-6 rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.3)] flex flex-col md:flex-row gap-4 items-end mt-8">
                    <SearchField label="Nhận xe tại" icon={<MapPin size={18}/>} placeholder="Thành phố, Sân bay..." />
                    <SearchField label="Ngày nhận" icon={<Calendar size={18}/>} type="date" />
                    <SearchField label="Ngày trả" icon={<Calendar size={18}/>} type="date" />
                    <button className="w-full md:w-auto bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white px-8 py-3.5 rounded-xl font-bold transition-all shadow-lg shadow-blue-600/20 flex items-center justify-center gap-2 flex-shrink-0">
                        <Search size={18} /> Tìm Xe
                    </button>
                </div>
            </div>

            {/* FEATURED CARS */}
            <div className="max-w-7xl mx-auto px-8 py-24">
                <div className="flex justify-between items-end mb-12">
                    <div>
                        <h2 className="text-3xl font-black text-white mb-2">Đội Xe Đẳng Cấp</h2>
                        <p className="text-slate-400">Trải nghiệm những cỗ máy tốc độ hoàn hảo nhất.</p>
                    </div>
                </div>

                {loading ? (
                    <div className="text-center py-20 text-blue-400 animate-pulse">Đang nạp dữ liệu siêu xe...</div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                        {featuredCars.map(car => (
                            <div key={car.id} className="group bg-slate-800/30 border border-slate-700/50 rounded-3xl overflow-hidden hover:border-blue-500/50 transition-all duration-500 hover:shadow-2xl hover:shadow-blue-900/20 flex flex-col">
                                
                                {/* Ảnh click được để vào trang chi tiết */}
                                <Link to={`/product/${car.id}`} className="relative h-64 overflow-hidden block cursor-pointer">
                                    <img src={car.image || fallbackImage} alt={car.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all duration-300 flex items-center justify-center">
                                        <span className="opacity-0 group-hover:opacity-100 bg-black/50 backdrop-blur-md text-white px-5 py-2 rounded-full font-semibold text-sm transform translate-y-4 group-hover:translate-y-0 transition-all flex items-center gap-2 border border-white/20">
                                            <Eye size={16} /> Xem chi tiết
                                        </span>
                                    </div>
                                </Link>

                                <div className="p-6 flex flex-col flex-grow justify-between">
                                    <div>
                                        <Link to={`/product/${car.id}`}>
                                            <h3 className="text-xl font-bold text-white mb-4 line-clamp-1 hover:text-blue-400 transition-colors">{car.name}</h3>
                                        </Link>
                                    </div>
                                    <div className="flex justify-between items-center mt-auto border-t border-slate-700/50 pt-4">
                                        <div className="text-lg font-bold text-blue-400">{(car.pricePerDay || car.price || 0).toLocaleString('vi-VN')}đ/ngày</div>
                                        
                                        <button 
                                            onClick={(e) => handleAddToCart(car, e)}
                                            disabled={car.status !== 'Available'} 
                                            className={`text-sm font-bold flex items-center gap-1 px-4 py-2 rounded-xl transition-all ${car.status === 'Available' ? 'bg-blue-600/10 text-blue-400 hover:bg-blue-600 hover:text-white' : 'text-slate-500 cursor-not-allowed bg-slate-800'}`}
                                        >
                                            {car.status === 'Available' ? 'Đặt xe' : 'Hết xe'} <ChevronRight size={16}/>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* FOOTER SECTION & MAP */}
            <footer className="bg-slate-950 border-t border-slate-800 text-slate-400 pt-16 pb-12">
                <div className="max-w-7xl mx-auto px-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 pb-12 border-b border-slate-800/80">
                        
                        {/* Cột 1: Thông tin thương hiệu */}
                        <div className="lg:col-span-4 space-y-4">
                            <div className="text-2xl font-black tracking-tighter text-white flex items-center gap-2">
                                <span className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center text-sm shadow-[0_0_15px_rgba(37,99,235,0.5)]">T</span>
                                LUXURY<span className="text-blue-500 font-light">RIDE</span>
                            </div>
                            <p className="text-sm leading-relaxed text-slate-400 pr-4">
                                Dịch vụ cho thuê siêu xe hàng đầu Việt Nam. Mang đến trải nghiệm cầm lái khác biệt, đẳng cấp và tuyệt đối an toàn trên mọi hành trình.
                            </p>
                            <div className="flex items-center gap-3 pt-2">
                                
                              
                                <a href="#" className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center hover:text-blue-400 hover:border-blue-500/50 transition-all">
                                    <Send size={18} />
                                </a>
                            </div>
                        </div>

                        {/* Cột 2: Liên kết nhanh */}
                        <div className="lg:col-span-2 space-y-4">
                            <h3 className="text-white font-bold text-base tracking-wide uppercase">Khám phá</h3>
                            <ul className="space-y-2.5 text-sm">
                                <li><Link to="/" className="hover:text-blue-400 transition-colors">Trang chủ</Link></li>
                                <li><Link to="/products" className="hover:text-blue-400 transition-colors">Đội xe thể thao</Link></li>
                                <li><Link to="#" className="hover:text-blue-400 transition-colors">Dịch vụ xe cưới</Link></li>
                                <li><Link to="#" className="hover:text-blue-400 transition-colors">Cho thuê theo tháng</Link></li>
                                <li><Link to="/orders" className="hover:text-blue-400 transition-colors">Lịch sử đặt xe</Link></li>
                            </ul>
                        </div>

                        {/* Cột 3: Liên hệ */}
                        <div className="lg:col-span-3 space-y-4">
                            <h3 className="text-white font-bold text-base tracking-wide uppercase">Liên hệ</h3>
                            <ul className="space-y-3 text-sm">
                                <li className="flex items-start gap-3">
                                    <MapPin size={18} className="text-blue-400 shrink-0 mt-0.5" />
                                    <span>Tòa nhà Landmark 81, Bình Thạnh, TP. Hồ Chí Minh</span>
                                </li>
                                <li className="flex items-center gap-3">
                                    <Phone size={18} className="text-blue-400 shrink-0" />
                                    <span className="font-semibold text-white">0909 123 456 (24/7)</span>
                                </li>
                                <li className="flex items-center gap-3">
                                    <Mail size={18} className="text-blue-400 shrink-0" />
                                    <span>contact@luxuryride.vn</span>
                                </li>
                                <li className="flex items-center gap-3">
                                    <Clock size={18} className="text-blue-400 shrink-0" />
                                    <span>08:00 - 22:00 (Hàng ngày)</span>
                                </li>
                            </ul>
                        </div>

                        {/* Cột 4: Google Maps Showroom */}
                        <div className="lg:col-span-3 space-y-3">
                            <h3 className="text-white font-bold text-base tracking-wide uppercase flex items-center gap-2">
                                <MapPin size={16} className="text-blue-400" /> Showroom Vị Trí
                            </h3>
                            <div className="w-full h-44 rounded-2xl overflow-hidden border border-slate-800 shadow-lg relative group">
                                <iframe 
                                    title="Showroom Location Map"
                                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3919.197827503112!2d106.7193643758385!3d10.793853158825838!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x317527c2f8f30911%3A0x3612089408ed1a71!2sLandmark%2081!5e0!2m3!1svi!2svn!4v1710000000000!5m2!1svi!2svn" 
                                    className="w-full h-full border-0 filter grayscale contrast-125 opacity-80 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-500"
                                    allowFullScreen="" 
                                    loading="lazy" 
                                    referrerPolicy="no-referrer-when-downgrade"
                                ></iframe>
                            </div>
                        </div>

                    </div>

                    {/* Dòng Copyright */}
                    <div className="pt-8 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-500 gap-4">
                        <div>
                            &copy; {new Date().getFullYear()} LUXURY RIDE. Tất cả quyền được bảo lưu.
                        </div>
                        <div className="flex gap-6">
                            <a href="#" className="hover:text-slate-400 transition-colors">Điều khoản dịch vụ</a>
                            <a href="#" className="hover:text-slate-400 transition-colors">Chính sách bảo mật</a>
                            <a href="#" className="hover:text-slate-400 transition-colors">Quy trình đặt cọc</a>
                        </div>
                    </div>
                </div>
            </footer>

        </div>
    );
}

function SearchField({ label, icon, placeholder, type = "text" }) {
    return (
        <div className="w-full text-left">
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">{label}</label>
            <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500">{icon}</div>
                <input type={type} placeholder={placeholder} className="w-full bg-slate-950/50 border border-slate-700 text-white rounded-xl py-3 pl-12 pr-4 outline-none focus:border-blue-500 transition-all" />
            </div>
        </div>
    );
}