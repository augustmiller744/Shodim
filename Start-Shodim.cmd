@echo off
setlocal
cd /d "%~dp0" || exit /b 1
title Shodim local server
set "NEXT_TELEMETRY_DISABLED=1"

where node.exe >nul 2>&1 || goto :missing_node
if not exist "node_modules\next\dist\bin\next" goto :missing_dependencies
node scripts/setup-local.mjs
if errorlevel 1 goto :failed

node scripts/setup-db.mjs
if errorlevel 1 goto :failed

echo Open http://127.0.0.1:3000 when Next.js says Ready.
echo Keep this window open while using Shodim.
node node_modules/next/dist/bin/next dev --webpack --hostname 127.0.0.1 --port 3000
if errorlevel 1 goto :failed
exit /b 0

:missing_node
echo Node.js is required. Install Node.js 24 LTS and run this file again.
goto :failed

:missing_dependencies
echo Run npm.cmd ci in this project folder, then run this file again.
goto :failed

:failed
echo Shodim stopped. Check the message above.
pause
exit /b 1
