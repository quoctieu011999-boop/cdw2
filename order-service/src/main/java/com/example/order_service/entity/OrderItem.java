package com.example.order_service.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

@Entity
@Table(name = "order_items")
public class OrderItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "order_id")
    private Order order;

    @Column(name = "product_id")
    private Long productId;

    private Integer quantity;

    private Double price;

    // THÊM: Ngày nhận xe
    @Column(name = "rent_start_date")
    private String rentStartDate;

    // THÊM: Ngày trả xe
    @Column(name = "rent_end_date")
    private String rentEndDate;

    // THÊM: Tổng số ngày thuê
    @Column(name = "rent_days")
    private Integer rentDays;

    public OrderItem() {}

    // Getters
    public Long getId() { return id; }
    public Order getOrder() { return order; }
    public Long getProductId() { return productId; }
    public Integer getQuantity() { return quantity; }
    public Double getPrice() { return price; }
    public String getRentStartDate() { return rentStartDate; }
    public String getRentEndDate() { return rentEndDate; }
    public Integer getRentDays() { return rentDays; }

    // Setters
    public void setId(Long id) { this.id = id; }
    public void setOrder(Order order) { this.order = order; }
    public void setProductId(Long productId) { this.productId = productId; }
    public void setQuantity(Integer quantity) { this.quantity = quantity; }
    public void setPrice(Double price) { this.price = price; }
    public void setRentStartDate(String rentStartDate) { this.rentStartDate = rentStartDate; }
    public void setRentEndDate(String rentEndDate) { this.rentEndDate = rentEndDate; }
    public void setRentDays(Integer rentDays) { this.rentDays = rentDays; }
}