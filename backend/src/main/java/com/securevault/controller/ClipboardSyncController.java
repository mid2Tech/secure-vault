package com.securevault.controller;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.Map;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;

@RestController
@RequestMapping("/api/sync")
public class ClipboardSyncController {

    private static final Logger log = LoggerFactory.getLogger(ClipboardSyncController.class);
    private final ScheduledExecutorService scheduler = Executors.newSingleThreadScheduledExecutor();

    public record ClipboardPayload(String text, long timestamp) {}

    private final AtomicReference<ClipboardPayload> latestClipboard = new AtomicReference<>();

    /**
     * Universal Clipboard (iPhone -> Server Cloud):
     * Nhận mật khẩu/text từ iPhone.
     * 1. Lưu vào bộ đệm đám mây để máy tính Windows có thể lấy về ngay lập tức.
     * 2. Nếu server đang chạy trực tiếp trên Windows, tự nạp vào Clipboard cục bộ.
     */
    @PostMapping("/clipboard")
    public ResponseEntity<Map<String, Object>> syncClipboard(@RequestBody Map<String, String> body) {
        String text = body.get("text");
        if (text == null || text.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Nội dung text không được để trống"));
        }

        long now = System.currentTimeMillis();
        latestClipboard.set(new ClipboardPayload(text, now));

        // Hẹn giờ tự xóa bộ nhớ đệm sau 60 giây
        scheduler.schedule(() -> {
            latestClipboard.compareAndSet(new ClipboardPayload(text, now), null);
        }, 60, TimeUnit.SECONDS);

        // Nếu đang chạy trên máy tính Windows cục bộ, gọi trực tiếp clip.exe / PowerShell
        String os = System.getProperty("os.name", "").toLowerCase();
        if (os.contains("win")) {
            setLocalWindowsClipboard(text);
        }

        log.info("⚡ [Universal Clipboard] Đã tiếp nhận dữ liệu từ iPhone lúc {}", now);

        return ResponseEntity.ok(Map.of(
                "status", "SUCCESS",
                "timestamp", now,
                "message", "Đã gửi lên Cloud! Máy tính của bạn sẽ đồng bộ và bạn có thể nhấn Ctrl + V."
        ));
    }

    /**
     * Endpoint để client Windows Laptop kéo dữ liệu mới nhất về:
     * GET /api/sync/clipboard/poll?since=timestamp
     */
    @GetMapping("/clipboard/poll")
    public ResponseEntity<Map<String, Object>> pollClipboard(@RequestParam(defaultValue = "0") long since) {
        ClipboardPayload current = latestClipboard.get();
        if (current != null && current.timestamp() > since) {
            return ResponseEntity.ok(Map.of(
                    "hasUpdate", true,
                    "text", current.text(),
                    "timestamp", current.timestamp()
            ));
        }
        return ResponseEntity.ok(Map.of("hasUpdate", false));
    }

    private void setLocalWindowsClipboard(String text) {
        try {
            boolean copied = false;
            try {
                ProcessBuilder pb = new ProcessBuilder("clip.exe");
                Process process = pb.start();
                try (OutputStream os = process.getOutputStream()) {
                    os.write(text.getBytes(StandardCharsets.UTF_8));
                }
                copied = process.waitFor(2, TimeUnit.SECONDS) && process.exitValue() == 0;
            } catch (Exception ignored) {}

            if (!copied) {
                ProcessBuilder pb = new ProcessBuilder(
                        "powershell",
                        "-NoProfile",
                        "-Command",
                        "$val = [Console]::In.ReadToEnd(); Set-Clipboard -Value $val"
                );
                Process process = pb.start();
                try (OutputStream os = process.getOutputStream()) {
                    os.write(text.getBytes(StandardCharsets.UTF_8));
                }
                process.waitFor(3, TimeUnit.SECONDS);
            }

            scheduler.schedule(() -> {
                try {
                    new ProcessBuilder("powershell", "-NoProfile", "-Command", "Set-Clipboard -Value ''").start();
                } catch (Exception ignored) {}
            }, 45, TimeUnit.SECONDS);
        } catch (Exception e) {
            log.warn("Không thể gán clipboard cục bộ Windows:", e);
        }
    }
}
