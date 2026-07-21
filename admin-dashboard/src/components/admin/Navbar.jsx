import { useNavigate } from 'react-router-dom';

export default function Navbar() {
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem('access_token');
        navigate('/login'); 
    };

    return (
        <nav className="sticky top-0 z-20 bg-white/70 backdrop-blur-xl border-b border-slate-200/60 px-8 py-3 flex justify-between items-center transition-all duration-300">
            {/* Tiêu đề trang - Tăng thêm độ đậm và khoảng cách */}
            <h2 className="text-lg font-extrabold text-slate-800 tracking-tight">
                Overview <span className="text-blue-600">Dashboard</span>
            </h2>

            {/* Công cụ bên phải */}
            <div className="flex items-center gap-6">
                
                {/* Thanh tìm kiếm - Nâng cấp kiểu dáng */}
                <div className="hidden md:flex items-center bg-slate-100/50 hover:bg-slate-100 transition-colors border border-slate-200/50 rounded-xl px-4 py-2 w-64 group">
                    <svg className="w-4 h-4 text-slate-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
                    <input className="bg-transparent border-none outline-none text-sm text-slate-600 w-full placeholder:text-slate-400" placeholder="Search..." />
                </div>
                
                {/* Khu vực User & Hành động */}
                <div className="flex items-center gap-4">
                    {/* Cụm Avatar và Tên - Thiết kế mới */}
                    <div className="flex items-center gap-3 pl-4 border-l border-slate-200">
                        <div className="text-right hidden md:block">
                            <p className="text-sm font-bold text-slate-800 leading-none">Admin User</p>
                            <p className="text-[10px] uppercase tracking-widest text-slate-400 font-semibold mt-1">Manager</p>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-500 to-blue-600 flex items-center justify-center text-white font-bold shadow-lg shadow-blue-500/30">
                            A
                        </div>
                    </div>

                    {/* Nút Đăng xuất - Thiết kế tinh tế */}
                    <button 
                        onClick={handleLogout}
                        className="group flex items-center gap-2 text-sm font-semibold text-slate-400 hover:text-red-500 transition-all duration-200"
                        title="Đăng xuất"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 group-hover:scale-110 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                        </svg>
                    </button>
                </div>
            </div>
        </nav>
    );
}