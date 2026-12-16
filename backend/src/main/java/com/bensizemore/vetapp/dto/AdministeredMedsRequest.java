package com.bensizemore.vetapp.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Min;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class AdministeredMedsRequest {
    
    @NotNull(message="Inventory item is required")
    private Long inventoryItemId;

    @NotBlank(message="Dosage is required")
    private String dosage;

    @Min(value = 1, message = "Quantity must be at least 1")
    private Integer quantity = 1;

}
