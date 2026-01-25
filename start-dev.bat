@echo off
cd /d %~dp0

echo.
echo ========================================
echo   SaaS Factory - Iniciando entorno
echo ========================================
echo.

:: Iniciar Backend minimizado
echo Iniciando Backend (.NET)...
start /min "Backend" cmd /c "cd /d %~dp0backend\src\SaasFactory.API && dotnet run"

:: Iniciar Frontend minimizado
echo Iniciando Frontend (Angular)...
start /min "Frontend" cmd /c "cd /d %~dp0frontend && npm start"

echo.
echo ========================================
echo   SERVICIOS INICIADOS (minimizados)
echo ========================================
echo.
echo   Backend API:  http://localhost:5146
echo   Swagger:      http://localhost:5146/swagger
echo   Frontend:     http://localhost:4200
echo.
echo ========================================
echo.

:: Abrir Claude Code en esta terminal
claude
