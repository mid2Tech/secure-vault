package com.securevault.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@RestController
public class HealthController {

    /**
     * Endpoint Ping siêu nhẹ cho Cron-job (chống Render Free Web Service bị ngủ đông)
     */
    @GetMapping({"/api/ping", "/ping"})
    public ResponseEntity<Map<String, Object>> ping() {
        return ResponseEntity.ok(Map.of(
                "status", "PONG",
                "message", "Secure Vault Server is awake and active",
                "timestamp", System.currentTimeMillis()
        ));
    }

    @GetMapping("/api/health")
    public ResponseEntity<Map<String, Object>> getHealth() {
        Runtime runtime = Runtime.getRuntime();
        long maxMemory = runtime.maxMemory() / (1024 * 1024);
        long totalMemory = runtime.totalMemory() / (1024 * 1024);
        long freeMemory = runtime.freeMemory() / (1024 * 1024);
        long usedMemory = totalMemory - freeMemory;

        Map<String, Object> stats = new HashMap<>();
        stats.put("status", "UP");
        stats.put("service", "Secure Vault Zero-Knowledge Backend");
        stats.put("javaVersion", System.getProperty("java.version"));
        stats.put("memoryStatsMB", Map.of(
                "usedMemory", usedMemory + " MB",
                "totalAllocated", totalMemory + " MB",
                "maxMemoryLimit", maxMemory + " MB"
        ));

        return ResponseEntity.ok(stats);
    }
}

