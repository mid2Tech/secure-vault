package com.securevault.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class RegisterRequest {

    @NotBlank(message = "Tên tài khoản hoặc Email không được để trống")
    private String email;

    @NotBlank(message = "Auth Hash không được để trống")
    private String authHash; // HMAC-SHA256 hoặc Argon2 derived Auth Hash từ client

    @NotBlank(message = "Salt không được để trống")
    @Size(min = 16, max = 64, message = "Salt phải có độ dài từ 16 đến 64 ký tự")
    private String salt; // Salt ngẫu nhiên được sinh ra từ thiết bị iPhone

    private Integer iterations = 600000; // Số vòng lặp KDF tiêu chuẩn

    public RegisterRequest() {
    }

    public RegisterRequest(String email, String authHash, String salt, Integer iterations) {
        this.email = email;
        this.authHash = authHash;
        this.salt = salt;
        this.iterations = iterations;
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

