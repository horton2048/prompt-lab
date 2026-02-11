@echo off
chcp 65001 >nul
cd /d "%~dp0"

echo ==========================================
echo   Prompt-Lab 本地服务器启动工具
echo ==========================================
echo.

REM Step 1: 自动打包组件
echo [1/2] 正在打包组件文件...
python bundle.py
if errorlevel 1 (
    echo [ERROR] 打包失败！请检查组件文件
    pause
    exit /b 1
)
echo [OK] 组件打包完成
echo.

REM Step 2: 检查端口占用
echo [2/2] 检查端口 8888...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :8888') do (
    echo   清理端口占用: PID %%a
    taskkill /F /PID %%a >nul 2>&1
)
timeout /t 1 >nul

REM Step 3: 启动服务器
echo.
echo ==========================================
echo   服务器启动成功！
echo ==========================================
echo.
echo   访问地址: http://localhost:8888
echo   按 Ctrl+C 停止服务器
echo.
echo ==========================================
echo.

python server.py

pause
