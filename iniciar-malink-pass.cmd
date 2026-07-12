@echo off
cd /d "%~dp0"
cls
echo Iniciando Malink Pass...
echo.
echo IMPORTANTE:
echo Deja esta ventana abierta mientras uses la app.
echo.
echo Cuando veas "Local: http://localhost:3000", abre:
echo http://localhost:3000/login
echo.
"C:\Program Files\nodejs\node.exe" ".\node_modules\next\dist\bin\next" dev -p 3000
pause
