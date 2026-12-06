
@echo off
title SmartClass AI Launcher
cd /d "%~dp0"

echo Starting SmartClass AI...
echo.

echo Starting Backend...
start "SmartClass AI Backend" cmd /k backend\.venv\Scripts\python.exe -m uvicorn backend.main:app --reload

timeout /t 5 /nobreak >nul

echo Starting Frontend...
start "SmartClass AI Frontend" /D "%~dp0frontend" cmd /k npm.cmd run dev

timeout /t 5 /nobreak >nul

echo Opening Dashboard...
start "" "http://localhost:5173/"

exit