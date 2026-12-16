package com.bensizemore.vetapp.dao;

import com.bensizemore.vetapp.entities.ChartEntry;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ChartEntryRepository extends JpaRepository<ChartEntry, Long> {  
} 
