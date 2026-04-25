# Start Smart Campus Hub Frontend
# Runs React dev server on port 3000

Write-Host "Starting Frontend..." -ForegroundColor Green
Write-Host "Frontend URL: http://localhost:3000" -ForegroundColor Cyan
Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Yellow
Write-Host ""

cd "$PSScriptRoot\frontend"

npm start

# Keep window open after completion
Read-Host "Press Enter to exit"
