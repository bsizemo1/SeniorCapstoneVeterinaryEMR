package com.bensizemore.vetapp.dao;

import com.bensizemore.vetapp.entities.Procedure;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProcedureRepository extends JpaRepository<Procedure, Long> {
    
}
