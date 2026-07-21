package com.example.order_service.dto;

public class OrderItemRequest {
    
    private Long productId;
    private Integer quantity;
    
    // Thêm các trường cho dịch vụ thuê xe
    private String rentStartDate;
    private String rentEndDate;
    private Integer rentDays;

    // Getters
    public Long getProductId() { 
        return productId; 
    }
    
    public Integer getQuantity() { 
        return quantity; 
    }
    
    public String getRentStartDate() { 
        return rentStartDate; 
    }
    
    public String getRentEndDate() { 
        return rentEndDate; 
    }
    
    public Integer getRentDays() { 
        return rentDays; 
    }

    // Setters
    public void setProductId(Long productId) { 
        this.productId = productId; 
    }
    
    public void setQuantity(Integer quantity) { 
        this.quantity = quantity; 
    }
    
    public void setRentStartDate(String rentStartDate) { 
        this.rentStartDate = rentStartDate; 
    }
    
    public void setRentEndDate(String rentEndDate) { 
        this.rentEndDate = rentEndDate; 
    }
    
    public void setRentDays(Integer rentDays) { 
        this.rentDays = rentDays; 
    }
}