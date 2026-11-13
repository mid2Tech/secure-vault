package com.securevault.service;

import com.securevault.dto.VaultItemRequest;
import com.securevault.dto.VaultItemResponse;
import com.securevault.entity.VaultItem;
import com.securevault.repository.VaultItemRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class VaultService {

    private final VaultItemRepository vaultItemRepository;

    public VaultService(VaultItemRepository vaultItemRepository) {
        this.vaultItemRepository = vaultItemRepository;
    }

    public List<VaultItemResponse> getAllItems(String userId) {
        return vaultItemRepository.findByUserIdAndIsDeletedFalseOrderByCreatedAtDesc(userId)
                .stream()
                .map(VaultItemResponse::fromEntity)
                .collect(Collectors.toList());
    }

    public VaultItemResponse getItemById(String userId, String itemId) {
        VaultItem item = vaultItemRepository.findByIdAndUserId(itemId, userId)
                .orElseThrow(() -> new RuntimeException("Mục mật khẩu không tồn tại"));
        return VaultItemResponse.fromEntity(item);
    }

    @Transactional
    public VaultItemResponse createItem(String userId, VaultItemRequest request) {
        VaultItem item = new VaultItem();
        item.setUserId(userId);
        item.setType(request.getType() != null ? request.getType() : "LOGIN");
        item.setEncryptedPayload(request.getEncryptedPayload());
        item.setIv(request.getIv());
        item.setAuthTag(request.getAuthTag());
        item.setDomain(request.getDomain());
        item.setCategoryId(request.getCategoryId());
        item.setLastRotatedAt(request.getLastRotatedAt() != null ? request.getLastRotatedAt() : LocalDateTime.now());
        item.setRotationPeriodDays(request.getRotationPeriodDays() != null ? request.getRotationPeriodDays() : 180);
        item.setIsFavorite(request.getIsFavorite() != null ? request.getIsFavorite() : false);
        item.setIsDeleted(false);

        VaultItem saved = vaultItemRepository.save(item);
        return VaultItemResponse.fromEntity(saved);
    }

    @Transactional
    public VaultItemResponse updateItem(String userId, String itemId, VaultItemRequest request) {
        VaultItem item = vaultItemRepository.findByIdAndUserId(itemId, userId)
                .orElseThrow(() -> new RuntimeException("Mục mật khẩu không tồn tại"));

        if (request.getType() != null) item.setType(request.getType());
        item.setEncryptedPayload(request.getEncryptedPayload());
        item.setIv(request.getIv());
        item.setAuthTag(request.getAuthTag());
        if (request.getDomain() != null) item.setDomain(request.getDomain());
        if (request.getCategoryId() != null) item.setCategoryId(request.getCategoryId());
        if (request.getLastRotatedAt() != null) item.setLastRotatedAt(request.getLastRotatedAt());
        if (request.getRotationPeriodDays() != null) item.setRotationPeriodDays(request.getRotationPeriodDays());
        if (request.getIsFavorite() != null) item.setIsFavorite(request.getIsFavorite());

        VaultItem updated = vaultItemRepository.save(item);
        return VaultItemResponse.fromEntity(updated);
    }

    /**
     * Hành động đổi mật khẩu:
     * Cập nhật payload mới và tự động reset mốc thời gian `lastRotatedAt = now()`
     */
    @Transactional
    public VaultItemResponse rotatePassword(String userId, String itemId, VaultItemRequest request) {
        request.setLastRotatedAt(LocalDateTime.now());
        return updateItem(userId, itemId, request);
    }

    @Transactional
    public void deleteItem(String userId, String itemId) {
        VaultItem item = vaultItemRepository.findByIdAndUserId(itemId, userId)
                .orElseThrow(() -> new RuntimeException("Mục mật khẩu không tồn tại"));
        // Soft delete để đảm bảo đồng bộ đa thiết bị không bị lỗi
        item.setIsDeleted(true);
        vaultItemRepository.save(item);
    }

    /**
     * Lọc danh sách các mật khẩu cần thay đổi gấp (đã quá 180 ngày)
     */
    public List<VaultItemResponse> getItemsNeedingRotation(String userId) {
        LocalDateTime threshold = LocalDateTime.now().minusDays(180);
        return vaultItemRepository.findItemsNeedingRotation(userId, threshold)
                .stream()
                .map(VaultItemResponse::fromEntity)
                .collect(Collectors.toList());
    }
}

