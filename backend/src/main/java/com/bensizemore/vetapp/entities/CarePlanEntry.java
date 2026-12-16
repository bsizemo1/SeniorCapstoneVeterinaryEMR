package com.bensizemore.vetapp.entities;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;


@Entity
@Table(name = "care_plan_entry")
@DiscriminatorValue("CARE_PLAN_ENTRY")
@Getter
@Setter
public class CarePlanEntry extends ChartEntry {
    
    @NotBlank(message = "Instructions are required")
    @Column(name = "instructions", columnDefinition = "TEXT", nullable = false)
    private String instructions;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private CarePlanStatus status = CarePlanStatus.PENDING;

    @Override
    public String getSummary(){
        return "Care plan: " + instructions + " (" + status + ")";
    }
}
