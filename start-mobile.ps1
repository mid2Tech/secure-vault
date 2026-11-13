# =====================================================================
# SECURE VAULT - KHỞI ĐỘNG EXPO GO CHO IPHONE 12 PRO MAX
# =====================================================================

Write-Host "=================================================================" -ForegroundColor Cyan
Write-Host "   🚀 SECURE VAULT - KHỞI ĐỘNG EXPO GO (IPHONE 12 PRO MAX)       " -ForegroundColor Yellow
Write-Host "=================================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host " Đang khởi động Metro Bundler..." -ForegroundColor White
Write-Host " Hãy đảm bảo iPhone và máy tính cùng kết nối chung mạng Wi-Fi." -ForegroundColor Gray
Write-Host ""

Set-Location -Path "$PSScriptRoot\mobile"
npx expo start -c
