package com.example.order_service.controller;

import com.example.order_service.client.UserClient;
import com.example.order_service.config.VNPayConfig;
import com.example.order_service.dto.OrderRequest;
import com.example.order_service.entity.Order;
import com.example.order_service.repository.OrderRepository;
import com.example.order_service.service.OrderService;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import java.net.URI;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.util.*;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    @Autowired private UserClient userClient;
    @Autowired private RabbitTemplate rabbitTemplate;
    @Autowired private OrderService orderService;
    @Autowired private OrderRepository orderRepository;

    @Value("${vnpay.tmnCode}") private String vnp_TmnCode;
    @Value("${vnpay.hashSecret}") private String vnp_HashSecret;
    @Value("${vnpay.payUrl}") private String vnp_PayUrl;
    @Value("${vnpay.returnUrl}") private String vnp_ReturnUrl;

    @PostMapping
    public ResponseEntity<?> createOrder(HttpServletRequest httpRequest,
                                         @RequestBody OrderRequest request) {

        try {
            userClient.getUserById(request.getUserId());
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Khách hàng không tồn tại!");
        }

        Order order = orderService.createOrder(request);

        // RabbitMQ
        try {
            rabbitTemplate.convertAndSend("", "order_queue", "New Order #" + order.getId());
        } catch (Exception e) {
            e.printStackTrace();
        }

        String txnRef = String.valueOf(order.getId());

        // Xử lý Timezone 15 phút
        Calendar calendar = Calendar.getInstance(TimeZone.getTimeZone("Asia/Ho_Chi_Minh"));
        SimpleDateFormat formatter = new SimpleDateFormat("yyyyMMddHHmmss");
        formatter.setTimeZone(TimeZone.getTimeZone("Asia/Ho_Chi_Minh"));

        String createDate = formatter.format(calendar.getTime());
        calendar.add(Calendar.MINUTE, 15);
        String expireDate = formatter.format(calendar.getTime());

        String ipAddr = httpRequest.getRemoteAddr();

        Map<String, String> vnp_Params = new HashMap<>();
        vnp_Params.put("vnp_Version", "2.1.0");
        vnp_Params.put("vnp_Command", "pay");
        vnp_Params.put("vnp_TmnCode", vnp_TmnCode);
        vnp_Params.put("vnp_Amount", String.valueOf((long) (order.getTotalAmount() * 100)));
        vnp_Params.put("vnp_CurrCode", "VND");
        vnp_Params.put("vnp_TxnRef", txnRef);
        // Thay khoảng trắng thành gạch dưới để tránh lỗi Encode của VNPAY
        vnp_Params.put("vnp_OrderInfo", "Thanh_toan_don_hang_" + txnRef);
        vnp_Params.put("vnp_OrderType", "other");
        vnp_Params.put("vnp_Locale", "vn");
        vnp_Params.put("vnp_ReturnUrl", vnp_ReturnUrl);
        vnp_Params.put("vnp_IpAddr", ipAddr);
        vnp_Params.put("vnp_CreateDate", createDate);
        vnp_Params.put("vnp_ExpireDate", expireDate);

        // GỌI HÀM CỦA VNPAYCONFIG ĐỂ TẠO CHỮ KÝ CHUẨN XÁC 100%
        String secureHash = VNPayConfig.hashAllFields(vnp_Params, vnp_HashSecret);

        List<String> fieldNames = new ArrayList<>(vnp_Params.keySet());
        Collections.sort(fieldNames);

        StringBuilder query = new StringBuilder();
        Iterator<String> itr = fieldNames.iterator();

        // CHỈ CẦN TẠO QUERY STRING ĐỂ NỐI VÀO URL (BỎ HASHDATA Ở ĐÂY)
        while (itr.hasNext()) {
            String fieldName = itr.next();
            String fieldValue = vnp_Params.get(fieldName);

            if (fieldValue != null && !fieldValue.isEmpty()) {
                try {
                    query.append(URLEncoder.encode(fieldName, StandardCharsets.US_ASCII.toString()));
                    query.append("=");
                    query.append(URLEncoder.encode(fieldValue, StandardCharsets.US_ASCII.toString()));

                    if (itr.hasNext()) {
                        query.append("&");
                    }
                } catch (Exception e) {
                    e.printStackTrace();
                }
            }
        }

        query.append("&vnp_SecureHash=").append(secureHash);

        String paymentUrl = vnp_PayUrl + "?" + query.toString();

        Map<String, Object> response = new HashMap<>();
        response.put("status", "SUCCESS");
        response.put("orderId", order.getId());
        response.put("paymentUrl", paymentUrl);

        return ResponseEntity.ok(response);
    }

    
    @GetMapping
    public ResponseEntity<?> getAllOrders() {
        return ResponseEntity.ok(orderRepository.findAll());
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getOrdersByUserId(@PathVariable Long userId) {
        return ResponseEntity.ok(orderRepository.findByUserId(userId));
    }
    @GetMapping("/payment-result")
public ResponseEntity<?> paymentResult(@RequestParam Map<String,String> params){
    String secureHash = params.remove("vnp_SecureHash");
    params.remove("vnp_SecureHashType");

    String signValue = VNPayConfig.hashAllFields(params, vnp_HashSecret);
    String frontendUrl = "http://localhost:5173/orders";

    // Kiểm tra chữ ký hợp lệ
    if(!signValue.equals(secureHash)){
        return ResponseEntity.status(HttpStatus.FOUND)
                .location(URI.create(frontendUrl + "?payment_status=invalid"))
                .build();
    }

    // Xử lý kết quả thanh toán
    String responseCode = params.get("vnp_ResponseCode");
    Long orderId = Long.parseLong(params.get("vnp_TxnRef"));

    if("00".equals(responseCode)){
        orderService.updateOrderStatus(orderId, "PAID");
        return ResponseEntity.status(HttpStatus.FOUND)
                .location(URI.create(frontendUrl + "?payment_status=success"))
                .build();
    } else {
        // Nếu thất bại, có thể gọi service để cập nhật đơn hàng thành FAILED
        orderService.updateOrderStatus(orderId, "FAILED"); 
        return ResponseEntity.status(HttpStatus.FOUND)
                .location(URI.create(frontendUrl + "?payment_status=failed"))
                .build();
    }
}
}