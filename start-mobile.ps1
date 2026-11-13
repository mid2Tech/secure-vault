# Script khởi động Mobile App (Expo) cho iPhone 12 Pro Max
Write-Host "=====================================================" -ForegroundColor Green
Write-Host " 📱 KHỞI ĐỘNG SECURE VAULT MOBILE APP (EXPO) " -ForegroundColor Green
Write-Host " Quét mã QR bằng Camera iPhone 12 Pro Max để mở" -ForegroundColor Yellow
Write-Host "=====================================================" -ForegroundColor Green

Set-Location -Path "$PSScriptRoot\mobile"
npx expo start

