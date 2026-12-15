@echo off
cd /d "%~dp0"
node studio/launch.mjs
if errorlevel 1 pause
