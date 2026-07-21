import { BrowserRouter, Routes, Route, Navigate, Outlet } from "react-router-dom";

// --- Import Layouts ---
import AdminLayout from "../layouts/AdminLayout";

// --- Import Pages ---
import Login from "../pages/admin/Login";          // Login Admin
import LoginCustomer from "../pages/customer/LoginCustomer"; // Login Khách hàng (Bạn hãy tạo file này)
import Home from "../pages/customer/Home"; 
import Register from "../pages/customer/Register";
import ProductDetail from '../pages/customer/ProductDetail';
import Cart from '../pages/customer/Cart';
import OrderHistory from '../pages/customer/OrderHistory';
import PaymentResult from '../pages/customer/PaymentResult';

// Các trang Admin
import Dashboard from "../pages/admin/Dashboard";
import Users from "../pages/admin/Users";
import Products from "../pages/admin/Products";
import Orders from "../pages/admin/Orders";
import Inventory from "../pages/admin/Inventory";


const CustomerLayout = () => {
    return (
        <div className="min-h-screen bg-slate-900 text-white font-sans">
            <Outlet />
        </div>
    );
};

export default function AppRoutes() {
    return (
        <BrowserRouter>
            <Routes>
                {/* 1. Tuyến đường Đăng nhập (Tách biệt) */}
                <Route path="/login" element={<Login />} />
                <Route path="/customer-login" element={<LoginCustomer />} />

                {/* 2. Luồng KHÁCH HÀNG */}
                <Route path="/" element={<CustomerLayout />}>
                    <Route index element={<Home />} />
                    <Route path="register" element={<Register />} />
                    <Route path="/product/:id" element={<ProductDetail />} />
                    <Route path="/cart" element={<Cart />} />
                    <Route path="/orders" element={<OrderHistory />} />
                    <Route path="/payment-result" element={<PaymentResult />} />
                </Route>

                {/* 3. Luồng ADMIN */}
                <Route path="/admin" element={<AdminLayout />}>
                    <Route index element={<Navigate to="/admin/dashboard" replace />} />
                    <Route path="dashboard" element={<Dashboard />} />
                    <Route path="users" element={<Users />} />
                    <Route path="products" element={<Products />} />
                    <Route path="orders" element={<Orders />} />
                    <Route path="inventory" element={<Inventory />} />
                </Route>
            </Routes>
        </BrowserRouter>
    );
}