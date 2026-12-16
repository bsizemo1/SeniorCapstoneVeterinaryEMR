package com.bensizemore.vetapp.dto;

import com.bensizemore.vetapp.entities.PatientAlertType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class PatientAlertRequest {
    @NotNull(message = "Alert type is required")
    private PatientAlertType type;

    @NotBlank(message = "Alert is required")
    private String message;

    private Boolean active;

    public PatientAlertType getType() {
        return type;
    }
    public void setType(PatientAlertType type) {
        this.type = type;
    }

    public String getMessage() {
        return message;
    }
    public void setMessage(String message) {
        this.message = message;
    }

    public Boolean getActive() {
        return active;
    }
    public void setActive(Boolean active) {
        this.active = active;
    }

}
