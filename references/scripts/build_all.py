#!/usr/bin/env python3
"""Rebuild both language editions, both knowledge graphs, the search index and the sitemap.

Run from anywhere:
    python3 references/scripts/build_all.py

Requires `pandoc` and `pyyaml`. The generated HTML files are committed, so the
Docker image does not need those tools at runtime.
"""
from __future__ import annotations

import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
VERSION = (ROOT / "VERSION").read_text(encoding="utf-8").strip()
SKIP_DIRS = {".git", ".github", ".playwright-demo", ".lab-workspace", ".venv", "node_modules", "__pycache__"}
NL_LINK = re.compile(r'<link rel="alternate" hreflang="nl" href="([^"]+)" />')
VERSION_TAG = re.compile(r'(<(?:a|span)\b[^>]*\bclass="site-version"[^>]*>)[^<]*(</(?:a|span)>)')

COMMANDS = [
    [sys.executable, "references/scripts/build_html_en.py"],
    [sys.executable, "references/scripts/build_html.py"],
    [sys.executable, "references/scripts/build_changelog.py"],
    [sys.executable, "references/scripts/visualize_bundle.py", ".", "--out", "viz.html", "--exclude", "en", "--exclude", "assets"],
    [sys.executable, "references/scripts/visualize_bundle_en.py", "en", "--out", "en/viz.html"],
    ["node", "references/scripts/render_mermaid.mjs"],
    [sys.executable, "references/scripts/build_search_index.py"],
    [sys.executable, "references/scripts/add_language_script.py"],
    [sys.executable, "references/scripts/harden_inline.py"],
]


def add_xdefault() -> None:
    """Give hand-written pages the same x-default alternate as generated pages."""
    for path in ROOT.rglob("*.html"):
        if any(part in SKIP_DIRS for part in path.relative_to(ROOT).parts):
            continue
        text = path.read_text(encoding="utf-8")
        if 'hreflang="x-default"' in text:
            continue
        match = NL_LINK.search(text)
        if not match:
            continue
        line = match.group(0)
        xdefault = f'<link rel="alternate" hreflang="x-default" href="{match.group(1)}" />'
        path.write_text(text.replace(line, line + "\n" + xdefault, 1), encoding="utf-8")


def stamp_version() -> None:
    """Keep the footer version in every page in sync with the VERSION file."""
    for path in ROOT.rglob("*.html"):
        if any(part in SKIP_DIRS for part in path.relative_to(ROOT).parts):
            continue
        text = path.read_text(encoding="utf-8")
        if 'class="site-version"' not in text:
            continue
        updated = VERSION_TAG.sub(rf"\g<1>v{VERSION}\g<2>", text)
        if updated != text:
            path.write_text(updated, encoding="utf-8")


FOOTER_NAV_RE = re.compile(r'(<nav class="footer-nav"[^>]*>)(.*?)(</nav>)', re.S)
HEADER_NAV_RE = re.compile(r'(<header class="site-header">.*?<nav[^>]*>)(.*?)(</nav>)', re.S)
TOP_NAV_RE = re.compile(r'(<nav aria-label="(?:Hoofdnavigatie|Main navigation)"[^>]*>)(.*?)(</nav>)', re.S)


def add_search_links() -> None:
    """Give every page a search entry in the header and footer navigation."""
    for path in ROOT.rglob("*.html"):
        if any(part in SKIP_DIRS for part in path.relative_to(ROOT).parts):
            continue
        text = path.read_text(encoding="utf-8")
        english = path.relative_to(ROOT).parts[0] == "en"
        href = "/en/search.html" if english else "/search.html"
        label = "Search" if english else "Zoeken"
        current = ' aria-current="page"' if path.name == "search.html" else ""

        def insert(match: re.Match) -> str:
            inner = match.group(2)
            inner = re.sub(r'\n?\s*<a href="/(?:en/)?search\.html"[^>]*>[^<]*</a>', '', inner)
            marker = re.search(r'<a [^>]*course-studio[^>]*>.*?</a>', inner, re.S)
            if marker:
                index = marker.end()
            else:
                language = re.search(r'<a [^>]*\blang="(?:en|nl)"', inner)
                index = language.start() if language else len(inner)
            before = inner[:index].rstrip()
            after = inner[index:].strip()
            updated = f'{before}\n    <a href="{href}"{current}>{label}</a>'
            if after:
                updated += f'\n    {after}'
            updated += '\n  '
            return f'{match.group(1)}{updated}{match.group(3)}'

        updated = HEADER_NAV_RE.sub(insert, text)
        updated = TOP_NAV_RE.sub(insert, updated)
        updated = FOOTER_NAV_RE.sub(insert, updated)
        if updated != text:
            path.write_text(updated, encoding="utf-8")


def add_video_links() -> None:
    """Give every page a link to the video overview in the header and footer."""
    for path in ROOT.rglob("*.html"):
        if any(part in SKIP_DIRS for part in path.relative_to(ROOT).parts):
            continue
        text = path.read_text(encoding="utf-8")
        english = path.relative_to(ROOT).parts[0] == "en"
        href = (
            "/en/references/lessons/course-overview.html#videos"
            if english
            else "/references/lessons/course-overview.html#videos"
        )
        label = "Videos" if english else "Video's"

        def insert(match: re.Match) -> str:
            inner = match.group(2)
            inner = re.sub(
                r'\n?\s*<a href="(?:/)?(?:en/)?references/lessons/course-overview\.html#videos"[^>]*>[^<]*</a>',
                "",
                inner,
            )
            marker = re.search(r'<a [^>]*course-studio[^>]*>.*?</a>', inner, re.S)
            if marker:
                index = marker.end()
            else:
                language = re.search(r'<a [^>]*\blang="(?:en|nl)"', inner)
                index = language.start() if language else len(inner)
            before = inner[:index].rstrip()
            after = inner[index:].strip()
            updated = f'{before}\n    <a href="{href}">{label}</a>'
            if after:
                updated += f'\n    {after}'
            updated += "\n  "
            return f"{match.group(1)}{updated}{match.group(3)}"

        updated = HEADER_NAV_RE.sub(insert, text)
        updated = TOP_NAV_RE.sub(insert, updated)
        updated = FOOTER_NAV_RE.sub(insert, updated)
        if updated != text:
            path.write_text(updated, encoding="utf-8")


def main() -> int:
    for command in COMMANDS:
        print(">>>", " ".join(command), flush=True)
        subprocess.run(command, cwd=ROOT, check=True)
    add_xdefault()
    stamp_version()
    add_search_links()
    add_video_links()
    print("done: both editions, both knowledge graphs and sitemap.xml rebuilt")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
