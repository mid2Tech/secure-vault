package com.securevault.repository;

import com.securevault.entity.VaultItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface VaultItemRepository extends JpaRepository<VaultItem, String> {

    List<VaultItem> findByUserIdAndIsDeletedFalseOrderByCreatedAtDesc(String userId);

    Optional<VaultItem> findByIdAndUserId(String id, String userId);

    List<VaultItem> findByUserIdAndCategoryIdAndIsDeletedFalse(String userId, String categoryId);

    List<VaultItem> findByUserIdAndIsFavoriteTrueAndIsDeletedFalse(String userId);

    // Tìm các mật khẩu đã quá chu kỳ thay đổi (ví dụ: > 180 ngày) của một người dùng
    @Query("SELECT v FROM VaultItem v WHERE v.userId = :userId AND v.isDeleted = false " +
           "AND v.lastRotatedAt <= :threshold")
    List<VaultItem> findItemsNeedingRotation(@Param("userId") String userId, @Param("threshold") LocalDateTime threshold);

    // Dùng cho Spring Task Scheduler: quét toàn hệ thống những mật khẩu đã quá hạn 180 ngày
    @Query("SELECT v FROM VaultItem v WHERE v.isDeleted = false AND v.lastRotatedAt <= :threshold")
    List<VaultItem> findAllItemsNeedingRotation(@Param("threshold") LocalDateTime threshold);
}

