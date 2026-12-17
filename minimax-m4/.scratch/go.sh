#!/bin/bash
# usage: go.sh <name> [scale]   -> build, run, render
set -e
cd "$(dirname "$0")"
node build.mjs "$1"
node run.mjs "out/$1.html" "out/$1.svg"
python3 render.py "out/$1.svg" "out/$1.png" "${2:-1}" 2>/dev/null
