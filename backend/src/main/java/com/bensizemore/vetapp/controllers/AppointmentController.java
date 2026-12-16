package com.bensizemore.vetapp.controllers;

import com.bensizemore.vetapp.dao.AppointmentRepository;
import com.bensizemore.vetapp.dao.PatientRepository;
import com.bensizemore.vetapp.dao.UserRepository;
import com.bensizemore.vetapp.dto.AppointmentRequest;
import com.bensizemore.vetapp.entities.Appointment;
import com.bensizemore.vetapp.entities.AppointmentStatus;
import com.bensizemore.vetapp.entities.Patient;
import com.bensizemore.vetapp.entities.User;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;


@RestController
@RequestMapping("/api/appointments")
public class AppointmentController {
    
    private final AppointmentRepository appointmentRepository;
    private final PatientRepository patientRepository;
    private final UserRepository userRepository;

    AppointmentController(AppointmentRepository appointmentRepository, PatientRepository patientRepository, UserRepository userRepository){
        this.appointmentRepository = appointmentRepository;
        this.patientRepository = patientRepository;
        this.userRepository = userRepository;
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('RECEPTIONIST', 'VETERINARIAN', 'ADMIN', 'OFFICE_MANAGER')")
    public ResponseEntity<Appointment> createAppointment(@Valid @RequestBody AppointmentRequest request){
        Patient patient = patientRepository.findById(request.getPatientId())
            .orElseThrow(()-> new RuntimeException("Patient not found"));
        User vet = userRepository.findById(request.getVeterinarianId())
            .orElseThrow(()-> new RuntimeException("Veterinarian not found"));

        Appointment appt = new Appointment();
        appt.setPatient(patient);
        appt.setVeterinarian(vet);
        appt.setAppointmentTime(request.getAppointmentTime());
        appt.setVisitType(request.getVisitType());

        if(request.getStatus() != null){
            appt.setStatus(AppointmentStatus.valueOf(request.getStatus()));
        }

        return ResponseEntity.ok(appointmentRepository.save(appt));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('RECEPTIONIST', 'VETERINARIAN', 'ADMIN', 'OFFICE_MANAGER', 'TECHNICIAN')")
    public List <Appointment> getAppointments(@RequestParam(required = false) Long veterinarianId, @RequestParam(required = false) LocalDate date){

        if(veterinarianId != null && date != null){
            return appointmentRepository.findByVeterinarian_UserIdAndAppointmentTimeBetween(veterinarianId, date.atStartOfDay(), date.plusDays(1).atStartOfDay());
        }else if(veterinarianId != null){
            return appointmentRepository.findByVeterinarian_UserId(veterinarianId);
        }else if(date != null){
            return appointmentRepository.findByAppointmentTimeBetween(date.atStartOfDay(), date.plusDays(1).atStartOfDay());
        }

        return appointmentRepository.findAll();

    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('RECEPTIONIST', 'VETERINARIAN', 'ADMIN', 'OFFICE_MANAGER', 'TECHNICIAN')")
    public ResponseEntity<Appointment> getAppointment(@PathVariable Long id){
        return appointmentRepository.findById(id)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('RECEPTIONIST', 'VETERINARIAN', 'ADMIN', 'OFFICE_MANAGER', 'TECHNICIAN')")
    public ResponseEntity<Appointment> updateAppointment(@PathVariable Long id, @Valid @RequestBody AppointmentRequest request){
        Appointment appt = appointmentRepository.findById(id)
            .orElseThrow(()-> new RuntimeException("Appointment not found"));
        Patient patient = patientRepository.findById(request.getPatientId())
            .orElseThrow(()-> new RuntimeException("Patient not found"));
        User vet = userRepository.findById(request.getVeterinarianId())
            .orElseThrow(()-> new RuntimeException("Veterinarian not found"));

        appt.setPatient(patient);
        appt.setVeterinarian(vet);
        appt.setAppointmentTime(request.getAppointmentTime());
        appt.setVisitType(request.getVisitType());

        if(request.getStatus() != null){
            appt.setStatus(AppointmentStatus.valueOf(request.getStatus()));
        }

        return ResponseEntity.ok(appointmentRepository.save(appt));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('RECEPTIONIST', 'VETERINARIAN', 'ADMIN', 'OFFICE_MANAGER', 'TECHNICIAN')")
    public ResponseEntity<Void> deleteAppointment(@PathVariable Long id){
        appointmentRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

}
