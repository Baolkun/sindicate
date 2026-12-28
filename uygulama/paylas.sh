#!/bin/bash
set -euo pipefail
: "${ASC_KEY:?}" "${ASC_KEY_ID:?}" "${ASC_ISSUER_ID:?}"
cd "$(dirname "$0")/.."
python3 -m unittest discover -s . -p "test_*.py"
for T in test_*.mjs; do node "$T"; done
C="$(pwd)/dagitim"
Z="$C/Sindicate.zip"
mkdir -p "$C"
IMZA="Developer ID Application" ./uygulama/yap.sh "$C/Sindicate.app"
codesign --verify --strict --deep "$C/Sindicate.app"
rm -f "$Z"
ditto -c -k --norsrc --noextattr --keepParent "$C/Sindicate.app" "$Z"
xcrun notarytool submit "$Z" --key "$ASC_KEY" --key-id "$ASC_KEY_ID" --issuer "$ASC_ISSUER_ID" --wait
xcrun stapler staple "$C/Sindicate.app"
spctl --assess --type execute "$C/Sindicate.app"
rm -f "$Z"
ditto -c -k --norsrc --noextattr --keepParent "$C/Sindicate.app" "$Z"
echo "$Z"
