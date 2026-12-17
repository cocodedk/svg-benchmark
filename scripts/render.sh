#!/usr/bin/env bash
# Screenshot each model's six drawings with headless Chromium and build contact-sheet.png (one row per model).
set -euo pipefail
cd "$(dirname "$0")/.."
VIEWS=(face-front face-three-quarter face-profile hand-palm hand-back hand-side)
SIZE=560
tiles=()
for m in */; do
  m=${m%/}; [ -f "$m/run.log" ] || continue
  mkdir -p "$m/png"
  for v in "${VIEWS[@]}"; do
    out="$m/png/$v.png"
    if [ -f "$m/$v.html" ]; then
      /snap/bin/chromium --headless --disable-gpu --hide-scrollbars --window-size=$SIZE,$SIZE \
        --screenshot="$PWD/$out" "file://$PWD/$m/$v.html" >/dev/null 2>&1
    else
      magick -size ${SIZE}x$SIZE xc:white -gravity center -pointsize 28 -annotate 0 "missing" "$out"
    fi
    tiles+=(-label "$m · $v" "$out")
  done
done
montage "${tiles[@]}" -tile 6x -geometry +6+6 -pointsize 16 contact-sheet.png
echo contact-sheet.png
