package com.bensizemore.vetapp.controllers;

import com.bensizemore.vetapp.dto.CheckinRequest;
import com.bensizemore.vetapp.entities.Patient;
import com.bensizemore.vetapp.entities.Client;
import com.bensizemore.vetapp.entities.Visit;
import com.bensizemore.vetapp.entities.VisitStatus;
import com.bensizemore.vetapp.dao.PatientRepository;
import com.bensizemore.vetapp.dao.ClientRepository;
import com.bensizemore.vetapp.dao.VisitRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

import java.time.LocalDateTime;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;


@RestController
@RequestMapping("/api/patients")
public class PatientController {

    @Autowired
    private PatientRepository patientRepository;
    
    @Autowired
    private ClientRepository clientRepository;

    @Autowired
    private VisitRepository visitRepository;



    @GetMapping
    @PreAuthorize("hasAnyRole('RECEPTIONIST', 'VETERINARIAN', 'ADMIN', 'OFFICE_MANAGER', 'TECHNICIAN')")
    public List<Patient> getAllPatients() {
        return patientRepository.findAll();
    }

    @GetMapping("/count")
    @PreAuthorize("hasAnyRole('RECEPTIONIST', 'VETERINARIAN', 'ADMIN', 'OFFICE_MANAGER', 'TECHNICIAN')")
    public Long countPatients() {
        return patientRepository.count();
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('RECEPTIONIST', 'VETERINARIAN', 'ADMIN', 'OFFICE_MANAGER', 'TECHNICIAN')")
    public ResponseEntity<Patient> getPatientById(@PathVariable Long id) {
        return patientRepository.findById(id).map(ResponseEntity::ok).orElseThrow(()-> new RuntimeException("Patient not found by id: " + id));
    }
    

    @GetMapping("/checked-in")
    @PreAuthorize("hasAnyRole('RECEPTIONIST', 'VETERINARIAN', 'ADMIN', 'OFFICE_MANAGER', 'TECHNICIAN')")    
    public List<Patient> getCheckedInPatients() {
        return patientRepository.findByIsCheckedInTrue();
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('RECEPTIONIST', 'ADMIN', 'TECHNICIAN', 'VETERINARIAN')")
    public ResponseEntity<?> addPatient(@Valid @RequestBody  Patient patient, @RequestParam Long clientId) {
        // Find the actual client from the database
        Client client = clientRepository.findById(clientId)
                .orElse(null);
        
        if (client == null) {
            return ResponseEntity.badRequest().body("Client not found with ID: " + clientId);
        }

        // Set the found client to the patient
        patient.setClient(client);
        
        try {
            Patient savedPatient = patientRepository.save(patient);
            return ResponseEntity.ok(savedPatient);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error saving patient: " + e.getMessage());
        }
    }
    @PostMapping("/{id}/checkin")
    @PreAuthorize("hasAnyRole('RECEPTIONIST', 'ADMIN', 'TECHNICIAN')")        
    public ResponseEntity<?> checkin(@PathVariable Long id, @Valid @RequestBody CheckinRequest request) {
        try {
            Patient patient = patientRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Patient not found with id: " + id));

        Visit visit = new Visit();
        visit.setPatient(patient);
        visit.setReasonForVisit(request.getReason());
        visit.setStatus(VisitStatus.ARRIVED);
        visit.setCheckinTime(LocalDateTime.now());
        visitRepository.save(visit);

        patient.setCheckedIn(true);
        patient.setCheckinTime(visit.getCheckinTime());

        return ResponseEntity.ok(patientRepository.save(patient));
    } catch (RuntimeException e) {
        return ResponseEntity.badRequest().body(e.getMessage());
    }
}
@PostMapping("/{id}/checkout")
@PreAuthorize("hasAnyRole('RECEPTIONIST', 'ADMIN', 'TECHNICIAN')")
public ResponseEntity<?> checkout(@PathVariable Long id) {
    try {
        Patient patient = patientRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Patient not found with id: " + id));

        Visit visit = visitRepository.findFirstByPatientAndStatusNotOrderByCheckinTimeDesc(patient, VisitStatus.CHECKED_OUT)
            .orElseThrow(() -> new RuntimeException("No active visit found for patient with id: " + id));

        visit.setStatus(VisitStatus.CHECKED_OUT);
        visit.setCheckoutTime(LocalDateTime.now());
        visitRepository.save(visit);

        patient.setCheckedIn(false);
        patient.setCheckinTime(null);  // Clear the check-in time

        return ResponseEntity.ok(patientRepository.save(patient));
    } catch (RuntimeException e) {
        return ResponseEntity.badRequest().body(e.getMessage());
    }
}

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('RECEPTIONIST', 'ADMIN', 'TECHNICIAN', 'VETERINARIAN')")
    public Patient updatePatient(@PathVariable Long id, @Valid @RequestBody Patient patient){
        Patient existingPatient = patientRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Patient not found with id: " + id));

            existingPatient.setName(patient.getName());
            existingPatient.setSpecies(patient.getSpecies());
            existingPatient.setBreed(patient.getBreed());
            existingPatient.setSex(patient.getSex());
            existingPatient.setAge(patient.getAge());
            
            return patientRepository.save(existingPatient);
    }
}