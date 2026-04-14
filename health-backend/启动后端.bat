@echo off
chcp 65001 >nul
echo =====================================
echo   健康守护小程序后端服务
echo =====================================
echo.

cd /d "%~dp0"

:: 检查 Node.js 是否安装
node --version >nul 2>&1
if errorlevel 1 (
    echo [错误] 未检测到 Node.js，请先安装
    echo 下载地址: https://nodejs.org/
    pause
    exit /b 1
)

:: 检查依赖是否安装
if not exist "node_modules" (
    echo [提示] 正在安装依赖...
    call npm install
    if errorlevel 1 (
        echo [错误] 依赖安装失败
        pause
        exit /b 1
    )
)

echo [启动] 后端服务运行于 http://127.0.0.1:3000
echo [提示] 关闭此窗口即可停止服务
echo.
node server.js

pause
