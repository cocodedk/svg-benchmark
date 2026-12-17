"""Sum a model's token usage and time over its runs into stats.json: python3 scripts/stats.py <model-folder>."""
import json
import sys
from pathlib import Path

USAGE_KEYS = ("input", "output", "cacheRead", "cacheWrite", "totalTokens")

folder = Path(sys.argv[1])
total = {k: 0 for k in USAGE_KEYS} | {"cost": 0.0, "seconds": 0, "runs": 0}
for log in sorted(folder.glob("run-*.jsonl")):
    total["runs"] += 1
    for line in log.read_text(errors="replace").splitlines():
        try:
            event = json.loads(line)
        except json.JSONDecodeError:
            continue
        msg = event.get("message")
        if event.get("type") == "message_end" and isinstance(msg, dict) and msg.get("role") == "assistant":
            usage = msg.get("usage") or {}
            for k in USAGE_KEYS:
                total[k] += usage.get(k, 0)
            total["cost"] += (usage.get("cost") or {}).get("total", 0)
for t in folder.glob("run-*.time"):
    start, end = map(int, t.read_text().split())
    total["seconds"] += end - start
(folder / "stats.json").write_text(json.dumps(total, indent=1) + "\n")
print(folder.name, total)
