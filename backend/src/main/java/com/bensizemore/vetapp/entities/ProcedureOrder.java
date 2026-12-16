package com.bensizemore.vetapp.entities;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;


@Entity
@Table(name = "procedure_order")
@DiscriminatorValue("PROCEDURE_ORDER")
@Getter
@Setter
public class ProcedureOrder extends ChartEntry{
    
    @ManyToOne
    @JoinColumn(name="procedure_id", nullable=false)
    private Procedure procedure;

    @Column(name = "quantity", nullable = false)
    private Integer quantity=1;

    @Column(name = "unit_price", nullable = false)
    private BigDecimal unitPrice;

    @Column(name = "notes")
    private String notes;

    @Override
    public String getSummary(){
        return quantity + "x " + procedure.getName() + " @ $" + unitPrice;
    }

}
