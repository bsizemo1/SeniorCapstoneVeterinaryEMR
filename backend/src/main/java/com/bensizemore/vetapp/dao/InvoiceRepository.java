package com.bensizemore.vetapp.dao;

import org.springframework.data.jpa.repository.JpaRepository;
import com.bensizemore.vetapp.entities.Invoice;

import java.util.Optional;

public interface InvoiceRepository extends JpaRepository<Invoice, Long>  {
    Optional<Invoice> findByVisit_VisitId(Long visitId);
}
