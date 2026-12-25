# =====================================================================
# SECURE VAULT - KHỞI ĐỘNG METRO BUNDLER (REACT NATIVE CLI THUẦN)
# =====================================================================

Write-Host "=================================================================" -ForegroundColor Cyan
Write-Host "   🚀 SECURE VAULT - REACT NATIVE METRO BUNDLER (NO EXPO GO)     " -ForegroundColor Yellow
Write-Host "=================================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host " Đang khởi động React Native Metro Bundler..." -ForegroundColor White
Write-Host " Luu y: De build file .ipa cho iPhone tu Windows, hay push code" -ForegroundColor Gray
Write-Host " len GitHub de GitHub Actions (macOS) tu dong build file .ipa." -ForegroundColor Gray
Write-Host ""

Set-Location -Path "$PSScriptRoot\mobile"
npx.cmd react-native start --reset-cache
