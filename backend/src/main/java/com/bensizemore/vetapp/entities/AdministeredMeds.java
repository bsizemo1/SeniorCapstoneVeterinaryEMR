package com.bensizemore.vetapp.entities;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Entity
@Table(name = "administered_meds")
@DiscriminatorValue("ADMINISTERED_MEDS")
@Getter
@Setter
public class AdministeredMeds extends ChartEntry {
    
    @ManyToOne
    @JoinColumn(name="inventory_item_id", nullable = false)
    private InventoryItem inventoryItem;

    @Column(name = "dosage")
    private String dosage;

    @Column(name = "quantity", nullable = false)
    private Integer quantity = 1;

    @Column(name = "unit_price", nullable = false)
    private BigDecimal unitPrice;
    @Override
    public String getSummary(){
        return dosage + " of " + inventoryItem.getName() + " has been administered.";
    }

}
