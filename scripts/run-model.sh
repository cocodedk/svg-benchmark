#!/usr/bin/env bash
# Run one model on PROMPT.md in its folder; on an OpenCode Go usage limit, wait and resume (up to 8 tries).
set -uo pipefail
cd "$(dirname "$0")/.."
m=$1; D=$(date +%F); cd "$m"
for try in 1 2 3 4 5 6 7 8; do
  note=""; [ -n "$(ls svg js 2>/dev/null)" ] && note="
Your earlier run was cut off by a usage limit. The files already in svg/ and js/ are yours: keep them and write the missing ones."
  timeout 60m pi-box -p --no-session -nc --model "opencode-go/$m" --thinking max "$(cat ../PROMPT.md)
DATE = $D
MODEL = opencode-go/$m
EFFORT = max$note" < /dev/null > "run-$try.log" 2>&1; rc=$?
  grep -q GoUsageLimitError "run-$try.log" || { echo "exit $rc" > run.log; exit 0; }
  sleep 900
done
echo "exit limit" > run.log
