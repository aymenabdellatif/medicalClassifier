@echo off
echo ============================================
echo    MedVision AI - Demarrage
echo    Hackathon Honoris
echo ============================================
echo.

echo [1/2] Demarrage du Backend (port 5000)...
start cmd /k "cd backend && npm install && npm start"

timeout /t 3 /nobreak > nul

echo [2/2] Demarrage du Frontend (port 5173)...
start cmd /k "cd frontend && npm install && npm run dev"

echo.
echo ============================================
echo  Application disponible sur :
echo  http://localhost:5173
echo ============================================
echo.
pause
