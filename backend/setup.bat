@echo off
echo ================================
echo  AgendaJá - Setup do Backend
echo ================================
echo.

echo [1/4] Instalando dependencias...
call npm install
if %errorlevel% neq 0 (
    echo ERRO ao instalar dependencias!
    pause
    exit /b 1
)

echo.
echo [2/4] Gerando cliente Prisma...
call npx prisma generate
if %errorlevel% neq 0 (
    echo ERRO ao gerar cliente Prisma!
    pause
    exit /b 1
)

echo.
echo [3/4] Criando banco de dados...
call npx prisma db push
if %errorlevel% neq 0 (
    echo ERRO ao criar banco de dados!
    pause
    exit /b 1
)

echo.
echo [4/4] Populando dados iniciais...
call node prisma/seed.js
if %errorlevel% neq 0 (
    echo ERRO ao popular banco de dados!
    pause
    exit /b 1
)

echo.
echo ================================
echo  Setup concluido com sucesso!
echo ================================
echo.
echo Para iniciar o servidor:
echo   npm run dev
echo.
echo Login: admin@agendaja.com
echo Senha: Admin@123
echo.
pause
