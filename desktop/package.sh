#!/bin/sh
# Assemble the desktop program: Electron, the files in this folder and a
# fresh offline build of the game. Usage: sh desktop/package.sh OUT_DIR
# Electron comes from the npm mirror because GitHub release downloads are
# often blocked; the checksum is compared against Electron's own list.
set -e
OUT=${1:-Play/High-Water-Mark}; V=45.8.3; HERE=$(cd "$(dirname "$0")" && pwd); ROOT=$(dirname "$HERE")
MIRROR=https://registry.npmmirror.com/-/binary/electron/v$V
mkdir -p "$OUT"; TMP=$(mktemp -d)
curl -sL -o "$TMP/sums" "$MIRROR/SHASUMS256.txt"
curl -sL -o "$TMP/e.zip" "$MIRROR/electron-v$V-linux-x64.zip"
grep "electron-v$V-linux-x64.zip" "$TMP/sums" | cut -d' ' -f1 > "$TMP/want"
sha256sum "$TMP/e.zip" | cut -d' ' -f1 | cmp -s - "$TMP/want" || { echo "Electron checksum mismatch"; exit 1; }
unzip -qo "$TMP/e.zip" -d "$OUT"; mv -f "$OUT/electron" "$OUT/high-water-mark"; rm -f "$OUT/resources/default_app.asar"
mkdir -p "$OUT/resources/app"; cp "$HERE/main.js" "$HERE/preload.js" "$HERE/pads.js" "$HERE/package.json" "$OUT/resources/app/"
(cd "$ROOT" && python3 build.py) && cp "$ROOT/High-Water-Mark.html" "$OUT/"
rm -rf "$TMP"; echo "Built $OUT/high-water-mark"
