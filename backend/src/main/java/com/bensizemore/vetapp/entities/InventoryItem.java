package com.bensizemore.vetapp.entities;

import jakarta.persistence.*;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Entity
@Table(name = "inventory_item")
@Getter
@Setter
public class InventoryItem {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "item_id")
    private Long itemId;

    @NotBlank(message = "Item name is required")
    @Column(name = "name", nullable =  false)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(name = "type", nullable = false)
    private InventoryItemType type;

    @Min(value=0, message = "Quantity cannot be less than 0")
    @Column(name = "quantity", nullable = false)
    private Integer quantity;

    @Min(value=0, message = "Price cannot be less than 0")
    @Column(name = "price", nullable = false)
    private BigDecimal price;

    @NotBlank(message = "Unit is required")
    @Column(name = "unit", nullable = false)
    private String unit;
}
