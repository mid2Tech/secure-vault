package com.securevault.controller;

import com.securevault.dto.AuthResponse;
import com.securevault.dto.LoginRequest;
import com.securevault.dto.PreLoginResponse;
import com.securevault.dto.RegisterRequest;
import com.securevault.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    /**
     * Bước 1: Lấy Salt và Iterations trước khi tính toán băm trên iPhone
     */
    @GetMapping("/pre-login")
    public ResponseEntity<PreLoginResponse> preLogin(@RequestParam String email) {
        return ResponseEntity.ok(authService.preLogin(email));
    }

    /**
     * Đăng ký tài khoản (Zero-Knowledge)
     */
    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.ok(authService.register(request));
    }

    /**
     * Đăng nhập và nhận JWT Bearer Token
     */
    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }
}

