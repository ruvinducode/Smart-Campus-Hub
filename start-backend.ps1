# Start Smart Campus Hub Backend
# Sets H2 profile and runs Spring Boot

Write-Host "Starting Backend with H2 Profile..." -ForegroundColor Green
Write-Host "Backend URL: http://localhost:8080" -ForegroundColor Cyan
Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Yellow
Write-Host ""

cd "$PSScriptRoot\backend"
$env:SPRING_PROFILES_ACTIVE = "h2"

mvn spring-boot:run

# Keep window open after completion
Read-Host "Press Enter to exit"
