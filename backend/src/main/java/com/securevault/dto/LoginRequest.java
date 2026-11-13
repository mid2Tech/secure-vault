package com.securevault.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public class LoginRequest {

    @NotBlank(message = "Email không được để trống")
    @Email(message = "Định dạng email không hợp lệ")
    private String email;

    @NotBlank(message = "Auth Hash không được để trống")
    private String authHash; // Auth Hash sinh ra từ Master Password trên thiết bị

    public LoginRequest() {
    }

    public LoginRequest(String email, String authHash) {
        this.email = email;
        this.authHash = authHash;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getAuthHash() {
        return authHash;
    }

    public void setAuthHash(String authHash) {
        this.authHash = authHash;
    }
}

