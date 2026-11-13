package com.securevault.dto;

import com.securevault.entity.VaultItem;
import java.time.Duration;
import java.time.LocalDateTime;

public class VaultItemResponse {

    private String id;
    private String userId;
    private String categoryId;
    private String type;
    private String encryptedPayload;
    private String iv;
    private String authTag;
    private String domain;
    private LocalDateTime lastRotatedAt;
    private Integer rotationPeriodDays;
    private Boolean isFavorite;
    private Long version;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    // Các trường tính toán hỗ trợ cảnh báo 6 tháng trên iPhone
    private Long ageInDays;
    private Long daysUntilRotation;
    private Boolean needsRotation;

    public VaultItemResponse() {
    }

    public static VaultItemResponse fromEntity(VaultItem item) {
        VaultItemResponse res = new VaultItemResponse();
        res.setId(item.getId());
        res.setUserId(item.getUserId());
        res.setCategoryId(item.getCategoryId());
        res.setType(item.getType());
        res.setEncryptedPayload(item.getEncryptedPayload());
        res.setIv(item.getIv());
        res.setAuthTag(item.getAuthTag());
        res.setDomain(item.getDomain());
        res.setLastRotatedAt(item.getLastRotatedAt());
        res.setRotationPeriodDays(item.getRotationPeriodDays());
        res.setIsFavorite(item.getIsFavorite());
        res.setVersion(item.getVersion());
        res.setCreatedAt(item.getCreatedAt());
        res.setUpdatedAt(item.getUpdatedAt());

        // Tính toán số ngày sử dụng và cảnh báo
        if (item.getLastRotatedAt() != null) {
            long days = Duration.between(item.getLastRotatedAt(), LocalDateTime.now()).toDays();
            res.setAgeInDays(days);
            int period = (item.getRotationPeriodDays() != null) ? item.getRotationPeriodDays() : 180;
            res.setDaysUntilRotation(period - days);
            res.setNeedsRotation(days >= period);
        } else {
            res.setAgeInDays(0L);
            res.setDaysUntilRotation(180L);
            res.setNeedsRotation(false);
        }

        return res;
    }

    // Getters & Setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }

    public String getCategoryId() { return categoryId; }
    public void setCategoryId(String categoryId) { this.categoryId = categoryId; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public String getEncryptedPayload() { return encryptedPayload; }
    public void setEncryptedPayload(String encryptedPayload) { this.encryptedPayload = encryptedPayload; }

    public String getIv() { return iv; }
    public void setIv(String iv) { this.iv = iv; }

    public String getAuthTag() { return authTag; }
    public void setAuthTag(String authTag) { this.authTag = authTag; }

    public String getDomain() { return domain; }
    public void setDomain(String domain) { this.domain = domain; }

    public LocalDateTime getLastRotatedAt() { return lastRotatedAt; }
    public void setLastRotatedAt(LocalDateTime lastRotatedAt) { this.lastRotatedAt = lastRotatedAt; }

    public Integer getRotationPeriodDays() { return rotationPeriodDays; }
    public void setRotationPeriodDays(Integer rotationPeriodDays) { this.rotationPeriodDays = rotationPeriodDays; }

    public Boolean getIsFavorite() { return isFavorite; }
    public void setIsFavorite(Boolean isFavorite) { this.isFavorite = isFavorite; }

    public Long getVersion() { return version; }
    public void setVersion(Long version) { this.version = version; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }

    public Long getAgeInDays() { return ageInDays; }
    public void setAgeInDays(Long ageInDays) { this.ageInDays = ageInDays; }

    public Long getDaysUntilRotation() { return daysUntilRotation; }
    public void setDaysUntilRotation(Long daysUntilRotation) { this.daysUntilRotation = daysUntilRotation; }

    public Boolean getNeedsRotation() { return needsRotation; }
    public void setNeedsRotation(Boolean needsRotation) { this.needsRotation = needsRotation; }
}

