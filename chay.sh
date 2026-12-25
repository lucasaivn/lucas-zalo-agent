#!/bin/sh
# Dùng cho Mac và Linux: sh chay.sh
cd "$(dirname "$0")" || exit 1
if ! command -v node >/dev/null 2>&1 || ! node -e "const v=process.versions.node.split('.').map(Number);process.exit(v[0]>22||(v[0]===22&&v[1]>=13)?0:1)"; then
  echo "Cần Node.js 22.13 trở lên. Tải bản LTS tại https://nodejs.org/en/download rồi chạy lại."
  exit 1
fi
[ -d node_modules/zca-js ] || npm ci --no-fund --no-audit || exit 1
exec node --disable-warning=ExperimentalWarning src/index.js
