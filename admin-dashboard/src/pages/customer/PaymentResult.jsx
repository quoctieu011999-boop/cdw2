import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export default function PaymentResult() {
    const navigate = useNavigate();

    const [status, setStatus] = useState("Đang xác thực thanh toán...");

    useEffect(() => {

        const verifyPayment = async () => {

            try {

                // Lấy toàn bộ query string
                const query = window.location.search;

                // Gọi backend xác thực
                const response = await axios.get(
                    'http://localhost:8080/api/orders/payment-result'

                );

                setStatus(response.data);

                localStorage.removeItem("cart");

                setTimeout(() => {
                    navigate("/orders");
                }, 2000);

            } catch (error) {

                setStatus(
                    error.response?.data ||
                    "Thanh toán thất bại!"
                );

                setTimeout(() => {
                    navigate("/cart");
                }, 2000);

            }

        };

        verifyPayment();

    }, [navigate]);

    return (
        <div className="flex items-center justify-center min-h-screen bg-slate-900">
            <div className="bg-white rounded-xl shadow-lg p-8 text-center">

                <h1 className="text-2xl font-bold mb-4">
                    {status}
                </h1>

                <p className="text-gray-500">
                    Vui lòng chờ...
                </p>

            </div>
        </div>
    );
}