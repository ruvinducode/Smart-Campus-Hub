@echo off
start "Smart Campus Backend" cmd /k run-backend.bat
start "Smart Campus Frontend" cmd /k run-frontend.bat
echo Both services are starting in separate windows.
pause
