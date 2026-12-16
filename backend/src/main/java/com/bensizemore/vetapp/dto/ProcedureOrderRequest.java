package com.bensizemore.vetapp.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;


@Getter
@Setter
public class ProcedureOrderRequest {
    
    @NotNull(message = "Procedure is required")
    private Long procedureId;

    @Min(value = 1, message = "Quantity must be at least 1")
    private Integer quantity = 1;

    private String notes;
}
