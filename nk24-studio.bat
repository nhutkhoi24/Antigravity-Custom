@echo off
setlocal
set "ROOT=%~dp0"
if "%ROOT:~-1%"=="\" set "ROOT=%ROOT:~0,-1%"
set "CLI=%ROOT%\target\release\nk24-studio.exe"

if not exist "%CLI%" (
  echo [nk24-studio] Building Rust release binaries...
  pushd "%ROOT%"
  cargo build --release
  if errorlevel 1 (
    popd
    exit /b 1
  )
  popd
)

if "%~1"=="" (
  "%CLI%" --root "%ROOT%" status
  exit /b %ERRORLEVEL%
)

"%CLI%" --root "%ROOT%" %*
exit /b %ERRORLEVEL%
