import { Link, useLocation } from "react-router-dom";
import { LayoutDashboard, Users, Car, ShoppingCart, Warehouse, Settings } from "lucide-react";

export default function Sidebar() {
    const location = useLocation();

   
const menuItems = [
    { path: "/admin/dashboard", label: "Dashboard", icon: <LayoutDashboard size={20} /> },
    { path: "/admin/users", label: "Users", icon: <Users size={20} /> },
    { path: "/admin/products", label: "Products", icon: <Car size={20} /> },
    { path: "/admin/orders", label: "Orders", icon: <ShoppingCart size={20} /> },
    { path: "/admin/inventory", label: "Inventory", icon: <Warehouse size={20} /> },
];

    return (
        <div className="w-72 bg-white border-r border-slate-200/60 flex flex-col h-screen sticky top-0">
            {/* Logo */}
            <div className="py-8 px-8">
                <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
                    <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white">
                        <span className="text-lg">T</span>
                    </div>
                    ERP TOY
                </h1>
            </div>

            {/* Menu */}
            <nav className="flex-1 px-4 space-y-1">
                {menuItems.map((item) => {
                    const isActive = location.pathname === item.path;
                    return (
                        <Link 
                            key={item.path}
                            to={item.path} 
                            className={`flex items-center gap-3 px-4 py-3 rounded-xl font-semibold transition-all duration-200 ${
                                isActive 
                                ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20" 
                                : "text-slate-500 hover:text-blue-600 hover:bg-blue-50"
                            }`}
                        >
                            {item.icon}
                            {item.label}
                        </Link>
                    );
                })}
            </nav>

            {/* Footer */}
            <div className="p-6 mt-auto">
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Phiên bản</p>
                    <p className="text-sm font-semibold text-slate-700">Automotive System v1.0</p>
                </div>
            </div>
        </div>
    );
}