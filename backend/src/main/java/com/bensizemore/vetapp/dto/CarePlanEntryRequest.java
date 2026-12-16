package com.bensizemore.vetapp.dto;

import jakarta.validation.constraints.NotBlank;

public class CarePlanEntryRequest {
    @NotBlank(message = "Instructions are required")
    private String instructions;

    public String getInstructions(){
        return instructions;
    }
    public void setInstructions(String instructions){
        this.instructions = instructions;
    }
}
