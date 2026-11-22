@echo off
setlocal
title Alcavo - Site05 local
pushd "%~dp0" || goto :falha_pasta

where node.exe >nul 2>&1 || goto :sem_node
where npm.cmd >nul 2>&1 || goto :sem_node
if not exist "node_modules\.bin\next.cmd" (
    echo Instalando as dependencias do Site05...
    call npm.cmd ci
    if errorlevel 1 goto :falha_dependencias
)

echo Preparando o Site05. O navegador abre quando estiver pronto.
echo Para encerrar a previa, feche esta janela.
call npm.cmd run fresh -- -Interativo
if errorlevel 1 goto :falha_previa
popd
exit /b 0

:sem_node
echo Node.js ou npm nao encontrado. Instale o Node.js 22 e abra este arquivo novamente.
goto :falha
:falha_dependencias
echo Nao foi possivel instalar as dependencias. Confira a conexao com a internet.
goto :falha
:falha_previa
echo Nao foi possivel abrir a previa local. Confira o erro acima.
:falha
popd
pause
exit /b 1
:falha_pasta
echo Nao foi possivel abrir a pasta do Site05.
pause
exit /b 1
