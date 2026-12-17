"""Check every model's drawings and stats: python3 scripts/check_drawings.py.

Each */svg/*.svg parses as XML; each */svg/*.svg and */js/*.html is self-contained (only the two
SVG namespace URLs, no external script); each */stats.json parses. Exits 1 and lists every problem.
"""
import json
import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
NON_MODEL_DIRS = {"website"}
ALLOWED_URLS = {"http://www.w3.org/2000/svg", "http://www.w3.org/1999/xlink"}
URL = re.compile(r"[A-Za-z][A-Za-z0-9+.-]*://[^\s\"'`<>)]*")
PROTOCOL_RELATIVE = re.compile(r"""\b(?:src|href)\s*=\s*["']?\s*//""", re.I)
SCRIPT_SRC = re.compile(r"<script\b[^>]*\bsrc\s*=", re.I)


def model_files(pattern: str) -> list[Path]:
    return [p for p in sorted(ROOT.glob(pattern)) if p.relative_to(ROOT).parts[0] not in NON_MODEL_DIRS]


def self_contained(text: str) -> list[str]:
    problems = [f"external URL {u}" for u in URL.findall(text) if u not in ALLOWED_URLS]
    if PROTOCOL_RELATIVE.search(text):
        problems.append("protocol-relative src/href")
    if SCRIPT_SRC.search(text):
        problems.append("<script src>")
    return problems


def check() -> tuple[list[str], dict[str, int]]:
    problems: list[str] = []
    counts = {"svg": 0, "html": 0, "stats.json": 0}
    for path in model_files("*/svg/*.svg"):
        counts["svg"] += 1
        try:
            ET.parse(path)
        except ET.ParseError as err:
            problems.append(f"{path.relative_to(ROOT)}: not well-formed XML ({err})")
        problems += [f"{path.relative_to(ROOT)}: {p}" for p in self_contained(path.read_text(errors="replace"))]
    for path in model_files("*/js/*.html"):
        counts["html"] += 1
        problems += [f"{path.relative_to(ROOT)}: {p}" for p in self_contained(path.read_text(errors="replace"))]
    for path in model_files("*/stats.json"):
        counts["stats.json"] += 1
        try:
            json.loads(path.read_text())
        except json.JSONDecodeError as err:
            problems.append(f"{path.relative_to(ROOT)}: invalid JSON ({err})")
    return problems, counts


if __name__ == "__main__":
    found, checked = check()
    print("checked " + ", ".join(f"{n} {kind}" for kind, n in checked.items()))
    for line in found:
        print(f"FAIL {line}", file=sys.stderr)
    sys.exit(1 if found else 0)
