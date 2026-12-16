package com.bensizemore.vetapp.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;


@Getter
@Setter
public class AppointmentRequest {
   
    @NotNull(message = "Patient is required")
    private Long patientId;

    @NotNull(message = "Veterinarian is required")
    private Long veterinarianId;

    @NotNull(message = "Appointment time is required")
    private LocalDateTime appointmentTime;

    @NotBlank(message = "Visit type is required")
    private String visitType;


    private String status;
    
}
