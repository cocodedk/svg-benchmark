#!/usr/bin/env bash
# The repository check (CI job "verify" and the pre-commit hook): scripts parse and compile,
# drawings are well-formed and self-contained, stats.json files parse.
set -euo pipefail
cd "$(dirname "$0")/.."
pycache=$(mktemp -d)
trap 'rm -rf "$pycache"' EXIT
export PYTHONPYCACHEPREFIX=$pycache   # py_compile leaves no __pycache__ in the repo
for f in scripts/*.sh .githooks/*; do bash -n "$f"; done
for f in scripts/*.py; do python3 -m py_compile "$f"; done
python3 scripts/check_drawings.py
echo "check.sh: ok"
