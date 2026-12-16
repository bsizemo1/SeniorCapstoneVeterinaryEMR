package com.bensizemore.vetapp.entities;


import jakarta.persistence.*;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;


@Entity
@Table(name = "procedures")
@Getter
@Setter
public class Procedure {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "procedure_id")
    private Long procedureId;

    @NotBlank(message = "Procedure name is required")
    @Column(name = "procedure_name", nullable = false)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(name = "procedure_type", nullable=false)
    private ProcedureType type;

    @Column(name = "procedure_desc")
    private String description;

    @NotNull(message = "Price is required")
    @DecimalMin(value = "0.00", message = "Price cannot be negative")
    @Column(name = "price", nullable=false)
    private BigDecimal price;

    @Column(name = "active", nullable = false)
    private Boolean active = true;
    
}
