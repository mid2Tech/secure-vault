package com.securevault.dto;

import jakarta.validation.constraints.NotBlank;
import java.time.LocalDateTime;

public class VaultItemRequest {

    private String type = "LOGIN";

    @NotBlank(message = "Dữ liệu mã hóa không được để trống")
    private String encryptedPayload; // Chuỗi JSON mã hóa AES-256-GCM từ iPhone

    @NotBlank(message = "IV không được để trống")
    private String iv; // Initialization Vector (base64)

    @NotBlank(message = "Auth Tag không được để trống")
    private String authTag; // GCM Authentication Tag (base64)

    private String domain; // Ví dụ: "facebook.com", "techcombank.com.vn"

    private String categoryId;

    private LocalDateTime lastRotatedAt;

    private Integer rotationPeriodDays = 180; // Mặc định 6 tháng

    private Boolean isFavorite = false;

    private Long version = 1L;

    public VaultItemRequest() {
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public String getEncryptedPayload() {
        return encryptedPayload;
    }

    public void setEncryptedPayload(String encryptedPayload) {
        this.encryptedPayload = encryptedPayload;
    }

    public String getIv() {
        return iv;
    }

    public void setIv(String iv) {
        this.iv = iv;
    }

    public String getAuthTag() {
        return authTag;
    }

    public void setAuthTag(String authTag) {
        this.authTag = authTag;
    }

    public String getDomain() {
        return domain;
    }

    public void setDomain(String domain) {
        this.domain = domain;
    }

    public String getCategoryId() {
        return categoryId;
    }

    public void setCategoryId(String categoryId) {
        this.categoryId = categoryId;
    }

    public LocalDateTime getLastRotatedAt() {
        return lastRotatedAt;
    }

    public void setLastRotatedAt(LocalDateTime lastRotatedAt) {
        this.lastRotatedAt = lastRotatedAt;
    }

    public Integer getRotationPeriodDays() {
        return rotationPeriodDays;
    }

    public void setRotationPeriodDays(Integer rotationPeriodDays) {
        this.rotationPeriodDays = rotationPeriodDays;
    }

    public Boolean getIsFavorite() {
        return isFavorite;
    }

    public void setIsFavorite(Boolean isFavorite) {
        this.isFavorite = isFavorite;
    }

    public Long getVersion() {
        return version;
    }

    public void setVersion(Long version) {
        this.version = version;
    }
}

