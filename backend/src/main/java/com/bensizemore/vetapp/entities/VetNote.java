package com.bensizemore.vetapp.entities;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "vet_note")
@DiscriminatorValue("VET_NOTE")
@Getter
@Setter
public class VetNote extends ChartEntry{
    
    @Column(name = "assessment", columnDefinition = "TEXT")
    private String assessment;

    @Column(name = "diagnosis")
    private String diagnosis;

    @Column(name = "treatment_plan", columnDefinition = "TEXT")
    private String treatmentPlan;

    @Override
    public String getSummary(){
        return "Veterinarian assessment: " + diagnosis;
    }

}
