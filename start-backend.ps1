# =====================================================================
# SECURE VAULT - KHỞI ĐỘNG BACKEND SPRING BOOT (TỐI ƯU 8GB RAM)
# =====================================================================

Write-Host "=================================================================" -ForegroundColor Cyan
Write-Host "   🛡️ SECURE VAULT BACKEND - KHỞI ĐỘNG SIÊU TỐC                  " -ForegroundColor Yellow
Write-Host "=================================================================" -ForegroundColor Cyan

# 1. Kiểm tra MySQL Service
$mysql = Get-Service -Name "MySQL80" -ErrorAction SilentlyContinue
if ($mysql -and $mysql.Status -ne "Running") {
    Write-Host "Đang khởi động dịch vụ MySQL..." -ForegroundColor Yellow
    Start-Service -Name "MySQL80"
} else {
    Write-Host "MySQL Database đang hoạt động." -ForegroundColor Green
}

# 2. Tìm đường dẫn Java (ưu tiên PATH -> JAVA_HOME -> IntelliJ JBR)
$javaExe = (Get-Command java -ErrorAction SilentlyContinue).Source
if (-not $javaExe -and $env:JAVA_HOME -and (Test-Path "$env:JAVA_HOME\bin\java.exe")) {
    $javaExe = "$env:JAVA_HOME\bin\java.exe"
}
if (-not $javaExe) {
    $jbr = Get-ChildItem "D:\App\IntelliJ IDEA*\jbr\bin\java.exe" -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($jbr) { $javaExe = $jbr.FullName }
}
if (-not $javaExe) {
    Write-Host "Không tìm thấy Java! Vui lòng cài đặt JDK 21+ hoặc đặt biến JAVA_HOME." -ForegroundColor Red
    exit 1
}

# 3. Khởi động Backend
$jarPath = "$PSScriptRoot\backend\target\secure-vault-backend-1.0.0-SNAPSHOT.jar"
if (Test-Path $jarPath) {
    Write-Host "Đang chạy Backend từ file JAR độc lập (chỉ 1.5s)..." -ForegroundColor Green
    & "$javaExe" -Xms128m -Xmx256m -XX:+UseG1GC -jar "$jarPath"
} else {
    Write-Host "Đang chạy qua Maven..." -ForegroundColor Yellow
    Set-Location -Path "$PSScriptRoot\backend"
    .\mvnw.cmd spring-boot:run "-Dspring-boot.run.jvmArguments=-Xms128m -Xmx256m -XX:+UseG1GC"
}
