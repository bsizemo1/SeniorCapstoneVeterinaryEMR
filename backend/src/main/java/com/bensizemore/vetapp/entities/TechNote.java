package com.bensizemore.vetapp.entities;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;


@Entity
@Table(name = "tech_note")
@DiscriminatorValue("TECH_NOTE")
@Getter
@Setter
public class TechNote extends ChartEntry {

@Column(name = "obs", columnDefinition = "TEXT")    
private String obs;

@Column(name = "temp")
private Double temp;

@Column(name = "weight_lbs")
private Double weightLbs;

@Column(name = "heart_rate")
private Integer heartRate;

public String getSummary(){
    return "Technician observations: " + obs;
}    

}
