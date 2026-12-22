
@echo off
setlocal EnableExtensions

title SuperBatch - Development Environment Setup

echo.
echo ==========================================
echo     SUPERBATCH DEVELOPMENT ENVIRONMENT
echo ==========================================
echo.

:: Check Administrator privileges
net session >nul 2>&1
if errorlevel 1 (
    echo ERROR: Please run this file as Administrator.
    pause
    exit /b 1
)

:: Configure development environment
powershell.exe -NoProfile -ExecutionPolicy Bypass -Command ^
"$ErrorActionPreference = 'Stop'; ^
$envVars = @{ ^
'DB_URL' = 'jdbc:postgresql://localhost:5432/superbatch'; ^
'DB_USERNAME' = 'postgres'; ^
'DB_PASSWORD' = 'root'; ^
'JWT_EXP' = '86400000'; ^
'LICENSE_SERVER_URL' = 'http://localhost:8081'; ^
'LICENSE_PUBLIC_KEY' = 'MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAnrAnCKRTPo37G6zCXFZj86BIq//bkP3PpMqXGf16seps5wzkXGCvoYxvdhbQTVd5Etf7CSis3BIfOpXTity/24Ei9TitEThVjNxoauc9fAXGbh07zWaFBhg2bz2rgwFlL3wyYPx2LbrLyR6J5lBUuvpZEm7LVvoQysB9iYc5lVXofVdyE2zEgXO2o2vuxXqlbKj8pPJnpLgRRTcfg8L3VYHG/+vYIwA+g2WYUw/x9aLtKhSUVVeP3qoizzGwiJCfp3QxY6nT7CMzT2ssPMD6wygemadn3sKQ+dofIEyeHvEV9Y3W201TGvepvMKJeFuMdXSC3SbhLuP5Hj+edDMrlwIDAQAB'; ^
'CORS_ALLOWED_ORIGINS' = 'http://127.0.0.1:3030,http://localhost:3030'; ^
'LOG_DIR' = 'C:/ProgramData/Supertech/SuperBatch/logs' ^
}; ^
foreach ($item in $envVars.GetEnumerator()) { ^
[Environment]::SetEnvironmentVariable($item.Key, $item.Value, 'Machine'); ^
}; ^
$rng = [Security.Cryptography.RandomNumberGenerator]::Create(); ^
try { ^
foreach ($name in @('JWT_SECRET','OPCUA_ENCRYPTION_SECRET','GATEWAY_INTERNAL_SECRET')) { ^
$bytes = New-Object byte[] 32; ^
$rng.GetBytes($bytes); ^
$secret = [Convert]::ToBase64String($bytes); ^
[Environment]::SetEnvironmentVariable($name, $secret, 'Machine'); ^
} ^
} finally { $rng.Dispose() }; ^
Write-Host 'Development environment configured successfully.'"

if errorlevel 1 (
    echo.
    echo ERROR: Environment setup failed.
    pause
    exit /b 1
)

echo.
echo ==========================================
echo  DEVELOPMENT ENVIRONMENT CONFIGURED
echo ==========================================
echo.
echo Database    : PostgreSQL - superbatch
echo Username    : postgres
echo License     : localhost:8081
echo JWT Expiry  : 86400000 ms
echo.
echo Security secrets generated successfully.
echo.
echo Restart your backend applications.
echo ==========================================

pause
endlocal
