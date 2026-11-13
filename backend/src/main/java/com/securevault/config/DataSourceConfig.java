package com.securevault.config;

import org.springframework.boot.autoconfigure.jdbc.DataSourceProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;

import javax.sql.DataSource;
import java.net.URI;

@Configuration
public class DataSourceConfig {

    /**
     * Tự động nhận diện và chuyển đổi URL kết nối đám mây:
     * Chuyển đổi định dạng postgres:// của Render/Heroku thành jdbc:postgresql://
     */
    @Bean
    @Primary
    public DataSource dataSource(DataSourceProperties properties) {
        String rawUrl = properties.getUrl();
        if (rawUrl != null && (rawUrl.startsWith("postgres://") || rawUrl.startsWith("postgresql://"))) {
            try {
                // Xử lý tiền tố nếu có
                String cleanUrl = rawUrl.replace("postgresql://", "postgres://");
                URI uri = new URI(cleanUrl);
                String userInfo = uri.getUserInfo();
                String username = properties.getUsername();
                String password = properties.getPassword();

                if (userInfo != null && userInfo.contains(":")) {
                    String[] parts = userInfo.split(":", 2);
                    username = parts[0];
                    password = parts[1];
                }

                int port = uri.getPort() > 0 ? uri.getPort() : 5432;
                String query = uri.getQuery();
                String queryPart = (query != null && !query.isBlank()) ? "?" + query : "";
                if (!queryPart.contains("sslmode")) {
                    queryPart += (queryPart.isEmpty() ? "?" : "&") + "sslmode=require";
                }
                String jdbcUrl = "jdbc:postgresql://" + uri.getHost() + ":" + port + uri.getPath() + queryPart;
                
                properties.setUrl(jdbcUrl);
                if (username != null) properties.setUsername(username);
                if (password != null) properties.setPassword(password);
                properties.setDriverClassName("org.postgresql.Driver");
            } catch (Exception ignored) {}
        }
        return properties.initializeDataSourceBuilder().build();
    }
}

