package com.securevault.dto;

public class AuthResponse {
    private String token;
    private String userId;
    private String email;
    private String salt;
    private Integer iterations;

    public AuthResponse() {
    }

    public AuthResponse(String token, String userId, String email, String salt, Integer iterations) {
        this.token = token;
        this.userId = userId;
        this.email = email;
        this.salt = salt;
        this.iterations = iterations;
    }

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }

    public String getUserId() {
        return userId;
    }

    public void setUserId(String userId) {
        this.userId = userId;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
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

