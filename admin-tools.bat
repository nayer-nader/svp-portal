@echo off
REM Nayer Nader was coding here
REM SVP Abo El-Dardaa Marks Portal  |  (c) 2026 Nayer Nader
title SVP - Staff accounts and password help
setlocal EnableDelayedExpansion
cd /d "%~dp0tools"
where node >nul 2>nul || ( echo Install Node.js first: https://nodejs.org & pause & exit /b 1 )
if not exist "node_modules\firebase-admin\package.json" ( echo Run import-data.bat once first to install the packages. & pause & exit /b 1 )
if not exist serviceAccountKey.json (
  echo  Missing tools\serviceAccountKey.json - Firebase Console ^> Project settings ^> Service accounts ^> Generate new private key.
  pause & exit /b 1
)
:menu
cls
echo ==========================================================
echo    SVP Abo El-Dardaa  -  Staff accounts ^& password help
echo ==========================================================
echo    [1]  Create / upgrade a STAFF account (sees all students)
echo    [2]  Remove staff rights from an account
echo    [3]  List staff accounts
echo    [4]  Reset ONE student's password
echo    [5]  Exit
echo.
echo  (Tip: avoid the characters  %% " ^& ^< ^>  inside passwords here)
echo.
set /p c="  Choose 1-5: "
if "%c%"=="1" ( set /p em="  Staff e-mail: " & set /p pw="  Password (8+ characters): " & node admin-cli.js make-admin "!em!" "!pw!" & pause & goto menu )
if "%c%"=="2" ( set /p em="  Staff e-mail: " & node admin-cli.js revoke-admin "!em!" & pause & goto menu )
if "%c%"=="3" ( node admin-cli.js list-admins & pause & goto menu )
if "%c%"=="4" ( set /p un="  Student user name (e.g. 4Pr1A): " & set /p pw="  New password: " & node admin-cli.js reset-password "!un!" "!pw!" & pause & goto menu )
if "%c%"=="5" exit /b 0
goto menu
