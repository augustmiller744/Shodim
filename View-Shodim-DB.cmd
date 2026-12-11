@echo off
setlocal
cd /d "%~dp0" || exit /b 1
title Shodim - SQLite
chcp 65001 >nul
node scripts/view-db.mjs
pause
