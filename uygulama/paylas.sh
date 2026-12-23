#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
C="$(pwd)/dagitim"
mkdir -p "$C"
IMZA="Developer ID Application" ./uygulama/yap.sh "$C/Sindicate.app"
codesign --verify --strict --deep "$C/Sindicate.app"
rm -f "$C/Sindicate.zip"
ditto -c -k --keepParent "$C/Sindicate.app" "$C/Sindicate.zip"
echo "$C/Sindicate.zip"
