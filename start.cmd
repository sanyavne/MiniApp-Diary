@echo off
setlocal
cd /d "%~dp0" || exit /b 1
set "PATH=%CD%\.tools;%PATH%"
if not exist ".tools\npm.cmd" goto missing
if not exist "node_modules\.bin\vite.cmd" (
  call ".tools\npm.cmd" ci
  if errorlevel 1 goto failed
)
call ".tools\npm.cmd" run dev -- --open
if errorlevel 1 goto failed
exit /b 0

:missing
echo Local npm missing. See README.md for manual setup.
:failed
pause
exit /b 1
