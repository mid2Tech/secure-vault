package com.securevault.dto;

public class PreLoginResponse {
    private String salt;
    private Integer iterations;

    public PreLoginResponse() {
    }

    public PreLoginResponse(String salt, Integer iterations) {
        this.salt = salt;
        this.iterations = iterations;
    }

    public String getSalt() {
        return salt;
    }

    public void setSalt(String salt) {
        this.salt = salt;
    }

    public Integer getIterations() {
        return iterations;
    }

    public void setIterations(Integer iterations) {
        this.iterations = iterations;
    }
}

