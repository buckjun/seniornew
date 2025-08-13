@echo off
chcp 65001 >nul
echo 🚀 Senior Re-employment Platform Development Environment
echo =====================================
echo.

REM Kill existing processes
echo Cleaning up existing processes...
taskkill /f /im node.exe >nul 2>&1
timeout /t 2 >nul

REM Start API Server
echo Starting API Server... (Port: 5009)
start "API Server" cmd /k "cd /d "%~dp0\..\server" && npx tsx index.ts"

REM Wait a moment
timeout /t 3 >nul

REM Start Client
echo Starting Client... (Port: 5175)
start "Client Server" cmd /k "cd /d "%~dp0\.." && npm run dev:client"

REM Wait a moment
timeout /t 2 >nul

echo.
echo ✅ All services started successfully!
echo.
echo 📍 Service Access Information:
echo    • Client: http://localhost:5175
echo    • API Server: http://localhost:5009
echo    • Health Check: http://localhost:5009/api/health
echo.
echo 🌐 Open http://localhost:5175 in your browser
echo.
echo Press Ctrl+C in each console window to stop services
pause
