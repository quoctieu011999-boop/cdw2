package com.example.product_service.dto;

public class ProductDto {
    private Long id;
    private String name;
    private double pricePerDay; // Đồng bộ với React
    private String image;       // Thêm trường này
    private String licensePlate;// Thêm trường này
    private String status;      // Thêm trường này

    // Constructor đầy đủ
    public ProductDto(Long id, String name, double pricePerDay, String image, String licensePlate, String status) {
        this.id = id;
        this.name = name;
        this.pricePerDay = pricePerDay;
        this.image = image;
        this.licensePlate = licensePlate;
        this.status = status;
    }

    // Các Getter và Setter
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public double getPricePerDay() { return pricePerDay; }
    public void setPricePerDay(double pricePerDay) { this.pricePerDay = pricePerDay; }

    public String getImage() { return image; }
    public void setImage(String image) { this.image = image; }

    public String getLicensePlate() { return licensePlate; }
    public void setLicensePlate(String licensePlate) { this.licensePlate = licensePlate; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}