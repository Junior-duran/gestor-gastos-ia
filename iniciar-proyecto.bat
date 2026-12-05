@echo off
setlocal EnableExtensions
title Gestor de Gastos - Iniciar proyecto
cd /d "%~dp0"

echo ==========================================================
echo   Gestor de Gastos con IA - Iniciar proyecto
echo ==========================================================
echo.

rem ---------------------------------------------------------------
rem 1. Docker instalado
rem ---------------------------------------------------------------
where docker >nul 2>&1
if errorlevel 1 (
  echo [ERROR] Docker no esta instalado o no esta en el PATH.
  echo         Instala Docker Desktop: https://www.docker.com/products/docker-desktop/
  goto :fin_error
)

rem ---------------------------------------------------------------
rem 2. Docker Desktop abierto (si no, se abre y se espera)
rem ---------------------------------------------------------------
docker info >nul 2>&1
if not errorlevel 1 goto :docker_listo

echo Docker Desktop no esta abierto. Abriendolo...
set "DOCKER_EXE="
if exist "%LOCALAPPDATA%\Programs\DockerDesktop\Docker Desktop.exe" set "DOCKER_EXE=%LOCALAPPDATA%\Programs\DockerDesktop\Docker Desktop.exe"
if exist "%ProgramFiles%\Docker\Docker\Docker Desktop.exe" set "DOCKER_EXE=%ProgramFiles%\Docker\Docker\Docker Desktop.exe"
if not defined DOCKER_EXE (
  echo [ERROR] No encontre Docker Desktop. Abrelo manualmente y vuelve a ejecutar este archivo.
  goto :fin_error
)
start "" "%DOCKER_EXE%"

echo Esperando a que Docker este listo (puede tardar hasta 2 minutos)...
set /a INTENTOS=0
:esperar_docker
timeout /t 3 /nobreak >nul
docker info >nul 2>&1
if not errorlevel 1 goto :docker_listo
set /a INTENTOS+=1
if %INTENTOS% lss 40 goto :esperar_docker
echo [ERROR] Docker no respondio a tiempo. Revisa Docker Desktop y vuelve a intentarlo.
goto :fin_error

:docker_listo
echo [OK] Docker esta listo.
echo.

rem ---------------------------------------------------------------
rem 3. Archivo .env (solo se crea si no existe; nunca se sobrescribe)
rem ---------------------------------------------------------------
if exist ".env" goto :env_listo
if not exist ".env.example" (
  echo [ERROR] No existe .env.example en la carpeta del proyecto.
  goto :fin_error
)
echo Creando .env a partir de .env.example con un JWT_SECRET aleatorio...
copy /y ".env.example" ".env" >nul
powershell -NoProfile -ExecutionPolicy Bypass -Command "$b = New-Object byte[] 32; [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($b); $s = -join ($b | ForEach-Object { $_.ToString('x2') }); $p = (Resolve-Path '.env').Path; $t = [IO.File]::ReadAllText($p) -replace '(?m)^JWT_SECRET=[^\r\n]*', ('JWT_SECRET=' + $s); [IO.File]::WriteAllText($p, $t, (New-Object Text.UTF8Encoding $false))"
if errorlevel 1 (
  echo [ERROR] No se pudo generar el JWT_SECRET en .env.
  goto :fin_error
)

:env_listo
echo [OK] Archivo .env listo.
echo.

rem Puerto del frontend desde .env (por defecto 5173)
set "FRONTEND_PORT=5173"
for /f "tokens=1,* delims==" %%A in ('findstr /b /c:"FRONTEND_PORT=" ".env"') do set "FRONTEND_PORT=%%B"
set "APP_URL=http://localhost:%FRONTEND_PORT%"

rem ---------------------------------------------------------------
rem 4. Levantar base de datos, backend y frontend (sin Ollama)
rem ---------------------------------------------------------------
echo Construyendo y levantando los contenedores (db, backend, frontend)...
docker compose up --build -d db backend frontend
if errorlevel 1 (
  echo [ERROR] docker compose no pudo levantar los servicios. Revisa los mensajes de arriba.
  goto :fin_error
)
echo.

rem ---------------------------------------------------------------
rem 5. Esperar a que la API responda a traves del frontend
rem ---------------------------------------------------------------
echo Esperando a que la aplicacion responda en %APP_URL% ...
set /a INTENTOS=0
:esperar_app
set "HTTP_CODE="
for /f %%C in ('curl -s -o nul -w "%%{http_code}" "%APP_URL%/api/health" 2^>nul') do set "HTTP_CODE=%%C"
if "%HTTP_CODE%"=="200" goto :app_lista
set /a INTENTOS+=1
if %INTENTOS% geq 30 (
  echo [ERROR] La aplicacion no respondio. Revisa los registros con:
  echo         docker compose logs backend frontend
  goto :fin_error
)
timeout /t 2 /nobreak >nul
goto :esperar_app

:app_lista
echo [OK] La aplicacion esta funcionando.
echo.
docker compose ps
echo.
echo ==========================================================
echo   Aplicacion web:  %APP_URL%
echo   API:             http://localhost:4000/api/health
echo.
echo   Para detener el proyecto (sin borrar datos):
echo     docker compose down
echo ==========================================================
start "" "%APP_URL%"
echo.
pause
exit /b 0

:fin_error
echo.
pause
exit /b 1
