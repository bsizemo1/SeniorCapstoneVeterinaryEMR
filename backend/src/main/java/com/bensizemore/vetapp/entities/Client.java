package com.bensizemore.vetapp.entities;
import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.*;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "client")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Client {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "client_id")
    private Long clientId;

    @NotBlank(message = "First name is required")
    @Column(name = "first_name", nullable = false)
    private String firstName;

    @NotBlank(message = "Last name is required")
    @Column(name = "last_name", nullable = false)
    private String lastName;

    @NotBlank(message = "Address is required")
    @Column(name = "address", nullable = false)
    private String Address;

    @NotBlank(message = "Phone number is required")
    @Pattern(
        regexp = "^\\(?\\d{3}\\)?[\\s.-]?\\d{3}[\\s.-]?\\d{4}$",
        message = "Phone number must be a valid 10-digit US phone number"
    )
    @Column(name = "phone_number", nullable = false)
    private String phoneNumber;

    @NotBlank(message = "Email is required")
    @Email(message = "Email must be a valid email address")
    @Column(name = "email", nullable = false)
    private String email;

    @Column(name = "client_alerts", nullable = true)
    private String clientAlerts;

    @JsonManagedReference
    @OneToMany(mappedBy ="client", cascade = CascadeType.ALL)
    private List<Patient> patients = new ArrayList<>();

    public Long getId() {
        return clientId;
    }
}