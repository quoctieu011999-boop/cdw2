package com.example.order_service.controller;

import com.example.order_service.RevenueLog;
import com.example.order_service.RevenueRepository;
import com.example.order_service.client.ProductClient;
import com.example.order_service.client.UserClient;
import com.example.order_service.dto.OrderItemRequest;
import com.example.order_service.dto.OrderRequest;
import com.example.order_service.entity.Order;
import com.example.order_service.entity.OrderItem;
import com.example.order_service.repository.OrderRepository;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    @Autowired
    private UserClient userClient;

    @Autowired
    private ProductClient productClient;

    @Autowired
    private RabbitTemplate rabbitTemplate;

    @Autowired
    private RevenueRepository revenueRepository;

    @Autowired
    private OrderRepository orderRepository;

    // API phục vụ cho Giao diện React hiển thị danh sách đơn hàng
    @GetMapping
    public ResponseEntity<?> getAllOrders() {
        return ResponseEntity.ok(orderRepository.findAll());
    }

    @PostMapping
    public ResponseEntity<?> createOrder(@RequestBody OrderRequest request) {

        //========================
        // 1. Kiểm tra User
        //========================
        Map<String, Object> user;
        try {
            user = userClient.getUserById(request.getUserId());
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Khách hàng không tồn tại!");
        }

        //========================
        // 2. Khởi tạo Order & Kiểm tra Product
        //========================
        Order order = new Order();
        order.setUserId(request.getUserId());
        order.setStatus("CREATED");
        
        double totalAmount = 0;
        List<Map<String, Object>> purchasedProducts = new ArrayList<>();

        for (OrderItemRequest itemReq : request.getItems()) {
            try {
                Map<String, Object> product = productClient.getProductById(itemReq.getProductId());
                
                // Lấy giá trị, linh hoạt cho cả "pricePerDay" (Product mới) hoặc "price" (cũ)
                double price = 0;
                if (product.containsKey("pricePerDay") && product.get("pricePerDay") != null) {
                    price = ((Number) product.get("pricePerDay")).doubleValue();
                } else if (product.containsKey("price") && product.get("price") != null) {
                    price = ((Number) product.get("price")).doubleValue();
                }

                // Khởi tạo OrderItem để lưu vào MySQL
                OrderItem orderItem = new OrderItem();
                orderItem.setProductId(itemReq.getProductId());
                orderItem.setQuantity(itemReq.getQuantity());
                orderItem.setPrice(price);
                
                // Liên kết Item này vào Order
                order.addOrderItem(orderItem);

                totalAmount += price * itemReq.getQuantity();
                
                // Data phục vụ cho JSON Response
                product.put("quantity_ordered", itemReq.getQuantity());
                purchasedProducts.add(product);

            } catch (Exception e) {
                return ResponseEntity.badRequest().body("Sản phẩm ID " + itemReq.getProductId() + " không tồn tại hoặc có lỗi kết nối!");
            }
        }

        //========================
        // 3. Lưu Order & OrderItems vào MySQL
        //========================
        order.setTotalAmount(totalAmount);
        
        // Nhờ CascadeType.ALL ở Entity, lệnh này lưu luôn cả OrderItem xuống DB
        order = orderRepository.save(order);
        System.out.println("[MYSQL] Order & Items Saved: " + order.getId());

        //========================
        // 4. RabbitMQ
        //========================
        String msg = "New Order #" + order.getId() + " from " + user.get("name") + " | Total: $" + totalAmount;
        try {
            rabbitTemplate.convertAndSend("", "order_queue", msg);
            System.out.println("[RABBITMQ] Message Sent");
        } catch (Exception e) {
            System.out.println("[RABBITMQ] RabbitMQ chưa chạy -> Bỏ qua gửi Message");
        }

        //========================
        // 5. MongoDB
        //========================
        try {
            revenueRepository.save(new RevenueLog("ORD-" + order.getId(), totalAmount));
            System.out.println("[MONGODB] Revenue Saved");
        } catch (Exception e) {
            System.out.println("[MONGODB] Không lưu được MongoDB");
        }

        //========================
        // 6. Response
        //========================
        Map<String, Object> response = new HashMap<>();
        response.put("status", "SUCCESS");
        response.put("message", "Order created successfully");
        response.put("orderId", order.getId());
        response.put("userInfo", user);
        response.put("products", purchasedProducts);
        response.put("totalAmount", totalAmount);

        return ResponseEntity.ok(response);
    }
}