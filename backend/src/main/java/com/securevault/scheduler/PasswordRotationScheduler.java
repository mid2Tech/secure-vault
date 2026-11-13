package com.securevault.scheduler;

import com.securevault.entity.VaultItem;
import com.securevault.repository.UserDeviceRepository;
import com.securevault.repository.VaultItemRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.List;

@Component
public class PasswordRotationScheduler {

    private static final Logger log = LoggerFactory.getLogger(PasswordRotationScheduler.class);

    private final VaultItemRepository vaultItemRepository;
    private final UserDeviceRepository userDeviceRepository;

    @Value("${vault.rotation.default-days:180}")
    private int defaultRotationDays;

    public PasswordRotationScheduler(VaultItemRepository vaultItemRepository, UserDeviceRepository userDeviceRepository) {
        this.vaultItemRepository = vaultItemRepository;
        this.userDeviceRepository = userDeviceRepository;
    }

    /**
     * Chạy định kỳ lúc 8:00 AM mỗi ngày để quét các mật khẩu đã quá 6 tháng (180 ngày)
     */
    @Scheduled(cron = "${vault.rotation.cron:0 0 8 * * *}")
    public void scanAndAlertExpiredPasswords() {
        log.info("[Scheduler] Bắt đầu quét kiểm tra các mật khẩu đã quá hạn {} ngày...", defaultRotationDays);

        LocalDateTime threshold = LocalDateTime.now().minusDays(defaultRotationDays);
        List<VaultItem> expiredItems = vaultItemRepository.findAllItemsNeedingRotation(threshold);

        if (expiredItems.isEmpty()) {
            log.info("[Scheduler] Tuyệt vời! Không có mật khẩu nào quá hạn 6 tháng.");
            return;
        }

        log.warn("[Scheduler] Phát hiện {} mục mật khẩu đã vượt quá chu kỳ 6 tháng cần thay đổi!", expiredItems.size());
        
        // Nhóm theo từng người dùng để sẵn sàng gửi thông báo đẩy (Push Notification)
        expiredItems.stream()
                .map(VaultItem::getUserId)
                .distinct()
                .forEach(userId -> {
                    var devices = userDeviceRepository.findByUserId(userId);
                    log.info("[Scheduler] Người dùng [{}] có mật khẩu hết hạn. Số thiết bị đăng ký nhận push: {}", userId, devices.size());
                    // Logic gửi push qua Expo Push API / APNs sẽ được kích hoạt ở đây
                });
    }
}

