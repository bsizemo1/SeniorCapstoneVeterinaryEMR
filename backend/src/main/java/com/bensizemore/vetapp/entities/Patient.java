package com.bensizemore.vetapp.entities;
import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Min;
import lombok.*;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "Patient")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Patient {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "patient_id")
    private Long patientId;

    @NotBlank(message = "Name is required")
    @Column(name = "name", nullable = false)
    private String name;

    @NotBlank(message = "Species is required")
    @Column(name = "species", nullable = false)
    private String species;

    @NotBlank(message = "Breed is required")
    @Column(name = "breed", nullable = false)
    private String breed;

    @NotBlank(message = "Sex is required")
    @Column(name = "sex", nullable = false)
    private String sex;

    @Column(name = "age", nullable = false)
    @Min(value = 0, message = "Age cannot be negative")
    private int age;

    @Column(name = "is_checked_in")
    private Boolean isCheckedIn = false;

    @Column(name = "checkin_time")
    private LocalDateTime checkinTime;

    

    @JsonBackReference
    @ManyToOne
    @JoinColumn(name = "client_id")
    private Client client;

    @JsonManagedReference
    @OneToMany(mappedBy = "patient", cascade = CascadeType.ALL)
    private List<Visit> visits = new ArrayList<>();

    @JsonManagedReference
    @OneToMany(mappedBy = "patient", cascade = CascadeType.ALL)
    private List<Appointment> appointments = new ArrayList<>();

    @JsonManagedReference
    @OneToMany(mappedBy = "patient", cascade = CascadeType.ALL)
    private List<PatientAlert> alerts = new ArrayList<>();

    public void setCheckedIn(boolean checkedIn) {
        this.isCheckedIn = checkedIn;
    }
    public Boolean getCheckedIn() {
        return isCheckedIn;
    }


}