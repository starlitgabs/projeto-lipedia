@echo off
setlocal
chcp 65001 >nul
cd /d "%~dp0.."

set "PY_CMD="

py -3 -c "import sys; raise SystemExit(0 if sys.version_info >= (3, 7) else 1)" >nul 2>&1
if not errorlevel 1 (
    set "PY_CMD=py -3"
    goto :run
)

python -c "import sys; raise SystemExit(0 if sys.version_info >= (3, 7) else 1)" >nul 2>&1
if not errorlevel 1 (
    set "PY_CMD=python"
    goto :run
)

python3 -c "import sys; raise SystemExit(0 if sys.version_info >= (3, 7) else 1)" >nul 2>&1
if not errorlevel 1 (
    set "PY_CMD=python3"
    goto :run
)

echo [ERRO] Python 3.7+ nao encontrado neste computador.
echo        Instale o Python em https://www.python.org/downloads/
echo        (Durante a instalacao no Windows, marque "Add Python to PATH".)
pause
exit /b 1

:run
%PY_CMD% scripts\preview.py %*
if errorlevel 1 pause
