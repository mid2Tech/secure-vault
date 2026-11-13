package com.securevault.dto;

import com.securevault.entity.Category;
import jakarta.validation.constraints.NotBlank;

public class CategoryDTO {

    private String id;

    @NotBlank(message = "Tên danh mục không được để trống")
    private String name;

    private String icon = "lock";
    private String color = "#007AFF";

    public CategoryDTO() {
    }

    public CategoryDTO(String id, String name, String icon, String color) {
        this.id = id;
        this.name = name;
        this.icon = icon;
        this.color = color;
    }

    public static CategoryDTO fromEntity(Category entity) {
        return new CategoryDTO(entity.getId(), entity.getName(), entity.getIcon(), entity.getColor());
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getIcon() { return icon; }
    public void setIcon(String icon) { this.icon = icon; }

    public String getColor() { return color; }
    public void setColor(String color) { this.color = color; }
}

