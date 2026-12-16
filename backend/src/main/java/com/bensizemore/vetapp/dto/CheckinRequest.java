package com.bensizemore.vetapp.dto;

import jakarta.validation.constraints.NotBlank;

public class CheckinRequest {
    @NotBlank(message = "Reason for visit is required")
    private String reason;

    public String getReason() {
        return reason;
    }
    public void setReason(String reason) {
        this.reason = reason;
    }
}
