package com.securevault.service;

import com.securevault.dto.CategoryDTO;
import com.securevault.entity.Category;
import com.securevault.repository.CategoryRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class CategoryService {

    private final CategoryRepository categoryRepository;

    public CategoryService(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    public List<CategoryDTO> getCategories(String userId) {
        return categoryRepository.findByUserId(userId)
                .stream()
                .map(CategoryDTO::fromEntity)
                .collect(Collectors.toList());
    }

    @Transactional
    public CategoryDTO createCategory(String userId, CategoryDTO dto) {
        Category category = new Category();
        category.setUserId(userId);
        category.setName(dto.getName());
        category.setIcon(dto.getIcon() != null ? dto.getIcon() : "folder");
        category.setColor(dto.getColor() != null ? dto.getColor() : "#007AFF");

        Category saved = categoryRepository.save(category);
        return CategoryDTO.fromEntity(saved);
    }

    @Transactional
    public void deleteCategory(String userId, String categoryId) {
        Category category = categoryRepository.findByIdAndUserId(categoryId, userId)
                .orElseThrow(() -> new RuntimeException("Danh mục không tồn tại"));
        categoryRepository.delete(category);
    }
}

