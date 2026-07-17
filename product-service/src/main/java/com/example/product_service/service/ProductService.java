package com.example.product_service.service;

import com.example.product_service.entity.Product;
import com.example.product_service.repository.ProductRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ProductService {

    private final ProductRepository repository;

    public ProductService(ProductRepository repository) {
        this.repository = repository;
    }

    public List<Product> getAll() {
        return repository.findAll();
    }

    public Product getById(Long id) {
        return repository.findById(id).orElse(null);
    }

    public Product save(Product product) {
        return repository.save(product);
    }

    public Product update(Long id, Product product) {

        Product old = repository.findById(id).orElse(null);

        if (old == null)
            return null;

        // Cập nhật tất cả các trường mới
        old.setName(product.getName());
        old.setPricePerDay(product.getPricePerDay()); // Đã đổi tên hàm
        old.setImage(product.getImage());             // Thêm trường mới
        old.setLicensePlate(product.getLicensePlate());// Thêm trường mới
        old.setStatus(product.getStatus());           // Thêm trường mới

        return repository.save(old);
    }

    public void delete(Long id) {
        repository.deleteById(id);
    }
}