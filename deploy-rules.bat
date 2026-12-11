@echo off
REM Nayer Nader was coding here
REM SVP Abo El-Dardaa Marks Portal  |  (c) 2026 Nayer Nader
title SVP - publish the security rules only
cd /d "%~dp0"
where node >nul 2>nul || ( echo Install Node.js first: https://nodejs.org & pause & exit /b 1 )
echo  Publishing firestore.rules to Firebase (the website itself is hosted on GitHub Pages)...
call npx --yes firebase-tools login
call npx --yes firebase-tools deploy --only firestore:rules --project svpabodordaa
pause
