# Script khởi động Backend Spring Boot 3 tối ưu RAM cho máy 8GB
Write-Host "=====================================================" -ForegroundColor Cyan
Write-Host " 🛡️ KHỞI ĐỘNG SECURE VAULT BACKEND (SPRING BOOT 3) " -ForegroundColor Cyan
Write-Host " RAM tối đa: 256MB (đã cấu hình trong pom.xml) | Port: 8080" -ForegroundColor Yellow
Write-Host "=====================================================" -ForegroundColor Cyan

Set-Location -Path "$PSScriptRoot\backend"
mvn spring-boot:run
