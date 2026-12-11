@echo off
REM Nayer Nader was coding here
REM SVP Abo El-Dardaa Marks Portal  |  (c) 2026 Nayer Nader
title SVP portal - local test server
cd /d "%~dp0tools"
where node >nul 2>nul || ( echo Install Node.js first: https://nodejs.org & pause & exit /b 1 )
start "" http://localhost:5000
node serve.js
pause
