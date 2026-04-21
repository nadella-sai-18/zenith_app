@echo off
echo ========================================================
echo 🚗 Zenith Motors: Launching Local Environment...
echo ========================================================
echo.
echo [1/2] Starting Python-based local server on port 8000...
echo Note: This bypasses CORS for local component loading.
echo.
start http://localhost:8000
py -m http.server 8000
pause
