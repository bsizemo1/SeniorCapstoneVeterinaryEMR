package com.bensizemore.vetapp.dao;

import org.springframework.data.jpa.repository.JpaRepository;
import com.bensizemore.vetapp.entities.Appointment;

import java.time.LocalDateTime;
import java.util.List;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {
    
        List<Appointment> findByVeterinarian_UserId(Long veterinarianId);

        List<Appointment> findByAppointmentTimeBetween(LocalDateTime start, LocalDateTime end);

        List<Appointment> findByVeterinarian_UserIdAndAppointmentTimeBetween(Long veterinarianId, LocalDateTime start, LocalDateTime end);
}
