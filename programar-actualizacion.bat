@echo off
REM Programa en Windows la actualizacion de Procinal y Royal Films todos los dias a las 7:00 a. m.
REM y a la 1:00 p. m. (esas dos webs no responden desde los servidores de GitHub).
REM Solo corre si el PC esta prendido. Para quitarla: quitar-programacion.bat
cd /d "%~dp0"
REM Borra las tareas con el nombre anterior (QueDan), si existen
schtasks /Delete /F /TN "QueDan - cartelera manana" >nul 2>&1
schtasks /Delete /F /TN "QueDan - cartelera tarde" >nul 2>&1
schtasks /Create /F /TN "BogoCine - cartelera manana" /SC DAILY /ST 07:00 /TR "\"%~dp0actualizar-cartelera.bat\" procinal royal_films"
schtasks /Create /F /TN "BogoCine - cartelera tarde" /SC DAILY /ST 13:00 /TR "\"%~dp0actualizar-cartelera.bat\" procinal royal_films"
echo.
echo Listo. Puedes verlas en el Programador de tareas de Windows (buscan "BogoCine").
pause
