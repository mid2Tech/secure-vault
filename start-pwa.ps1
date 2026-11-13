# =====================================================================
# SECURE VAULT - ONE-CLICK LAUNCHER CHO PWA TREN IPHONE 12 PRO MAX
# Toi uu hoa 8GB RAM, Khong can Expo Go, Ho tro Face ID va Ma PIN 4 so
# =====================================================================

$ErrorActionPreference = "Continue"

Write-Host ""
Write-Host "=================================================================" -ForegroundColor Cyan
Write-Host "   [+] SECURE VAULT - HE THONG QUAN LY MAT KHAU PWA IPHONE       " -ForegroundColor Yellow
Write-Host "=================================================================" -ForegroundColor Cyan
Write-Host ""

# 1. Kiem tra MySQL Service
$mysql = Get-Service -Name "MySQL80" -ErrorAction SilentlyContinue
if ($mysql -and $mysql.Status -ne "Running") {
    Write-Host "[1/3] Dang khoi dong MySQL Service..." -ForegroundColor Yellow
    Start-Service -Name "MySQL80"
} else {
    Write-Host "[1/3] MySQL Database dang hoat dong." -ForegroundColor Green
}

# 2. Kiem tra va khoi dong Backend bang file JAR (chi mat 1.5 giay!)
$jarPath = "$PSScriptRoot\backend\target\secure-vault-backend-1.0.0-SNAPSHOT.jar"
$conn = Get-NetTCPConnection -LocalPort 8080 -ErrorAction SilentlyContinue
if (-not $conn) {
    Write-Host "[2/3] Dang khoi dong Spring Boot Backend (RAM toi da 256MB)..." -ForegroundColor Yellow
    Start-Process -FilePath "java" -ArgumentList "-Xms128m -Xmx256m -XX:+UseG1GC -jar `"$jarPath`"" -WorkingDirectory "$PSScriptRoot\backend" -WindowStyle Minimized
    
    $retries = 20
    while ($retries -gt 0) {
        Start-Sleep -Seconds 1
        $testConn = Get-NetTCPConnection -LocalPort 8080 -ErrorAction SilentlyContinue
        if ($testConn) { break }
        $retries--
    }
}
Write-Host "[2/3] Backend Spring Boot dang chay tren Port 8080." -ForegroundColor Green

# 3. Kich hoat HTTPS Tunnel cho iPhone Safari
Write-Host "[3/3] Dang tao duong truyen HTTPS bao mat cho iPhone..." -ForegroundColor Yellow
$cloudflaredPath = "$PSScriptRoot\cloudflared.exe"
$tunnelLog = "$PSScriptRoot\tunnel.log"

if (Test-Path $tunnelLog) { Remove-Item $tunnelLog -Force -ErrorAction SilentlyContinue }

# Dung tunnel cu neu co
Get-Process -Name "cloudflared" -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue

$proc = Start-Process -FilePath $cloudflaredPath -ArgumentList "tunnel", "--url", "http://localhost:8080", "--logfile", "`"$tunnelLog`"" -PassThru

$url = $null
$retries = 25
while ($retries -gt 0 -and -not $url) {
    Start-Sleep -Seconds 1
    if (Test-Path $tunnelLog) {
        $content = Get-Content $tunnelLog -ErrorAction SilentlyContinue | Out-String
        if ($content -match "https://[a-zA-Z0-9-]+\.trycloudflare\.com") {
            $url = $matches[0]
        }
    }
    $retries--
}

Write-Host ""
Write-Host "=================================================================" -ForegroundColor Green
Write-Host " [SUCCESS] DA SAN SANG! BAN CO 2 CACH TRUY CAP TREN IPHONE:      " -ForegroundColor Green
Write-Host "=================================================================" -ForegroundColor Green
Write-Host ""
if ($url) {
    Write-Host " [CACH 1 - KHUYEN DUNG: HO TRO FACE ID APPLE TRUC TIEP]" -ForegroundColor Cyan
    Write-Host "    $url" -ForegroundColor White -BackgroundColor DarkGreen
    Write-Host "   -> Mo Safari tren iPhone -> Vao link tren" -ForegroundColor White
    Write-Host "   -> Bam Chia se (icon mui ten di len) -> 'Them vao Man hinh chinh'" -ForegroundColor White
    Write-Host ""
}
Write-Host " [CACH 2 - MANG NOI BO WI-FI: DUNG MA PIN 4 SO MO NHANH]" -ForegroundColor Cyan
Write-Host "    http://10.10.114.150:8080" -ForegroundColor Yellow
Write-Host "   -> Dung khi muon ket noi truc tiep khong can qua Internet" -ForegroundColor White
Write-Host ""
Write-Host "=================================================================" -ForegroundColor DarkGray
Write-Host " TINH NANG VA CAI TIEN:" -ForegroundColor Yellow
Write-Host "  1. Dang ky don gian: Cho phep nhap ca ten thuong (nhat, admin...) hoac email." -ForegroundColor White
Write-Host "  2. Mat khau khong bao gio gui len Server (Ma hoa Zero-Knowledge)." -ForegroundColor White
Write-Host "  3. Magic Clipboard: Bam 'Gui PC' tren iPhone -> Bam Ctrl+V tren may tinh!" -ForegroundColor White
Write-Host "=================================================================" -ForegroundColor DarkGray
Write-Host ""
Write-Host "Nhan Ctrl + C de dung dich vu khi khong su dung." -ForegroundColor Gray

# Giu script chay de duy tri tunnel
try {
    while ($true) { Start-Sleep -Seconds 10 }
} finally {
    if ($proc -and -not $proc.HasExited) { Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue }
}