@echo off
REM Nayer Nader was coding here
REM SVP Abo El-Dardaa Marks Portal  |  (c) 2026 Nayer Nader
title SVP - Create an Excel template
cd /d "%~dp0tools"
where node >nul 2>nul || ( echo Install Node.js first: https://nodejs.org & pause & exit /b 1 )
if not exist "node_modules\exceljs\package.json" ( echo Run import-data.bat once first to install the packages. & pause & exit /b 1 )
echo.
set /p st="  Stage (primary / preparatory): "
set /p gr="  Grade (1-6): "
node make-template.js %st% %gr%
if not errorlevel 1 start "" "%~dp0templates"
pause
