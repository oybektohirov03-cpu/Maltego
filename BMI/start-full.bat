@echo off
cd /d "%~dp0backend"
if not exist ".env" copy ".env.example" ".env" >nul
set "NODE_EXE=node"
where node >nul 2>nul
if errorlevel 1 if exist "C:\Program Files\nodejs\node.exe" set "NODE_EXE=C:\Program Files\nodejs\node.exe"
"%NODE_EXE%" src\seed.js
"%NODE_EXE%" src\server.js
