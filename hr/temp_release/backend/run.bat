@echo off
REM HR Backend Startup Script for Windows

echo Starting HR Attendance Dashboard Backend...
echo.

REM Check if .env exists
if not exist .env (
    echo Creating .env file from .env.example...
    copy .env.example .env
    echo .env file created. You can customize it if needed.
    echo.
)

REM Check if dependencies are installed
echo Checking Python dependencies...
pip show django >nul 2>&1
if errorlevel 1 (
    echo Installing dependencies...
    pip install -r requirements.txt
    echo Dependencies installed.
    echo.
) else (
    echo Dependencies already installed.
    echo.
)

REM Start the server
echo Starting Django server on http://localhost:8000
echo API Documentation: http://localhost:8000/api/v1/
echo.
echo Default credentials:
echo   Username: admin
echo   Password: admin123
echo.
echo Press Ctrl+C to stop the server
echo ========================================
echo.

python manage.py runserver 8000
