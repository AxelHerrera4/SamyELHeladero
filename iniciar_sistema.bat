@echo off
echo ===================================
echo  SAMY EL HELADERO - SISTEMA INICIO
echo ===================================
echo.

echo Verificando dependencias...
echo.

REM Verificar si Node.js está instalado
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js no está instalado
    echo Por favor instala Node.js desde: https://nodejs.org/
    pause
    exit /b 1
)

echo Node.js: OK
echo.

REM Verificar si PostgreSQL está corriendo
pg_isready >nul 2>&1
if %errorlevel% neq 0 (
    echo ADVERTENCIA: PostgreSQL no está corriendo o no está disponible
    echo Asegúrate de que PostgreSQL esté instalado y ejecutándose
    echo.
)

echo Iniciando Backend...
start "Backend - Samy El Heladero" cmd /k "cd /d %~dp0backend && npm run dev"

echo Esperando 5 segundos para que el backend inicie...
timeout /t 5 /nobreak >nul

echo Iniciando Frontend...
start "Frontend - Samy El Heladero" cmd /k "cd /d %~dp0frontend && npm start"

echo.
echo ¡Listo! El sistema se está iniciando...
echo.
echo Backend: http://localhost:5000
echo Frontend: http://localhost:3000
echo.
echo Presiona cualquier tecla para cerrar esta ventana...
pause >nul
