package com.bensizemore.vetapp.dao;

import com.bensizemore.vetapp.entities.Patient;
import com.bensizemore.vetapp.entities.Visit;
import com.bensizemore.vetapp.entities.VisitStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface VisitRepository extends JpaRepository<Visit, Long>{
    Optional<Visit> findFirstByPatientAndStatusNotOrderByCheckinTimeDesc(Patient patient, VisitStatus status);
}
