package com.bensizemore.vetapp.dto;

import jakarta.validation.constraints.NotBlank;

public class VetNoteRequest {
    private String assessment;

    @NotBlank(message = "Diagnosis is required")
    private String diagnosis;

    private String treatmentPlan;

    public String getAssessment(){
        return assessment;
    }
    public void setAssessment(String assessment){
        this.assessment = assessment;
    }

    public String getDiagnosis(){
        return diagnosis;
    }
    public void setDiagnosis(String diagnosis){
        this.diagnosis = diagnosis;
    }

    public String getTreatmentPlan(){
        return treatmentPlan;
    }
    public void setTreatmentPlan(String treatmentPlan){
        this.treatmentPlan = treatmentPlan;
    }
}
