import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, LogOut, ChevronLeft, Trash2, CalendarDays, Wallet, ArrowRight } from 'lucide-react';
import orderApi from '../../api/orderApi'; 

export default function Cart() {
    const navigate = useNavigate();
    
    // State
    const [currentUser, setCurrentUser] = useState(null);
    const [cartItems, setCartItems] = useState([]);

    useEffect(() => {
        // CẬP NHẬT: Lấy thông tin User thật 100% từ localStorage, XÓA MOCK DATA
        const storedUser = JSON.parse(localStorage.getItem('user'));
        if (storedUser) {
            setCurrentUser(storedUser);
        }

        // Lấy giỏ hàng từ localStorage
        const items = JSON.parse(localStorage.getItem('cart')) || [];
        setCartItems(items);
    }, []);

    // Xóa xe khỏi giỏ hàng
    const handleRemoveItem = (id) => {
        if (window.confirm("Bạn có chắc muốn bỏ xe này khỏi giỏ hàng?")) {
            const updatedCart = cartItems.filter(item => item.id !== id);
            setCartItems(updatedCart);
            localStorage.setItem('cart', JSON.stringify(updatedCart));
        }
    };

    // Hàm thay đổi ngày trực tiếp trong giỏ
    const handleDateChange = (id, field, value) => {
        const updatedCart = cartItems.map(item => {
            if (item.id === id) {
                const updatedItem = { ...item, [field]: value };
                
                // Logic tính lại số ngày thuê (rentDays)
                if (updatedItem.rentStartDate && updatedItem.rentEndDate) {
                    const start = new Date(updatedItem.rentStartDate);
                    const end = new Date(updatedItem.rentEndDate);
                    
                    if (end >= start) {
                        const diffTime = Math.abs(end - start);
                        updatedItem.rentDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
                    } else {
                        // Nếu khách chọn ngày trả trước ngày nhận, báo lỗi
                        if (field === 'rentEndDate') {
                            alert("Ngày trả xe không được trước ngày nhận!");
                            return item; 
                        } else {
                            // Nếu đổi ngày nhận trễ hơn ngày trả
                            updatedItem.rentEndDate = value;
                            updatedItem.rentDays = 1;
                        }
                    }
                }
                return updatedItem;
            }
            return item;
        });

        setCartItems(updatedCart);
        localStorage.setItem('cart', JSON.stringify(updatedCart)); 
    };

    // CẬP NHẬT: Xử lý Đặt xe & Thanh toán VNPay
    const handleCheckout = async () => {
        if (cartItems.length === 0) return;

        // Bắt buộc đăng nhập thật mới được đặt hàng
        if (!currentUser) {
            alert("Vui lòng đăng nhập để thực hiện thanh toán!");
            navigate('/login');
            return;
        }
        
        // Validate ngày nhận/trả
        const invalidItem = cartItems.find(item => !item.rentStartDate || !item.rentEndDate);
        if (invalidItem) {
            alert(`Vui lòng chọn đầy đủ ngày nhận và trả cho xe: ${invalidItem.name}`);
            return;
        }

        try {
            const orderData = {
                userId: currentUser.id,
                items: cartItems.map(item => ({
                    productId: item.id,
                    quantity: 1,
                    price: item.pricePerDay || item.price,
                    rentStartDate: item.rentStartDate,
                    rentEndDate: item.rentEndDate,
                    rentDays: item.rentDays
                }))
            };

            const response = await orderApi.create(orderData);
            const data = response.data || response;

            if (data && data.paymentUrl) {
                // TRƯỚC KHI CHUYỂN HƯỚNG SANG VNPAY, XÓA GIỎ HÀNG ĐỂ TRÁNH ĐẶT TRÙNG
                localStorage.removeItem('cart'); 
                setCartItems([]); // Cập nhật state để giao diện trống ngay lập tức
                
                window.location.href = data.paymentUrl;
            } else {
                // Nếu không dùng VNPay, thực hiện xóa giỏ hàng và sang trang đơn hàng
                alert("🎉 Đặt xe thành công!");
                localStorage.removeItem('cart'); 
                setCartItems([]);
                navigate('/orders'); 
            }

        } catch (error) {
            console.error("Lỗi khi đặt xe:", error);
            alert("Có lỗi xảy ra khi tạo đơn hàng. Vui lòng kiểm tra lại!");
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setCurrentUser(null);
        navigate('/'); 
    };

    // Tính toán tổng tiền
    const calculateTotal = () => {
        return cartItems.reduce((total, item) => {
            const price = item.pricePerDay || item.price || 0;
            const days = item.rentDays || 1;
            return total + (price * days);
        }, 0);
    };

    const fallbackImage = "https://images.unsplash.com/photo-1617531653332-bd46c24f2068?q=80&w=1000&auto=format&fit=crop";

    // Lấy ngày hôm nay định dạng yyyy-mm-dd để chặn chọn quá khứ
    const todayStr = new Date().toISOString().split('T')[0];

    return (
        <div className="bg-slate-900 min-h-screen text-slate-50 font-sans selection:bg-blue-500 selection:text-white pb-20">
            
            {/* NAVBAR */}
            <nav className="w-full z-50 px-8 py-6 flex justify-between items-center bg-slate-900 border-b border-slate-800">
                <Link to="/" className="text-2xl font-black tracking-tighter text-white flex items-center gap-2 hover:opacity-80 transition-opacity">
                    <span className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center text-sm shadow-[0_0_15px_rgba(37,99,235,0.5)]">T</span>
                    LUXURY<span className="text-blue-500 font-light">RIDE</span>
                </Link>
                
                <div className="flex items-center gap-4">
                    {currentUser ? (
                        <div className="flex items-center gap-5">
                            <Link to="/cart" className="relative text-blue-400 p-2 bg-blue-600/10 rounded-full">
                                <ShoppingCart size={22} />
                                {cartItems.length > 0 && (
                                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-blue-600 text-white text-[11px] font-bold flex items-center justify-center rounded-full shadow-lg shadow-blue-500/50 border-2 border-slate-900">
                                        {cartItems.length}
                                    </span>
                                )}
                            </Link>

                            <div className="flex items-center gap-3 pl-5 border-l border-slate-700/60">
                                <Link to="/orders" className="flex items-center gap-3 group" title="Xem lịch sử đặt xe">
                                    <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-blue-600 to-cyan-400 flex items-center justify-center text-sm font-bold text-white shadow-lg shadow-blue-500/30 group-hover:scale-105 transition-transform">
                                        {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : 'U'}
                                    </div>
                                </Link>
                                <button onClick={handleLogout} className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-400/10 rounded-full transition-all ml-2" title="Đăng xuất">
                                    <LogOut size={20} />
                                </button>
                            </div>
                        </div>
                    ) : (
                        // Giao diện khi khách chưa đăng nhập thật
                        <div className="flex items-center gap-4">
                            <Link to="/login" className="text-sm font-semibold text-white hover:text-blue-400 transition-colors">Đăng nhập</Link>
                        </div>
                    )}
                </div>
            </nav>

            {/* MAIN CONTENT */}
            <div className="max-w-7xl mx-auto px-8 mt-12 animate-fade-in">
                
                <div className="flex items-center gap-4 mb-8">
                    <Link to="/" className="p-2 bg-slate-800 text-slate-400 hover:text-blue-400 hover:bg-slate-700 rounded-full transition-colors">
                        <ChevronLeft size={24} />
                    </Link>
                    <h1 className="text-3xl font-black text-white">Giỏ hàng của bạn</h1>
                </div>

                {cartItems.length === 0 ? (
                    <div className="bg-slate-800/30 border border-slate-700/50 rounded-3xl p-16 text-center flex flex-col items-center">
                        <div className="w-24 h-24 bg-slate-800 rounded-full flex items-center justify-center mb-6">
                            <ShoppingCart size={40} className="text-slate-500" />
                        </div>
                        <h2 className="text-2xl font-bold text-white mb-3">Giỏ hàng trống</h2>
                        <p className="text-slate-400 mb-8 max-w-md">Bạn chưa chọn chiếc siêu xe nào cho hành trình của mình. Hãy quay lại trang chủ để khám phá nhé!</p>
                        <Link to="/" className="bg-blue-600 hover:bg-blue-500 text-white px-8 py-3.5 rounded-xl font-bold transition-all shadow-lg shadow-blue-600/25">
                            Khám phá đội xe ngay
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                        
                        {/* Danh sách xe đã chọn */}
                        <div className="lg:col-span-8 space-y-6">
                            {cartItems.map((item) => {
                                const price = item.pricePerDay || item.price || 0;
                                const days = item.rentDays || 1;
                                const subtotal = price * days;

                                return (
                                    <div key={item.id} className="bg-slate-800/40 border border-slate-700 rounded-2xl p-5 flex flex-col md:flex-row gap-6 relative group">
                                        
                                        <div className="w-full md:w-48 h-32 rounded-xl overflow-hidden shrink-0">
                                            <img src={item.image || fallbackImage} alt={item.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                                        </div>

                                        <div className="flex-grow flex flex-col justify-between">
                                            <div className="pr-10">
                                                <h3 className="text-xl font-bold text-white mb-3">{item.name}</h3>
                                                
                                                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-3">
                                                    <div className="flex items-center gap-2 bg-slate-900/50 border border-slate-700 p-1.5 rounded-xl">
                                                        <CalendarDays size={16} className="text-blue-400 ml-2"/>
                                                        <span className="text-sm text-slate-400">Nhận:</span>
                                                        <input 
                                                            type="date"
                                                            min={todayStr}
                                                            value={item.rentStartDate || ''}
                                                            onChange={(e) => handleDateChange(item.id, 'rentStartDate', e.target.value)}
                                                            className="bg-transparent text-sm text-white outline-none cursor-pointer p-1"
                                                        />
                                                    </div>

                                                    <div className="flex items-center gap-2 bg-slate-900/50 border border-slate-700 p-1.5 rounded-xl">
                                                        <CalendarDays size={16} className="text-amber-400 ml-2"/>
                                                        <span className="text-sm text-slate-400">Trả:</span>
                                                        <input 
                                                            type="date"
                                                            min={item.rentStartDate || todayStr} 
                                                            value={item.rentEndDate || ''}
                                                            onChange={(e) => handleDateChange(item.id, 'rentEndDate', e.target.value)}
                                                            className="bg-transparent text-sm text-white outline-none cursor-pointer p-1"
                                                        />
                                                    </div>
                                                </div>

                                                <div className="text-xs text-slate-400 border border-slate-700 inline-block px-3 py-1 rounded-lg">
                                                    Thời gian thuê: <span className="font-bold text-white text-sm">{days} ngày</span>
                                                </div>
                                            </div>

                                            <div className="mt-4 flex items-end justify-between">
                                                <div className="text-sm text-slate-400">Đơn giá: {price.toLocaleString('vi-VN')}đ/ngày</div>
                                                <div className="text-xl font-bold text-blue-400">{subtotal.toLocaleString('vi-VN')}đ</div>
                                            </div>
                                        </div>

                                        <button 
                                            onClick={() => handleRemoveItem(item.id)}
                                            className="absolute top-4 right-4 p-2 text-slate-500 hover:text-red-400 hover:bg-red-400/10 rounded-full transition-colors"
                                            title="Bỏ khỏi giỏ"
                                        >
                                            <Trash2 size={20} />
                                        </button>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Tổng kết đơn hàng */}
                        <div className="lg:col-span-4">
                            <div className="bg-slate-800/40 border border-slate-700 rounded-3xl p-6 sticky top-28">
                                <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                                    <Wallet size={24} className="text-blue-400" /> Tổng Thanh Toán
                                </h3>
                                
                                <div className="space-y-4 mb-6">
                                    <div className="flex justify-between text-slate-400">
                                        <span>Tạm tính ({cartItems.length} xe):</span>
                                        <span className="font-medium text-white">{calculateTotal().toLocaleString('vi-VN')}đ</span>
                                    </div>
                                    <div className="flex justify-between text-slate-400">
                                        <span>Thuế VAT (0%):</span>
                                        <span className="font-medium text-white">0đ</span>
                                    </div>
                                    <div className="flex justify-between text-slate-400">
                                        <span>Phí giao xe:</span>
                                        <span className="font-medium text-green-400">Miễn phí</span>
                                    </div>
                                    <hr className="border-slate-700" />
                                    <div className="flex justify-between items-center">
                                        <span className="text-lg font-bold text-white">Tổng cộng:</span>
                                        <span className="text-3xl font-black text-blue-400">
                                            {calculateTotal().toLocaleString('vi-VN')}đ
                                        </span>
                                    </div>
                                </div>

                                <div className="bg-blue-900/20 border border-blue-800/50 rounded-xl p-4 mb-6 text-sm text-blue-200">
                                    <span className="font-bold text-blue-400">Lưu ý:</span> Số tiền trên chưa bao gồm phí đặt cọc (Sẽ được thanh toán khi ký hợp đồng nhận xe).
                                </div>

                                <button 
                                    onClick={handleCheckout}
                                    className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl font-bold text-lg transition-all shadow-lg shadow-blue-600/25 flex items-center justify-center gap-2 hover:-translate-y-1"
                                >
                                    Tiến hành đặt xe <ArrowRight size={20} />
                                </button>
                            </div>
                        </div>

                    </div>
                )}
            </div>
        </div>
    );
}