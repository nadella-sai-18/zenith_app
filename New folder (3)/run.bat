@echo off
echo ========================================================
echo Starting Zenith Motors Local Server...
echo Setting up Python local mock server to bypass CORS issues.
echo ========================================================

start http://localhost:8000
python -m http.server 8000

echo Server stopped.
pause
