package com.securevault.controller;

import com.securevault.dto.CategoryDTO;
import com.securevault.entity.User;
import com.securevault.repository.UserRepository;
import com.securevault.service.CategoryService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/categories")
public class CategoryController {

    private final CategoryService categoryService;
    private final UserRepository userRepository;

    public CategoryController(CategoryService categoryService, UserRepository userRepository) {
        this.categoryService = categoryService;
        this.userRepository = userRepository;
    }

    private String getUserId(Authentication authentication) {
        String email = authentication.getName();
        return userRepository.findByEmail(email)
                .map(User::getId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy thông tin tài khoản"));
    }

    @GetMapping
    public ResponseEntity<List<CategoryDTO>> getCategories(Authentication authentication) {
        return ResponseEntity.ok(categoryService.getCategories(getUserId(authentication)));
    }

    @PostMapping
    public ResponseEntity<CategoryDTO> createCategory(
            Authentication authentication,
            @Valid @RequestBody CategoryDTO dto
    ) {
        return ResponseEntity.ok(categoryService.createCategory(getUserId(authentication), dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCategory(Authentication authentication, @PathVariable String id) {
        categoryService.deleteCategory(getUserId(authentication), id);
        return ResponseEntity.noContent().build();
    }
}

