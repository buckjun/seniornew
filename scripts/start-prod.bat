@echo off
echo 🏭 Senior Re-employment Platform 프로덕션 환경 시작
echo =====================================
echo.

REM 빌드 실행
echo 프로덕션 빌드 중...
call npm run build
if errorlevel 1 (
    echo ❌ 빌드 실패!
    pause
    exit /b 1
)

echo.
echo ✅ 빌드 완료!
echo.

REM 프로덕션 서버 시작
echo 프로덕션 서버 시작 중...
start "Production API" cmd /k "npm run start"

REM 정적 파일 서버 시작
echo 정적 파일 서버 시작 중...
start "Static Server" cmd /k "npm run serve"

echo.
echo ✅ 프로덕션 환경이 시작되었습니다!
echo.
echo 📍 서비스 접속 정보:
echo    • 웹사이트: http://localhost:3000
echo    • API 서버: http://localhost:5009
echo.
pause
