package com.example.order_service.dto;

import java.util.List;

public class OrderRequest {
    
    private Long userId;
    
    // Thêm trường ghi chú để khách hàng có thể dặn dò khi đặt xe
    private String note;
    
    private List<OrderItemRequest> items;

    public OrderRequest() {
    }

    // Getters
    public Long getUserId() { 
        return userId; 
    }
    
    public String getNote() { 
        return note; 
    }
    
    public List<OrderItemRequest> getItems() { 
        return items; 
    }

    // Setters
    public void setUserId(Long userId) { 
        this.userId = userId; 
    }
    
    public void setNote(String note) { 
        this.note = note; 
    }
    
    public void setItems(List<OrderItemRequest> items) { 
        this.items = items; 
    }
}