@echo off
title Sentinel NIDS Platform
color 0A

echo ========================================================
echo    STARTING SENTINEL NIDS PLATFORM (AI + FRONTEND)
echo ========================================================
echo.

:: 1. Start FastAPI AI Backend in a separate background window
echo [1/3] Starting Sentinel AI Engine (Port 8000)...
start "Sentinel AI Backend" cmd /k "cd /d "%~dp0nootbook" && python -m uvicorn app.api:app --host 127.0.0.1 --port 8000"

:: Wait 3 seconds for the XGBoost model and SHAP explainer to load
timeout /t 3 /nobreak >nul

:: 2. Start Frontend Web Server in a separate background window
echo [2/3] Starting Sentinel Web Interface (Port 3000)...
start "Sentinel Frontend" cmd /k "cd /d "%~dp0sentinel" && python -m http.server 3000"

:: Wait 2 seconds then open the browser automatically
timeout /t 2 /nobreak >nul

:: 3. Launch Sentinel in Default Browser
echo [3/3] Opening Sentinel Dashboard in Browser...
start http://127.0.0.1:3000

echo.
echo [SUCCESS] Both AI Backend (8000) and Frontend (3000) are running!
echo Keep the two black server windows open while using the system.
pause