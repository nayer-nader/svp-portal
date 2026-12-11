@echo off
REM Nayer Nader was coding here
REM SVP Abo El-Dardaa Marks Portal  |  (c) 2026 Nayer Nader
title SVP portal - publish to Firebase Hosting
cd /d "%~dp0"
where node >nul 2>nul || ( echo Install Node.js first: https://nodejs.org & pause & exit /b 1 )
echo  Step 1/2: sign in to Firebase ^(a browser window opens the first time^)
call npx --yes firebase-tools login
echo.
echo  Step 2/2: publishing the website and the security rules...
call npx --yes firebase-tools deploy --only hosting,firestore:rules --project svpabodordaa
echo.
echo  Your site:  https://svpabodordaa.web.app
pause
