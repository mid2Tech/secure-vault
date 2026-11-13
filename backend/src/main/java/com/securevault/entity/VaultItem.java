package com.securevault.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "vault_items", indexes = {
    @Index(name = "idx_vault_user_deleted", columnList = "user_id, is_deleted"),
    @Index(name = "idx_vault_rotation", columnList = "user_id, last_rotated_at")
})
public class VaultItem {

    @Id
    @Column(length = 36, nullable = false)
    private String id;

    @Column(name = "user_id", nullable = false, length = 36)
    private String userId;

    @Column(name = "category_id", length = 36)
    private String categoryId;

    @Column(nullable = false, length = 20)
    private String type = "LOGIN"; // LOGIN, CARD, SECURE_NOTE, BANK

    @Lob
    @Column(name = "encrypted_payload", nullable = false, columnDefinition = "MEDIUMTEXT")
    private String encryptedPayload; // Encrypted JSON payload (AES-256-GCM)

    @Column(nullable = false, length = 64)
    private String iv; // Initialization Vector (base64)

    @Column(name = "auth_tag", nullable = false, length = 64)
    private String authTag; // GCM Authentication Tag (base64)

    @Column(length = 255)
    private String domain; // e.g. "google.com" for favicon & auto-fill matching

    @Column(name = "last_rotated_at", nullable = false)
    private LocalDateTime lastRotatedAt;

    @Column(name = "rotation_period_days", nullable = false)
    private Integer rotationPeriodDays = 180; // Default: 6 months

    @Column(name = "is_favorite", nullable = false)
    private Boolean isFavorite = false;

    @Version
    @Column(nullable = false)
    private Long version = 1L; // Optimistic locking for offline sync conflict resolution

    @Column(name = "is_deleted", nullable = false)
    private Boolean isDeleted = false;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    public VaultItem() {
    }

    @PrePersist
    protected void onCreate() {
        if (this.id == null) {
            this.id = UUID.randomUUID().toString();
        }
        if (this.lastRotatedAt == null) {
            this.lastRotatedAt = LocalDateTime.now();
        }
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    // Getters and Setters
    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getUserId() {
        return userId;
    }

    public void setUserId(String userId) {
        this.userId = userId;
    }

    public String getCategoryId() {
        return categoryId;
    }

    public void setCategoryId(String categoryId) {
        this.categoryId = categoryId;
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

    public Boolean getIsDeleted() {
        return isDeleted;
    }

    public void setIsDeleted(Boolean isDeleted) {
        this.isDeleted = isDeleted;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
}

