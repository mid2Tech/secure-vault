package com.securevault.controller;

import com.securevault.dto.VaultItemRequest;
import com.securevault.dto.VaultItemResponse;
import com.securevault.entity.User;
import com.securevault.repository.UserRepository;
import com.securevault.service.VaultService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/vault")
public class VaultController {

    private final VaultService vaultService;
    private final UserRepository userRepository;

    public VaultController(VaultService vaultService, UserRepository userRepository) {
        this.vaultService = vaultService;
        this.userRepository = userRepository;
    }

    private String getUserId(Authentication authentication) {
        String email = authentication.getName();
        return userRepository.findByEmail(email)
                .map(User::getId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy thông tin tài khoản"));
    }

    @GetMapping
    public ResponseEntity<List<VaultItemResponse>> getAllItems(Authentication authentication) {
        return ResponseEntity.ok(vaultService.getAllItems(getUserId(authentication)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<VaultItemResponse> getItemById(Authentication authentication, @PathVariable String id) {
        return ResponseEntity.ok(vaultService.getItemById(getUserId(authentication), id));
    }

    @PostMapping
    public ResponseEntity<VaultItemResponse> createItem(
            Authentication authentication,
            @Valid @RequestBody VaultItemRequest request
    ) {
        return ResponseEntity.ok(vaultService.createItem(getUserId(authentication), request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<VaultItemResponse> updateItem(
            Authentication authentication,
            @PathVariable String id,
            @Valid @RequestBody VaultItemRequest request
    ) {
        return ResponseEntity.ok(vaultService.updateItem(getUserId(authentication), id, request));
    }

    /**
     * Endpoint chuyên biệt khi người dùng đổi mật khẩu theo nhắc nhở 6 tháng
     */
    @PutMapping("/{id}/rotate")
    public ResponseEntity<VaultItemResponse> rotatePassword(
            Authentication authentication,
            @PathVariable String id,
            @Valid @RequestBody VaultItemRequest request
    ) {
        return ResponseEntity.ok(vaultService.rotatePassword(getUserId(authentication), id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteItem(Authentication authentication, @PathVariable String id) {
        vaultService.deleteItem(getUserId(authentication), id);
        return ResponseEntity.noContent().build();
    }

    /**
     * Danh sách các mật khẩu đã đến hạn đổi (> 180 ngày)
     */
    @GetMapping("/rotation-alerts")
    public ResponseEntity<List<VaultItemResponse>> getRotationAlerts(Authentication authentication) {
        return ResponseEntity.ok(vaultService.getItemsNeedingRotation(getUserId(authentication)));
    }
}

