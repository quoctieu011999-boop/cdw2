package com.example.product_service.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "products")
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "name")
    private String name;

    // Ép kiểu tên cột trong DB thành price_per_day để tránh trùng lặp
    @Column(name = "price_per_day")
    private Double pricePerDay;

    // Thêm columnDefinition = "LONGTEXT" để đủ sức chứa chuỗi Base64 rất dài của ảnh
    @Column(name = "image", columnDefinition = "LONGTEXT")
    private String image;

    @Column(name = "license_plate")
    private String licensePlate;

    @Column(name = "status")
    private String status;

    public Product() {
    }

    public Product(Long id, String name, Double pricePerDay, String image, String licensePlate, String status) {
        this.id = id;
        this.name = name;
        this.pricePerDay = pricePerDay;
        this.image = image;
        this.licensePlate = licensePlate;
        this.status = status;
    }

    // Getters và Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public Double getPricePerDay() { return pricePerDay; }
    public void setPricePerDay(Double pricePerDay) { this.pricePerDay = pricePerDay; }

    public String getImage() { return image; }
    public void setImage(String image) { this.image = image; }

    public String getLicensePlate() { return licensePlate; }
    public void setLicensePlate(String licensePlate) { this.licensePlate = licensePlate; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}