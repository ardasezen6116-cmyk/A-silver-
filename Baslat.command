#!/bin/zsh
set -e
cd "${0:A:h}"
if ! command -v node >/dev/null; then
  export PATH="/Applications/ChatGPT.app/Contents/Resources:$PATH"
fi
if [[ ! -d node_modules ]]; then
  echo 'Önce Node.js 24 ve npm ile npm ci çalıştırın.'
  exit 1
fi
exec node scripts/server.ts --dev
