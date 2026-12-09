#!/usr/bin/env python3
"""Load the language preference helper on every page.

Run from anywhere:
    python3 references/scripts/add_language_script.py
"""
from __future__ import annotations

import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SKIP_DIRS = {".git", ".github", ".playwright-demo", ".lab-workspace", ".venv", "node_modules", "__pycache__"}
SCRIPT_RE = re.compile(r'<script[^>]+src="/assets/lang\.js(?:[?"\'])', re.I)


def main() -> int:
    for path in sorted(ROOT.rglob("*.html")):
        if any(part in SKIP_DIRS for part in path.relative_to(ROOT).parts):
            continue
        text = path.read_text(encoding="utf-8")
        if SCRIPT_RE.search(text) or "</head>" not in text:
            continue
        text = text.replace("</head>", '  <script src="/assets/lang.js"></script>\n</head>', 1)
        path.write_text(text, encoding="utf-8")
        print("language script:", path.relative_to(ROOT))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
