#!/usr/bin/env python3
"""Generate the public changelog pages from log.md and en/log.md.

Run from anywhere:
    python3 references/scripts/build_changelog.py
"""
from __future__ import annotations

import sys
from pathlib import Path

SCRIPT_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(SCRIPT_DIR))

import build_html  # noqa: E402
import build_html_en  # noqa: E402

ROOT = SCRIPT_DIR.parents[1]


def log_body(path: Path) -> str:
    lines = path.read_text(encoding="utf-8").splitlines()
    if lines and lines[0].startswith("# "):
        lines = lines[1:]
    return "\n".join(lines).strip()


def main() -> int:
    pages = [
        (
            build_html,
            ROOT / "log.md",
            ROOT / "changelog.html",
            "Wijzigingen",
            "Chronologisch overzicht van wijzigingen aan de OKF-cursus.",
        ),
        (
            build_html_en,
            ROOT / "en/log.md",
            ROOT / "en/changelog.html",
            "Changelog",
            "Chronological overview of changes to the OKF course.",
        ),
    ]
    for module, log_path, out_path, title, description in pages:
        body = module.render_markdown(log_body(log_path))
        html = module.build_page(
            rel="changelog.md",
            title=title,
            description=description,
            meta={"type": "Changelog"},
            body_html=body,
            source_href="log.md",
            lesson_nav="",
            mermaid_script="",
        )
        out_path.write_text(html, encoding="utf-8")
        print("written:", out_path.relative_to(ROOT))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
