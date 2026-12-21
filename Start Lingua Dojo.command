#!/bin/sh
# Double-click to start Lingua Dojo (macOS).
cd "$(dirname "$0")" || exit 1
if command -v node >/dev/null 2>&1; then
  exec node tools/serve.js
else
  open index.html
fi
