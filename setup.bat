@echo off
echo.
echo ==========================================
echo  MOTRIX - Node.js Version Setup
echo ==========================================
echo.

:: Initial dialogue: what version does the user want?
set /p NODE_VERSION="Node version (20/24, Enter=20): "

if "%NODE_VERSION%"=="" set NODE_VERSION=20

if /i "%NODE_VERSION%"=="20" goto :node20

if /i "%NODE_VERSION%"=="24" goto :node24

echo.
echo Invalid option: %NODE_VERSION%
echo Using default: Node 20
goto :node20

:node20
echo.
echo == Configuring Node.js 20.x ==
echo.

:: Try to use nvm if available
if exist "%USERPROFILE%\.nvm\nvm.sh" (
    call "%USERPROFILE%\.nvm\nvm.sh" use 20
) else if exist "%USERPROFILE%\AppData\Roaming\nvm\settings.txt" (
    call %APPDATA%\nvm\nvm.bat use 20
) else (
    echo.
    echo nvm not found automatically.
    echo Using currently installed Node version.
)

:: Verify and show version
for /f "tokens=*" %%v in ('node --version') do set CURRENT_VER=%%v

echo.
echo Current Node version: %CURRENT_VER%
echo.
echo == Environment ready for MOTRIX (Node 20) ==
echo.
echo To switch to Node 24 later, run: setup.bat and type "24"
echo.
pause
exit /b

:node24
echo.
echo == Configuring Node.js 24.x ==
echo.
echo ⚠️  WARNING: Node 24 not compatible with better-sqlite3 11.10.0
echo This is for local tests only, not Render deployment.
echo.
set /p CONFIRM="Do you really want Node 24? (Y/N): "

if /i "%CONFIRM%"=="Y" (
    if exist "%USERPROFILE%\.nvm\nvm.sh" (
        call "%USERPROFILE%\.nvm\nvm.sh" use 24
    ) else (
        echo nvm not found.
    )
    for /f "tokens=*" %%v in ('node --version') do set CURRENT_VER=%%v
    echo.
    echo Current Node version: %CURRENT_VER%
    echo.
    echo Node 24 configured
    echo ⚠️  Remember: better-sqlite3 11.10.0 requires Node 20 LTS
    echo Render will use Node 20 automatically.
) else (
    echo.
    echo Cancelled. Using Node 20.
)

goto :node20

pause