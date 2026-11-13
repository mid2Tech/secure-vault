-- SCHEMA DDL: ZERO-KNOWLEDGE SECURE VAULT
-- Tối ưu cho MySQL 8.0 & Hibernate

CREATE TABLE IF NOT EXISTS `users` (
    `id` VARCHAR(36) NOT NULL PRIMARY KEY,
    `email` VARCHAR(255) NOT NULL UNIQUE,
    `auth_hash` VARCHAR(255) NOT NULL,
    `salt` VARCHAR(64) NOT NULL,
    `iterations` INT DEFAULT 600000,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `categories` (
    `id` VARCHAR(36) NOT NULL PRIMARY KEY,
    `user_id` VARCHAR(36) NOT NULL,
    `name` VARCHAR(100) NOT NULL,
    `icon` VARCHAR(50) DEFAULT 'lock',
    `color` VARCHAR(20) DEFAULT '#007AFF',
    INDEX `idx_cat_user` (`user_id`),
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `vault_items` (
    `id` VARCHAR(36) NOT NULL PRIMARY KEY,
    `user_id` VARCHAR(36) NOT NULL,
    `category_id` VARCHAR(36) NULL,
    `type` VARCHAR(20) NOT NULL DEFAULT 'LOGIN',
    `encrypted_payload` MEDIUMTEXT NOT NULL,
    `iv` VARCHAR(64) NOT NULL,
    `auth_tag` VARCHAR(64) NOT NULL,
    `domain` VARCHAR(255) NULL,
    `last_rotated_at` DATETIME NOT NULL,
    `rotation_period_days` INT DEFAULT 180,
    `is_favorite` BOOLEAN DEFAULT FALSE,
    `version` BIGINT DEFAULT 1,
    `is_deleted` BOOLEAN DEFAULT FALSE,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX `idx_vault_user_deleted` (`user_id`, `is_deleted`),
    INDEX `idx_vault_rotation` (`user_id`, `last_rotated_at`),
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `user_devices` (
    `id` VARCHAR(36) NOT NULL PRIMARY KEY,
    `user_id` VARCHAR(36) NOT NULL,
    `device_token` VARCHAR(255) NOT NULL,
    `device_name` VARCHAR(100) DEFAULT 'iPhone 12 Pro Max',
    `last_active` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_device_user` (`user_id`),
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

