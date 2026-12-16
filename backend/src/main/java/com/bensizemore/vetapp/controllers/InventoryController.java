package com.bensizemore.vetapp.controllers;

import com.bensizemore.vetapp.dao.InventoryItemRepository;
import com.bensizemore.vetapp.entities.InventoryItem;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;




@RestController
@RequestMapping("/api/inventory")
public class InventoryController {

    private final InventoryItemRepository inventoryItemRepository;

    InventoryController(InventoryItemRepository inventoryItemRepository){
        this.inventoryItemRepository = inventoryItemRepository;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('VETERINARIAN', 'TECHNICIAN', 'ADMIN')")
    public List<InventoryItem> getAllItems() {
        return inventoryItemRepository.findAll();
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('VETERINARIAN', 'TECHNICIAN', 'ADMIN')")
    public ResponseEntity<InventoryItem> addItem(@Valid @RequestBody InventoryItem item) {
        return ResponseEntity.ok(inventoryItemRepository.save(item));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('VETERINARIAN', 'TECHNICIAN', 'ADMIN')")
    public ResponseEntity<InventoryItem> updateItem(@PathVariable Long id, @Valid @RequestBody InventoryItem item) {
        InventoryItem existingItem = inventoryItemRepository.findById(id)
            .orElseThrow(()-> new RuntimeException("Item not found by id: " + id));

        existingItem.setName(item.getName());
        existingItem.setType(item.getType());
        existingItem.setQuantity(item.getQuantity());
        existingItem.setPrice(item.getPrice());
        existingItem.setUnit(item.getUnit());
        return ResponseEntity.ok(inventoryItemRepository.save(existingItem));

    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('VETERINARIAN', 'TECHNICIAN', 'ADMIN')")
    public ResponseEntity<Void> deleteItem(@PathVariable Long id){
        inventoryItemRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
    
    
    
}
