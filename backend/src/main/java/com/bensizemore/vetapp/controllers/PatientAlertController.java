package com.bensizemore.vetapp.controllers;

import com.bensizemore.vetapp.dao.PatientAlertRepository;
import com.bensizemore.vetapp.dao.PatientRepository;
import com.bensizemore.vetapp.dao.UserRepository;
import com.bensizemore.vetapp.dto.PatientAlertRequest;
import com.bensizemore.vetapp.entities.Patient;
import com.bensizemore.vetapp.entities.PatientAlert;
import com.bensizemore.vetapp.entities.User;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;



@RestController
@RequestMapping("/api/patients")
public class PatientAlertController {

    private final PatientAlertRepository patientAlertRepository;
    private final PatientRepository patientRepository;
    private final UserRepository userRepository;

    PatientAlertController(PatientAlertRepository patientAlertRepository, PatientRepository patientRepository, UserRepository userRepository){
        this.patientAlertRepository = patientAlertRepository;
        this.patientRepository = patientRepository;
        this.userRepository = userRepository;
    }

    private User getCurrentUser(){
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        return userRepository.findByUsername(auth.getName())
            .orElseThrow(() -> new RuntimeException("User not found"));
    }

    @PostMapping("/{patientId}/alerts")
    @PreAuthorize("hasAnyRole('TECHNICIAN', 'VETERINARIAN', 'ADMIN')")
    public ResponseEntity<PatientAlert> addPatientAlert(@PathVariable Long patientId, @Valid @RequestBody PatientAlertRequest request) {
       Patient patient = patientRepository.findById(patientId)
        .orElseThrow(()-> new RuntimeException("Patient not found by id: " + patientId));

        PatientAlert alert = new PatientAlert();

        alert.setPatient(patient);
        alert.setType(request.getType());
        alert.setMessage(request.getMessage());
        alert.setCreatedBy(getCurrentUser());

        
        return ResponseEntity.ok(patientAlertRepository.save(alert));
    }

    @PutMapping("/alerts/{alertId}")
    @PreAuthorize("hasAnyRole('TECHNICIAN', 'VETERINARIAN', 'ADMIN')")
    public ResponseEntity<PatientAlert> updatePatientAlert(@PathVariable Long alertId, @Valid @RequestBody PatientAlertRequest request){
        PatientAlert alert = patientAlertRepository.findById(alertId)
            .orElseThrow(()-> new RuntimeException("Alert not found."));

            alert.setType(request.getType());
            alert.setMessage(request.getMessage());
            if(request.getActive() != null){
                alert.setActive(request.getActive());
            }
            alert.setModifiedBy(getCurrentUser());

            return ResponseEntity.ok(patientAlertRepository.save(alert));
    }

    @DeleteMapping("/alerts/{alertId}")
    @PreAuthorize("hasAnyRole('TECHNICIAN', 'VETERINARIAN', 'ADMIN')")
    public ResponseEntity<Void> deletePatientAlert(@PathVariable Long alertId) {
        patientAlertRepository.deleteById(alertId);
        return ResponseEntity.noContent().build();
    }
    
    
}