@echo off
chcp 65001 >nul
title Bot Zalo, che do mau ban hang
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo  May nay chua co Node.js. Dang mo trang tai ve, hay chon ban LTS.
  echo  Cai xong thi mo lai file chay.bat nay.
  start "" https://nodejs.org/en/download
  pause
  exit /b 1
)
node -e "const v=process.versions.node.split('.').map(Number);process.exit(v[0]>22||(v[0]===22&&v[1]>=13)?0:1)"
if errorlevel 1 (
  echo.
  echo  Node.js tren may nay qua cu. Can ban 22.13 tro len.
  start "" https://nodejs.org/en/download
  pause
  exit /b 1
)
if not exist "node_modules\unpdf" (
  echo  Lan dau chay, dang tai thu vien. Cho khoang mot phut...
  call npm ci --no-fund --no-audit
  if errorlevel 1 (
    echo  Tai thu vien chua duoc. Kiem tra mang roi mo lai file nay.
    pause
    exit /b 1
  )
)
node --disable-warning=ExperimentalWarning thu/chay-mau-sale.js
echo.
echo  Che do mau da dung.
pause
