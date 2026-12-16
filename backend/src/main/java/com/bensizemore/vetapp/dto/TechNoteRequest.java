package com.bensizemore.vetapp.dto;

public class TechNoteRequest {
    private String obs;
    private Double temp;
    private Double weightLbs;
    private Integer heartRate;

    public String getObs(){
        return obs;
    }
    public void setObs(String obs){
        this.obs = obs;
    }

    public Double getTemp(){
        return temp;
    }
    public void setTemp(Double temp){
        this.temp = temp;
    }

    public Double getWeightLbs(){
        return weightLbs;
    }
    public void setWeightLbs(Double weightLbs){
        this.weightLbs = weightLbs;
    }

    public Integer getHeartRate(){
        return heartRate;
    }
    public void setHeartRate(Integer heartRate){
        this.heartRate = heartRate;
    }
}
