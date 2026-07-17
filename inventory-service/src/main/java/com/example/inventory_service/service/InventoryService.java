package com.example.inventory_service.service;

import com.example.inventory_service.entity.Inventory;
import com.example.inventory_service.repository.InventoryRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class InventoryService {

    private final InventoryRepository repository;

    public InventoryService(InventoryRepository repository) {
        this.repository = repository;
    }

    public List<Inventory> getAll() {
        return repository.findAll();
    }

    public Inventory getByProductId(Long productId) {
        return repository.findByProductId(productId).orElse(null);
    }

    public Inventory save(Inventory inventory) {
        // Kiểm tra xem sản phẩm đã có trong kho chưa để tránh trùng lặp
        Optional<Inventory> existing = repository.findByProductId(inventory.getProductId());
        if (existing.isPresent()) {
            throw new RuntimeException("Sản phẩm mã " + inventory.getProductId() + " đã tồn tại trong kho! Vui lòng dùng chức năng Cập nhật.");
        }
        return repository.save(inventory);
    }

    public Inventory update(Long productId, Inventory inventoryDetails) {
        // Tìm bản ghi kho dựa trên productId
        Inventory existingInventory = repository.findByProductId(productId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy sản phẩm mã " + productId + " trong kho!"));

        // Cập nhật số lượng mới
        existingInventory.setStock(inventoryDetails.getStock());
        
        return repository.save(existingInventory);
    }

    public void delete(Long productId) {
        // Tìm bản ghi kho dựa trên productId rồi mới xóa
        Inventory existingInventory = repository.findByProductId(productId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy sản phẩm mã " + productId + " trong kho!"));
                
        repository.delete(existingInventory);
    }
}