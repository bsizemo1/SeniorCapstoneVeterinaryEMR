package com.bensizemore.vetapp.dao;

import org.springframework.data.jpa.repository.JpaRepository;
import com.bensizemore.vetapp.entities.Patient;

import java.util.List;

public interface PatientRepository extends JpaRepository<Patient, Long> {
    // Custom query to find patients that are checked in
    List<Patient> findByIsCheckedInTrue();
}
