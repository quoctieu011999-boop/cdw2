package com.example.inventory_service.controller;

import com.example.inventory_service.entity.Inventory;
import com.example.inventory_service.service.InventoryService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/inventory")
public class InventoryController {

    private final InventoryService service;

    public InventoryController(InventoryService service) {
        this.service = service;
    }

    @GetMapping
    public List<Inventory> getAll() {
        return service.getAll();
    }

    @GetMapping("/{productId}")
    public Inventory get(@PathVariable Long productId) {
        return service.getByProductId(productId);
    }

    @PostMapping
    public Inventory create(@RequestBody Inventory inventory) {
        return service.save(inventory);
    }

    @PutMapping("/{productId}")
    public Inventory update(@PathVariable Long productId,
                            @RequestBody Inventory inventory) {

        return service.update(productId, inventory);

    }

    @DeleteMapping("/{productId}")
    public String delete(@PathVariable Long productId) {

        service.delete(productId);

        return "Deleted";

    }

}