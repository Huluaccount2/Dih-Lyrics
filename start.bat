@echo off
setlocal
cd /d "%~dp0"

if not exist "%~dp0start.ps1" (
    echo Could not find start.ps1 next to this launcher.
    pause
    exit /b 1
)

set "DIHLYRICS_POWERSHELL=%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe"
where pwsh.exe >nul 2>nul
if not errorlevel 1 set "DIHLYRICS_POWERSHELL=pwsh.exe"

where wt.exe >nul 2>nul
if errorlevel 1 goto fallback

rem A named new window is reliable even when no Windows Terminal window exists yet.
wt.exe -w new new-tab --title "dihlyrics" "%DIHLYRICS_POWERSHELL%" -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0start.ps1"
if not errorlevel 1 exit /b 0

:fallback
echo Windows Terminal could not start. Using PowerShell directly...
"%DIHLYRICS_POWERSHELL%" -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0start.ps1"
if not errorlevel 1 exit /b 0

echo.
echo dihlyrics could not be started. Review the error above.
pause
exit /b 1
