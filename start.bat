@echo off
title PriceTracker - Starting...
color 0A
echo.
echo  ==========================================
echo   PriceTracker.in - Auto Startup
echo  ==========================================
echo.

python --version >nul 2>&1
if errorlevel 1 (
    echo  Python not found! Install from python.org (tick "Add Python to PATH")
    pause
    exit /b 1
)
echo  Python found.

cd /d "%~dp0backend"

echo.
echo  Installing required packages... (1-2 min on first run)
echo.
pip install -r requirements.txt --quiet

echo.
echo  Setting up browser for Flipkart/Myntra/AJIO scraping...
echo  (Downloads ~150MB on first run - only once!)
python -m playwright install chromium
echo  Browser ready.

echo.
findstr /C:"your-gmail@gmail.com" .env >nul 2>&1
if not errorlevel 1 (
    echo  WARNING: Open backend\.env and fill GMAIL_USER and GMAIL_APP_PASSWORD
    echo  Email alerts will not work without this. Press any key to continue...
    pause >nul
)

echo.
echo  Opening browser in 3 seconds...
timeout /t 3 >nul
start "" "http://localhost:5000"

echo.
echo  ==========================================
echo   App running at: http://localhost:5000
echo   DO NOT close this window!
echo   Press CTRL+C to stop
echo  ==========================================
echo.

python app.py

echo.
echo  Server stopped. See error above.
pause
