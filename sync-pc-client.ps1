# =====================================================================
# SECURE VAULT - CLIENT ĐỒNG BỘ CLIPBOARD CHO MÁY TÍNH WINDOWS
# Chạy ngầm siêu nhẹ (~5MB RAM), đón mật khẩu từ iPhone đẩy về máy tính
# =====================================================================

param (
    [string]$ServerUrl = "https://secure-vault.onrender.com"
)

$ErrorActionPreference = "SilentlyContinue"

Write-Host "=================================================================" -ForegroundColor Cyan
Write-Host " [MAGIC CLIPBOARD] DANG KET NOI VOI CLOUD SERVER:                " -ForegroundColor Yellow
Write-Host "    $ServerUrl" -ForegroundColor Green
Write-Host " Khi bam 'Gui PC' tren iPhone, ban chi viec an Ctrl + V tren PC! " -ForegroundColor White
Write-Host "=================================================================" -ForegroundColor Cyan

$lastTimestamp = 0
# Lấy timestamp hiện tại để không nhận các mật khẩu cũ
try {
    $initRes = Invoke-RestMethod -Uri "$ServerUrl/api/sync/clipboard/poll?since=0" -TimeoutSec 5
    if ($initRes -and $initRes.timestamp) {
        $lastTimestamp = [long]$initRes.timestamp
    }
} catch {}

$clearTimer = $null

while ($true) {
    try {
        $res = Invoke-RestMethod -Uri "$ServerUrl/api/sync/clipboard/poll?since=$lastTimestamp" -TimeoutSec 10
        if ($res -and $res.hasUpdate -eq $true -and $res.text) {
            $lastTimestamp = [long]$res.timestamp
            $text = $res.text

            # Nạp vào Clipboard của Windows bằng clip.exe
            $proc = Start-Process -FilePath "clip.exe" -NoNewWindow -PassThru -RedirectStandardInput "$env:TEMP\sv_clip.tmp"
            [System.IO.File]::WriteAllText("$env:TEMP\sv_clip.tmp", $text, [System.Text.Encoding]::UTF8)
            $p = Start-Process -FilePath "cmd.exe" -ArgumentList "/c type `"$env:TEMP\sv_clip.tmp`" | clip" -WindowStyle Hidden -PassThru
            $p.WaitForExit(3000)
            Remove-Item "$env:TEMP\sv_clip.tmp" -Force -ErrorAction SilentlyContinue

            Write-Host "[$((Get-Date).ToString('HH:mm:ss'))] Da nhan mat khau tu iPhone -> Ban co the an Ctrl + V ngay!" -ForegroundColor Green

            # Hẹn giờ xóa Clipboard sau 45s
            if ($clearTimer) { $clearTimer.Dispose() }
            $clearTimer = [System.Threading.Timer]::new({
                Start-Process -FilePath "cmd.exe" -ArgumentList "/c echo off | clip" -WindowStyle Hidden
                Write-Host "[$((Get-Date).ToString('HH:mm:ss'))] Da tu dong xoa sach Clipboard tren Windows de bao mat." -ForegroundColor Gray
            }, $null, 45000, [System.Threading.Timeout]::Infinite)
        }
    } catch {
        # Bỏ qua lỗi mạng tạm thời nếu máy tính mất Wi-Fi
    }

    Start-Sleep -Seconds 2
}

