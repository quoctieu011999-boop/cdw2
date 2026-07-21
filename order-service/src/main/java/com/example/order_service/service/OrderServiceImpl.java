package com.example.order_service.service.impl;

import com.example.order_service.client.ProductClient;
import com.example.order_service.dto.OrderItemRequest;
import com.example.order_service.dto.OrderRequest;
import com.example.order_service.entity.Order;
import com.example.order_service.entity.OrderItem;
import com.example.order_service.repository.OrderRepository;
import com.example.order_service.service.OrderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;

@Service
@Transactional
public class OrderServiceImpl implements OrderService {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private ProductClient productClient;

    @Override
    public Order createOrder(OrderRequest request) {

        Order order = new Order();
        order.setUserId(request.getUserId());
        order.setStatus("PENDING");

        double total = 0;

        for (OrderItemRequest item : request.getItems()) {

            Map<String, Object> product =
                    productClient.getProductById(item.getProductId());

            double price = 0;

            if (product.get("pricePerDay") != null) {
                price = ((Number) product.get("pricePerDay")).doubleValue();
            } else if (product.get("price") != null) {
                price = ((Number) product.get("price")).doubleValue();
            }

            int quantity = item.getQuantity() == null ? 1 : item.getQuantity();
            int rentDays = item.getRentDays() == null ? 1 : item.getRentDays();

            OrderItem orderItem = new OrderItem();
            orderItem.setProductId(item.getProductId());
            orderItem.setPrice(price);
            orderItem.setQuantity(quantity);
            orderItem.setRentDays(rentDays);
            orderItem.setRentStartDate(item.getRentStartDate());
            orderItem.setRentEndDate(item.getRentEndDate());

            order.addOrderItem(orderItem);

            total += price * quantity * rentDays;
        }

        order.setTotalAmount(total);

        return orderRepository.save(order);
    }

    @Override
    public Order updateOrderStatus(Long orderId, String status) {

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));

        order.setStatus(status);

        return orderRepository.save(order);
    }
}