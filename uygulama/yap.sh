#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
HEDEF="${1:-$HOME/Applications/Sindicate.app}"
G="$(mktemp -d)"
IMZA="${IMZA-$(security find-identity -v -p codesigning | grep -o "Developer ID Application" | head -1 || true)}"
trap 'rm -rf "$G"' EXIT
A="$G/Sindicate.app"
mkdir -p "$A/Contents/MacOS" "$A/Contents/Resources"
for M in arm64 x86_64; do swiftc -O -target "$M-apple-macos14.0" uygulama/main.swift uygulama/gonder.swift uygulama/televizyon.swift uygulama/krom.swift -o "$G/$M" & done
wait
lipo -create "$G/arm64" "$G/x86_64" -output "$A/Contents/MacOS/Sindicate"
cp uygulama/krom.js sunucu.py islem.py limit.py notlar.py sistem.py kalite.py kopru.py sindicate_mcp.py "$A/Contents/Resources/"
cp -R hooks "$A/Contents/Resources/hooks"
(cd "$A/Contents/Resources" && PYTHONDONTWRITEBYTECODE=1 /usr/bin/python3 -c "import sunucu")
cp -R web "$A/Contents/Resources/web"
[ -f uygulama/simge.icns ] && cp uygulama/simge.icns "$A/Contents/Resources/"
cat > "$A/Contents/Info.plist" <<'P'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>CFBundleIdentifier</key><string>local.kontrol-merkezi</string>
<key>CFBundleName</key><string>Sindicate</string>
<key>CFBundleExecutable</key><string>Sindicate</string>
<key>CFBundleIconFile</key><string>simge</string>
<key>CFBundlePackageType</key><string>APPL</string>
<key>CFBundleShortVersionString</key><string>2.0</string>
<key>CFBundleVersion</key><string>11</string>
<key>LSMinimumSystemVersion</key><string>14.0</string>
<key>NSAppleEventsUsageDescription</key><string>To pause and play Chrome videos on the monitor.</string>
<key>NSHighResolutionCapable</key><true/>
<key>NSAppTransportSecurity</key><dict><key>NSAllowsLocalNetworking</key><true/></dict>
</dict></plist>
P
cat > "$G/izin.plist" <<'P'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict><key>com.apple.security.automation.apple-events</key><true/></dict></plist>
P
if [ -n "${IMZA:-}" ]; then codesign --force --options runtime --entitlements "$G/izin.plist" --timestamp --sign "$IMZA" "$A"; else codesign --force --sign - "$A"; fi
mkdir -p "$(dirname "$HEDEF")"
if [ -d "$HEDEF" ]; then
  [ "$(defaults read "$HEDEF/Contents/Info" CFBundleIdentifier)" = "local.kontrol-merkezi" ]
  rm -rf "$HEDEF"
fi
cp -R "$A" "$HEDEF"
echo "$HEDEF"
