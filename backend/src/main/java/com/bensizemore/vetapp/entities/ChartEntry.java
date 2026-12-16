package com.bensizemore.vetapp.entities;


import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;


@Entity
@Table(name="chart_entry")
@Inheritance(strategy=InheritanceType.JOINED)
@DiscriminatorColumn(name="entry_type")
@Getter
@Setter
@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property= "entryType")
@JsonSubTypes({
    @JsonSubTypes.Type(value = TechNote.class, name = "TECH_NOTE"),
    @JsonSubTypes.Type(value = VetNote.class, name = "VET_NOTE"),
    @JsonSubTypes.Type(value = CarePlanEntry.class, name = "CARE_PLAN_ENTRY"),
    @JsonSubTypes.Type(value = AdministeredMeds.class, name = "ADMINISTERED_MEDS"),
    @JsonSubTypes.Type(value = ProcedureOrder.class, name = "PROCEDURE_ORDER")
})
public abstract class ChartEntry {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "entry_id")
    private Long entryId;

    @Column(name = "timestamp", nullable = false, updatable = false)
    private LocalDateTime timestamp;

    @ManyToOne
    @JoinColumn(name = "created_by_user", nullable = false)
    private User createdBy;

    @JsonBackReference
    @ManyToOne
    @JoinColumn(name = "visit_id", nullable = false)
    private Visit visit;

    @PrePersist
    protected void onCreate() {
        this.timestamp = LocalDateTime.now();
    }

    public abstract String getSummary();

}
