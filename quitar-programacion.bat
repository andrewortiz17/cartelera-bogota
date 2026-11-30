@echo off
REM Quita las actualizaciones automaticas programadas por programar-actualizacion.bat
schtasks /Delete /F /TN "BogoCine - cartelera manana"
schtasks /Delete /F /TN "BogoCine - cartelera tarde"
schtasks /Delete /F /TN "QueDan - cartelera manana" >nul 2>&1
schtasks /Delete /F /TN "QueDan - cartelera tarde" >nul 2>&1
pause
