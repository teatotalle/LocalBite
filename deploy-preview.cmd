@echo off
setlocal
cd /d "%~dp0"

if not exist ".netlify\state.json" (
  echo LocalBite is not linked to a Netlify site yet.
  echo.
  echo First run these commands from this folder:
  echo   npx netlify-cli login
  echo   npx netlify-cli init
  echo Complete the browser sign-in and choose or create the LocalBite site.
  echo Then run this file again.
  pause
  exit /b 1
)

echo Building the LocalBite web preview...
cd mobile
call npx expo export -p web
if errorlevel 1 (
  echo.
  echo Build failed. Nothing was deployed.
  pause
  exit /b 1
)
cd ..

echo.
echo Uploading the built website to a Netlify draft preview...
call npx netlify-cli deploy --dir mobile/dist
if errorlevel 1 (
  echo.
  echo Netlify deployment failed.
  pause
  exit /b 1
)
echo.
echo Draft preview deployed. Review it before publishing to production.
pause
