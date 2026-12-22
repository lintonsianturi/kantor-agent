@echo off
rem Overthinking HQ - klik dua kali untuk menyalakan kantor 3D di Windows.
rem Folder project ditanyakan sekali, lalu diingat di %LOCALAPPDATA%\OverthinkingHQ\folder.txt
setlocal DisableDelayedExpansion
chcp 65001 >nul
title Overthinking HQ
set "OHQ_URL=http://127.0.0.1:8788/kerja"
set "OHQ_ROOT=%USERPROFILE%\kantor-agent"
set "OHQ_SERVER=%OHQ_ROOT%\kantor-agent-main\skills\kantor-agent\runtime\bin\serve-node.mjs"
set "OHQ_DATA=%LOCALAPPDATA%\OverthinkingHQ"
set "OHQ_FILE=%OHQ_DATA%\folder.txt"
set "OHQ_PROJECT="

where node >nul 2>nul
if errorlevel 1 goto nonode

powershell -NoProfile -Command "try { $r = Invoke-RestMethod -TimeoutSec 2 ($env:OHQ_URL + '/api/ping'); if ($r.app -eq 'kantor-agent') { exit 0 } } catch { }; exit 1"
if not errorlevel 1 goto running

if exist "%OHQ_SERVER%" goto folder
echo Mengunduh Overthinking HQ, tunggu sebentar...
powershell -NoProfile -Command "$ErrorActionPreference = 'Stop'; $ProgressPreference = 'SilentlyContinue'; try { [Net.ServicePointManager]::SecurityProtocol = 'Tls12'; $z = Join-Path $env:TEMP 'kantor-agent.zip'; Invoke-WebRequest -UseBasicParsing 'https://github.com/lintonsianturi/kantor-agent/archive/refs/heads/main.zip' -OutFile $z; Expand-Archive -LiteralPath $z -DestinationPath $env:OHQ_ROOT -Force; exit 0 } catch { Write-Host $_; exit 1 }"
if errorlevel 1 goto nodownload
if not exist "%OHQ_SERVER%" goto nodownload

:folder
if not exist "%OHQ_FILE%" goto pick
set /p "OHQ_PROJECT=" < "%OHQ_FILE%"
if not defined OHQ_PROJECT goto pick
if not exist "%OHQ_PROJECT%\" goto pick
echo Folder project: "%OHQ_PROJECT%"
choice /C YG /N /T 4 /D Y /M "Tekan G untuk ganti folder, atau tunggu 4 detik."
if errorlevel 2 goto pick
goto run

:pick
echo Pilih folder project tempat Anda memakai Claude Code...
if not exist "%OHQ_DATA%\" mkdir "%OHQ_DATA%"
powershell -NoProfile -STA -Command "Add-Type -AssemblyName System.Windows.Forms; $top = New-Object System.Windows.Forms.Form -Property @{ TopMost = $true }; $d = New-Object System.Windows.Forms.FolderBrowserDialog; $d.Description = 'Pilih folder project tempat Anda memakai Claude Code'; if ($d.ShowDialog($top) -ne 'OK') { exit 1 }; [IO.File]::WriteAllText($env:OHQ_FILE, $d.SelectedPath + [Environment]::NewLine); exit 0"
if errorlevel 1 goto cancelled
set "OHQ_PROJECT="
set /p "OHQ_PROJECT=" < "%OHQ_FILE%"
if not defined OHQ_PROJECT goto cancelled

:run
cd /d "%OHQ_PROJECT%"
if errorlevel 1 goto nofolder
echo.
echo Kantor dibuka di browser: %OHQ_URL%
echo Biarkan jendela ini terbuka. Tutup jendela ini untuk mematikan kantor.
echo.
rem buka browser begitu server siap (maksimal sekitar 20 detik)
start "" /b powershell -NoProfile -Command "foreach ($i in 1..40) { try { $r = Invoke-RestMethod -TimeoutSec 2 ($env:OHQ_URL + '/api/ping'); if ($r.app -eq 'kantor-agent') { Start-Process $env:OHQ_URL; exit } } catch { }; Start-Sleep -Milliseconds 500 }"
node "%OHQ_SERVER%"
echo.
echo Kantor berhenti. Kalau ada pesan error di atas, salin dan kirimkan ke Claude.
pause
exit /b

:running
echo Kantor sudah berjalan, membuka browser...
echo Untuk ganti folder, tutup dulu jendela Overthinking HQ yang lama.
start "" "%OHQ_URL%"
timeout /t 4 >nul
exit /b

:nonode
echo Node belum terpasang. Pasang versi LTS dari https://nodejs.org lalu coba lagi.
pause
exit /b 1

:nodownload
echo Unduhan gagal. Periksa koneksi internet lalu coba lagi.
pause
exit /b 1

:nofolder
echo Folder tidak bisa dibuka: "%OHQ_PROJECT%"
pause
exit /b 1

:cancelled
echo Belum ada folder yang dipilih.
pause
exit /b 1
