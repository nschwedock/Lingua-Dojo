#!/bin/sh
# Start Lingua Dojo (Linux).
cd "$(dirname "$0")" || exit 1
if command -v node >/dev/null 2>&1; then
  exec node tools/serve.js
else
  xdg-open index.html
fi
