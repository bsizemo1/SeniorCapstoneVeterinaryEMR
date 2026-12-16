package com.bensizemore.vetapp.dao;

import org.springframework.data.jpa.repository.JpaRepository;
import com.bensizemore.vetapp.entities.InventoryItem;

public interface InventoryItemRepository extends JpaRepository<InventoryItem, Long> {
    
}
