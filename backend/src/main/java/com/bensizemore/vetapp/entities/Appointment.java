package com.bensizemore.vetapp.entities;

import com.fasterxml.jackson.annotation.JsonBackReference;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "appointment")
@Getter
@Setter
public class Appointment {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "appointment_id")
    private Long appointmentId;

    @JsonBackReference
    @ManyToOne
    @JoinColumn(name = "patient_id", nullable = false)
    private Patient patient;

    @ManyToOne
    @JoinColumn(name = "veterinarian_id", nullable = false)
    private User veterinarian;

    @Column(name="appointment_time", nullable = false)
    private LocalDateTime appointmentTime;

    @Column(name = "visit_type", nullable = false)
    private String visitType;

    @Enumerated(EnumType.STRING)
    @Column(name="status", nullable = false)
    private AppointmentStatus status = AppointmentStatus.SCHEDULED;
}
