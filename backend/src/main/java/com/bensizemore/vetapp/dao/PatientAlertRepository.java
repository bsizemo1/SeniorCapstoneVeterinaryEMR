package com.bensizemore.vetapp.dao;

import org.springframework.data.jpa.repository.JpaRepository;
import com.bensizemore.vetapp.entities.Patient;
import com.bensizemore.vetapp.entities.PatientAlert;

import java.util.List;

public interface PatientAlertRepository extends JpaRepository <PatientAlert, Long> {
    List<PatientAlert> findByPatientAndActiveTrue(Patient patient);
}
