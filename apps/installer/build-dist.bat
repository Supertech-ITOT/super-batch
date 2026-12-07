```bat
@echo off
setlocal

title SuperBatch - Build Distribution

REM ============================================================
REM PATHS
REM ============================================================

set "ROOT=%~dp0.."
set "DIST=%~dp0dist"

set "FRONTEND=%ROOT%\frontend"
set "DESKTOP=%ROOT%\desktop"

echo.
echo ==========================================
echo       SuperBatch Distribution Build
echo ==========================================
echo.


REM ============================================================
REM CLEAN DIST
REM ============================================================

echo [1/4] Cleaning dist...

if exist "%DIST%" rmdir /s /q "%DIST%"

for %%S in (backend gateway acquisition frontend desktop) do (
    mkdir "%DIST%\%%S"
)

echo Done.
echo.


REM ============================================================
REM SPRING BOOT SERVICES
REM ============================================================

echo [2/4] Building Spring Boot Services...

for %%S in (backend gateway acquisition) do (

    echo.
    echo Building %%S...

    cd /d "%ROOT%\%%S"

    call mvnw.cmd clean package -DskipTests

    if errorlevel 1 (
        echo ERROR: %%S build failed.
        pause
        exit /b 1
    )

    call :CopyService %%S

    if errorlevel 1 (
        pause
        exit /b 1
    )
)

echo.
echo All Spring Boot services copied successfully.
echo.


REM ============================================================
REM FRONTEND
REM ============================================================

echo [3/4] Building Frontend...

cd /d "%FRONTEND%"

call npm run build

if errorlevel 1 (
    echo ERROR: Frontend build failed.
    pause
    exit /b 1
)

if not exist ".next\standalone" (
    echo ERROR: .next\standalone not found.
    pause
    exit /b 1
)

robocopy ".next\standalone" "%DIST%\frontend" /E >nul

if errorlevel 8 (
    echo ERROR: Failed to copy standalone.
    pause
    exit /b 1
)

robocopy ".next\static" "%DIST%\frontend\.next\static" /E >nul

if errorlevel 8 (
    echo ERROR: Failed to copy static files.
    pause
    exit /b 1
)

if exist "public" (
    robocopy "public" "%DIST%\frontend\public" /E >nul

    if errorlevel 8 (
        echo ERROR: Failed to copy public folder.
        pause
        exit /b 1
    )
)

echo Frontend copied successfully.
echo.


REM ============================================================
REM DESKTOP / ELECTRON
REM ============================================================

echo [4/4] Building Desktop...

cd /d "%DESKTOP%"

call npm run dist

if errorlevel 1 (
    echo ERROR: Desktop build failed.
    pause
    exit /b 1
)

if not exist "release\win-unpacked" (
    echo ERROR: release\win-unpacked not found.
    pause
    exit /b 1
)

robocopy "release\win-unpacked" "%DIST%\desktop" /E >nul

if errorlevel 8 (
    echo ERROR: Failed to copy Desktop.
    pause
    exit /b 1
)

echo Desktop copied successfully.
echo.


REM ============================================================
REM BUILD COMPLETED
REM ============================================================

echo.
echo ==========================================
echo       BUILD SUCCESSFUL
echo ==========================================
echo.

echo Backend:
echo   %DIST%\backend

echo.
echo Gateway:
echo   %DIST%\gateway

echo.
echo Acquisition:
echo   %DIST%\acquisition

echo.
echo Frontend:
echo   %DIST%\frontend

echo.
echo Desktop:
echo   %DIST%\desktop

echo.
echo Distribution ready:
echo   %DIST%

echo.
pause
exit /b 0


REM ============================================================
REM SPRING BOOT SERVICE COPY SUBROUTINE
REM ============================================================

:CopyService

set "JAR="

for /f "delims=" %%F in ('dir /b /a-d "%ROOT%\%1\target\*.jar" 2^>nul ^| findstr /v /i "\.original\.jar$"') do (
    if not defined JAR set "JAR=%%F"
)

if not defined JAR (
    echo ERROR: %1 JAR not found.
    exit /b 1
)

copy /y "%ROOT%\%1\target\%JAR%" "%DIST%\%1\superbatch-%1.jar" >nul

if errorlevel 1 (
    echo ERROR: Failed to copy %1 JAR.
    exit /b 1
)

if not exist "%ROOT%\%1\src\main\resources\application.properties" (
    echo ERROR: %1 application.properties not found.
    exit /b 1
)

copy /y "%ROOT%\%1\src\main\resources\application.properties" "%DIST%\%1\application.properties" >nul

if errorlevel 1 (
    echo ERROR: Failed to copy %1 application.properties.
    exit /b 1
)

echo %1 copied successfully.

exit /b 0
```