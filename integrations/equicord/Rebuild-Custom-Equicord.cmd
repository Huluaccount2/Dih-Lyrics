@echo off
cd /d "%~dp0"
if not defined EQUICORD_SOURCE set /p "EQUICORD_SOURCE=Full path to your Equicord source checkout: "
if not defined EQUICORD_SOURCE goto done
node manage.mjs restore
if errorlevel 1 goto done
node manage.mjs build
:done
pause
