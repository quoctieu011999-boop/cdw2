package com.example.order_service;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.LocalDateTime;

@Document(collection = "revenue_logs") 
public class RevenueLog {
    @Id
    private String id;
    private String orderId;
    private double totalAmount;
    private LocalDateTime createdAt;

    public RevenueLog(String orderId, double totalAmount) {
        this.orderId = orderId;
        this.totalAmount = totalAmount;
        this.createdAt = LocalDateTime.now();
    }
    // Getter và Setter
    public String getId() { return id; }
    public String getOrderId() { return orderId; }
    public double getTotalAmount() { return totalAmount; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}