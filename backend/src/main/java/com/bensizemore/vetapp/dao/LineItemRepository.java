package com.bensizemore.vetapp.dao;

import com.bensizemore.vetapp.entities.LineItem;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LineItemRepository extends JpaRepository<LineItem, Long> {
    
}
