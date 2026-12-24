@echo off
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0start-word-memory.ps1"
if errorlevel 1 pause
