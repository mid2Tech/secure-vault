package com.securevault.service;

import com.securevault.dto.AuthResponse;
import com.securevault.dto.LoginRequest;
import com.securevault.dto.PreLoginResponse;
import com.securevault.dto.RegisterRequest;
import com.securevault.entity.Category;
import com.securevault.entity.User;
import com.securevault.repository.CategoryRepository;
import com.securevault.repository.UserRepository;
import com.securevault.security.JwtService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final UserDetailsService userDetailsService;

    public AuthService(
            UserRepository userRepository,
            CategoryRepository categoryRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            AuthenticationManager authenticationManager,
            UserDetailsService userDetailsService
    ) {
        this.userRepository = userRepository;
        this.categoryRepository = categoryRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.authenticationManager = authenticationManager;
        this.userDetailsService = userDetailsService;
    }

    /**
     * Bước 1 của Zero-Knowledge Login:
     * Client gửi email lên để lấy Salt và Iterations, từ đó iPhone mới tính được Auth Hash.
     */
    public PreLoginResponse preLogin(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Tài khoản '" + email + "' chưa được tạo! Vui lòng bấm sang tab 'Đăng Ký Mới' trước."));

        return new PreLoginResponse(user.getSalt(), user.getIterations());
    }

    /**
     * Đăng ký tài khoản mới:
     * Nhận Auth Hash và Salt từ Client. Server không bao giờ biết Master Password.
     */
    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Tài khoản '" + request.getEmail() + "' đã tồn tại! Vui lòng bấm sang tab 'Đăng Nhập'.");
        }

        User user = new User();
        user.setEmail(request.getEmail());
        // Băm tiếp Auth Hash qua BCrypt trước khi lưu vào MySQL
        user.setAuthHash(passwordEncoder.encode(request.getAuthHash()));
        user.setSalt(request.getSalt());
        user.setIterations(request.getIterations() != null ? request.getIterations() : 600000);

        User savedUser = userRepository.save(user);

        // Tạo sẵn các danh mục mặc định cho tài khoản mới
        initDefaultCategories(savedUser.getId());

        UserDetails userDetails = userDetailsService.loadUserByUsername(savedUser.getEmail());
        String token = jwtService.generateToken(userDetails, savedUser.getId());

        return new AuthResponse(token, savedUser.getId(), savedUser.getEmail(), savedUser.getSalt(), savedUser.getIterations());
    }

    /**
     * Đăng nhập:
     * Xác thực Auth Hash và trả về JWT Bearer Token.
     */
    public AuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getAuthHash())
        );

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Tài khoản không tồn tại"));

        UserDetails userDetails = userDetailsService.loadUserByUsername(user.getEmail());
        String token = jwtService.generateToken(userDetails, user.getId());

        return new AuthResponse(token, user.getId(), user.getEmail(), user.getSalt(), user.getIterations());
    }

    private void initDefaultCategories(String userId) {
        List<Category> defaultCategories = List.of(
                new Category(userId, "Ngân hàng & Tài chính", "credit-card", "#34C759"),
                new Category(userId, "Mạng xã hội", "share-2", "#007AFF"),
                new Category(userId, "Email & Công việc", "mail", "#FF9500"),
                new Category(userId, "Ghi chú bảo mật", "file-text", "#AF52DE")
        );
        categoryRepository.saveAll(defaultCategories);
    }
}

