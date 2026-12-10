@echo off
title Sentinel NIDS Platform
cd /d "%~dp0"
echo [1/2] Starting Sentinel AI Engine...
start "" cmd /c "timeout /t 4 /nobreak >nul && start http://127.0.0.1:8000"
echo [2/2] Running Uvicorn Server...
python -m uvicorn nootbook.app.api:app --host 127.0.0.1 --port 8000
pause