@echo off
cd /d "%~dp0"
where npm >nul 2>nul || (echo Node.js/npm is required. Install Node.js 22.13+ first.& exit /b 1)
call npm install || exit /b 1
call npm run android:prepare || exit /b 1
echo.
echo Ready: open the android folder in Android Studio.
