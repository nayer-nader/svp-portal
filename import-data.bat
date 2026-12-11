@echo off
REM Nayer Nader was coding here
REM SVP Abo El-Dardaa Marks Portal  |  (c) 2026 Nayer Nader
title SVP - Import marks into Firebase
setlocal EnableDelayedExpansion
cd /d "%~dp0tools"

where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo  Node.js is not installed. Opening the download page - install the "LTS" version, then run this file again.
  start https://nodejs.org
  pause & exit /b 1
)
if not exist "node_modules\exceljs\package.json" goto install
if not exist "node_modules\firebase-admin\package.json" goto install
goto menu

:install
echo.
echo  Installing required packages (needs internet, about 1-2 minutes)...
echo.
call npm install --no-audit --no-fund
if errorlevel 1 (
  echo.
  echo  ============================================================
  echo   npm install FAILED. Read the error above, then try:
  echo     1. Check your internet connection
  echo     2. Delete the folder  tools\node_modules  and run this again
  echo     3. Install Node.js LTS (v22) from https://nodejs.org
  echo  ============================================================
  pause
  exit /b 1
)
if not exist "node_modules\exceljs\package.json" (
  echo  Packages are still missing after install. Please send me the text above.
  pause
  exit /b 1
)
echo.
echo  Packages installed OK.
pause

:menu
cls
echo ==========================================================
echo    SVP Abo El-Dardaa  -  Marks import tool
echo ==========================================================
echo   Excel files are read from:  %~dp0data
echo.
echo    [1]  CHECK only (dry run - nothing is sent to Firebase)
echo    [2]  IMPORT / UPDATE students and marks
echo    [3]  IMPORT and REMOVE students that are no longer in Excel
echo    [4]  Exit
echo    [5]  IMPORT and RESET every password back to the Excel value
echo.
set /p c="  Choose 1-4: "
if "%c%"=="1" ( node import-data.js --dry-run & pause & goto menu )
if "%c%"=="2" goto needkey
if "%c%"=="3" goto needkey
if "%c%"=="4" exit /b 0
if "%c%"=="5" goto needkey
goto menu

:needkey
if not exist serviceAccountKey.json (
  echo.
  echo  Missing file:  tools\serviceAccountKey.json
  echo  Firebase Console ^> Project settings ^> Service accounts ^> "Generate new private key"
  echo  Save the downloaded file as  tools\serviceAccountKey.json  and run again.
  start https://console.firebase.google.com/project/svpabodordaa/settings/serviceaccounts/adminsdk
  pause & goto menu
)
if "%c%"=="2" node import-data.js
if "%c%"=="3" node import-data.js --prune
if "%c%"=="5" node import-data.js --reset-passwords
pause
goto menu
