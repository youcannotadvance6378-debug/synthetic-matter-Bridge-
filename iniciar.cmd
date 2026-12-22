@echo off
cd /d "%~dp0"
where node >nul 2>nul && (node server\main.js %*) || ("%ProgramFiles%\nodejs\node.exe" server\main.js %*)
pause
