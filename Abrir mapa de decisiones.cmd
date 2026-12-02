@echo off
cd /d "%~dp0"
if not exist node_modules call npm install
node scripts\editor.mjs
if errorlevel 1 pause
