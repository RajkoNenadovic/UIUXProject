@echo off
setlocal
cd /d "%~dp0"
title Plain Language Layer - start
echo.
echo === Plain Language Layer: setup and start ===
echo.

where node >nul 2>nul
if errorlevel 1 goto :nonode

for /f "tokens=1 delims=v." %%a in ('node -v') do set NODEMAJOR=%%a
echo Node major version: %NODEMAJOR%
if "%NODEMAJOR%"=="22" goto :nodeok
if "%NODEMAJOR%"=="24" goto :nodeok
goto :badnode

:nodeok
if not exist ".env" copy ".env.example" ".env" >nul

rem 1. Server packages (the database package needs a matching Node version)
pushd server
node -e "new (require('better-sqlite3'))(':memory:')" >nul 2>nul
set SQLOK=%errorlevel%
popd
if "%SQLOK%"=="0" goto :serverok
echo Installing server packages (this can take a minute)...
if exist server\node_modules rmdir /s /q server\node_modules
call npm install --prefix server
if errorlevel 1 goto :fail
pushd server
node -e "new (require('better-sqlite3'))(':memory:')" >nul 2>nul
set SQLOK=%errorlevel%
popd
if not "%SQLOK%"=="0" goto :sqlfail
:serverok

rem 2. Client packages and the root helper
if not exist "client\node_modules\vite" (
  echo Installing client packages...
  call npm install --prefix client
  if errorlevel 1 goto :fail
)
if not exist "node_modules\concurrently" (
  echo Installing the start helper...
  call npm install
  if errorlevel 1 goto :fail
)

rem 3. Database (safe to run again: it never duplicates the sample data)
call npm run db:init
if errorlevel 1 goto :fail
call npm run db:seed
if errorlevel 1 goto :fail

echo.
echo Starting. The browser opens in a few seconds at http://localhost:5173
echo Close this window (or press Ctrl+C) to stop the app.
echo.
start "" cmd /c "timeout /t 8 >nul & start http://localhost:5173"
call npm run dev
goto :end

:nonode
echo Node.js is not installed.
echo Install Node 22 LTS from https://nodejs.org/en/download/archive/v22 , then close this window and run this file again.
goto :end

:badnode
echo This project needs Node 22 (or 24). You have Node %NODEMAJOR%, and its database package cannot be installed on it.
echo Install Node 22 LTS from https://nodejs.org/en/download/archive/v22
echo (uninstall the newer Node first), then close this window and run this file again.
goto :end

:sqlfail
echo The database package still does not load. Send me a screenshot of this window.
goto :end

:fail
echo.
echo Something failed. Scroll up to see which step, and send me a screenshot of this window.

:end
echo.
pause
