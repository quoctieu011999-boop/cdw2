import { Outlet } from "react-router-dom";
// CẬP NHẬT: Thêm "/admin" vào đường dẫn để tìm đúng file
import Sidebar from "../components/admin/Sidebar";
import Navbar from "../components/admin/Navbar";

export default function AdminLayout() {
    return (
        <div className="flex h-screen bg-slate-50 font-sans text-slate-800 overflow-hidden">
            <Sidebar />

            <div className="flex-1 flex flex-col relative">
                <Navbar />

                {/* Khu vực nội dung chính */}
                <div className="p-6 md:p-8 h-full overflow-auto">
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 min-h-full">
                        <Outlet />
                    </div>
                </div>
            </div>
        </div>
    );
}