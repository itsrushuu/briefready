@echo off
setlocal
if not exist .venv (
  py -m venv .venv
)
call .venv\Scripts\activate.bat
python -m pip install --upgrade pip
pip install -r requirements.txt
if not exist .env (
  copy .env.example .env
  echo.
  echo Created .env. Add your GEMINI_API_KEY, then run this file again.
  pause
  exit /b 0
)
uvicorn app.main:app --reload
