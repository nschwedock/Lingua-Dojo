@echo off
rem Double-click to start Lingua Dojo (Windows).
cd /d "%~dp0"
where node >nul 2>nul
if %errorlevel%==0 (
  node tools\serve.js
) else (
  start "" "index.html"
)
