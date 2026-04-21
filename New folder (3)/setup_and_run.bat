@echo off
echo ========================================================
echo Installing Node.js Modules for Zenith Motors...
echo ========================================================
call npm install

echo.
echo ========================================================
echo Starting Express Backend server!
echo ========================================================
start http://localhost:8000
npm start
pause
