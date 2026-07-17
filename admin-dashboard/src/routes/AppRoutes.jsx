import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "../pages/Login";
import Dashboard from "../pages/Dashboard";
import Users from "../pages/Users";
import Products from "../pages/Products";
import Orders from "../pages/Orders";
import Inventory from "../pages/Inventory";

import AdminLayout from "../layouts/AdminLayout";

export default function AppRoutes() {
    return (
        <BrowserRouter>
            <Routes>
                {/* 1. Đã thêm route /login chuẩn xác để hứng sự kiện navigate('/login') */}
                <Route path="/login" element={<Login />} />

                {/* 2. (Tùy chọn) Chuyển hướng người dùng từ "/" sang "/login" */}
                <Route path="/" element={<Navigate to="/login" replace />} />

                <Route element={<AdminLayout />}>
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/users" element={<Users />} />
                    <Route path="/products" element={<Products />} />
                    <Route path="/orders" element={<Orders />} />
                    <Route path="/inventory" element={<Inventory />} />
                </Route>
            </Routes>
        </BrowserRouter>
    );
}