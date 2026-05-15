$env:Path = [System.Environment]::GetEnvironmentVariable('Path','Machine') + ';' + [System.Environment]::GetEnvironmentVariable('Path','User')
$env:REACT_NATIVE_PACKAGER_HOSTNAME = '192.168.0.4'
Set-Location 'd:\CLAUDE\MyApp'

Write-Host ""
Write-Host "  ============================================" -ForegroundColor Cyan
Write-Host "   STOP SMOKING APP — Phone Setup" -ForegroundColor Cyan
Write-Host "  ============================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "  Step 1: Make sure your iPhone is on the" -ForegroundColor Yellow
Write-Host "          same Wi-Fi as this PC" -ForegroundColor Yellow
Write-Host ""
Write-Host "  Step 2: Scan the QR code below with your" -ForegroundColor Yellow
Write-Host "          iPhone Camera app" -ForegroundColor Yellow
Write-Host ""
Write-Host "  Step 3: Tap the notification to open in" -ForegroundColor Yellow
Write-Host "          Expo Go" -ForegroundColor Yellow
Write-Host ""
Write-Host "  ---- QR CODE (exp://192.168.0.4:8081) -----" -ForegroundColor Green
Write-Host ""

node -e "require('qrcode-terminal').generate('exp://192.168.0.4:8081', {small: false})"

Write-Host ""
Write-Host "  If the QR doesn't work, open Expo Go and" -ForegroundColor Gray
Write-Host "  tap 'Enter URL manually', then type:" -ForegroundColor Gray
Write-Host "  exp://192.168.0.4:8081" -ForegroundColor White
Write-Host ""
Write-Host "  Starting Metro Bundler now..." -ForegroundColor Cyan
Write-Host "  ============================================" -ForegroundColor Cyan
Write-Host ""

npx expo start --lan
