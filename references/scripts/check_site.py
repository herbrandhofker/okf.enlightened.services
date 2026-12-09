#!/usr/bin/env python3
"""Check the generated static site before committing or deploying.

Checks:
- every internal href/src in an HTML file resolves to an existing file;
- both lessons manifests parse and use `explanation` instead of `voice`;
- the removed voice assets are really gone;
- every inline style attribute or style block is externalised;
- both search indexes parse and point at existing files;
- every URL in the sitemap resolves to a generated file.

Run from anywhere:
    python3 references/scripts/check_site.py
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path
from urllib.parse import unquote

ROOT = Path(__file__).resolve().parents[2]
VERSION = (ROOT / "VERSION").read_text(encoding="utf-8").strip()
SKIP_DIRS = {".git", ".github", ".playwright-demo", ".lab-workspace", ".venv", "node_modules", "__pycache__"}
LINK_RE = re.compile(r'(?:href|src)="([^"#?]+)')
LOC_RE = re.compile(r"<loc>https://okf\.enlightened\.services(/[^<]*)</loc>")
VERSION_RE = re.compile(r'<[^>]*class="site-version"[^>]*>([^<]*)</')
INLINE_SCRIPT_RE = re.compile(r"<script\b(?![^>]*\bsrc=)(?![^>]*application/ld\+json)[^>]*>", re.I)
INLINE_STYLE_RE = re.compile(r"<style\b", re.I)
INLINE_STYLE_ATTR_RE = re.compile(r'\sstyle="', re.I)
EVENT_HANDLER_RE = re.compile(r"<[^>]+\son[a-z]+\s*=", re.I)
SVG_RE = re.compile(r"<svg\b.*?</svg>", re.S | re.I)
MANIFESTS = [
    ROOT / "references/lessons/lessons-manifest.json",
    ROOT / "en/references/lessons/lessons-manifest.json",
]
SEARCH_INDEXES = [
    ROOT / "search-index.json",
    ROOT / "en/search-index.json",
]
REMOVED_VOICE_ASSETS = [
    "references/scripts/voice_studio.mjs",
    "references/scripts/generate_voiceovers.py",
    "references/scripts/play_lesson.mjs",
    "references/scripts/play_lesson01.mjs",
    "references/lessons/voice-recorder.html",
    "en/references/lessons/voice-recorder.html",
]


def target_for(source: Path, raw: str) -> Path | None:
    if raw.startswith(("http://", "https://", "mailto:", "data:", "//", "javascript:", "about:")):
        return None
    if raw.startswith("${") or raw == "/":
        return ROOT / "index.html" if raw == "/" else None
    if raw.startswith("/"):
        target = ROOT / unquote(raw.lstrip("/"))
    else:
        target = source.parent / unquote(raw)
    if raw.endswith("/"):
        target = target / "index.html"
    return target


def check_links(errors: list[str]) -> None:
    for path in sorted(ROOT.rglob("*.html")):
        if any(part in SKIP_DIRS for part in path.relative_to(ROOT).parts):
            continue
        text = path.read_text(encoding="utf-8", errors="ignore")
        for match in LINK_RE.finditer(text):
            target = target_for(path, match.group(1))
            if target is not None and not target.exists():
                errors.append(f"{path.relative_to(ROOT)}: missing link target {match.group(1)!r}")


def check_manifests(errors: list[str]) -> None:
    for path in MANIFESTS:
        try:
            data = json.loads(path.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError) as exc:
            errors.append(f"{path.relative_to(ROOT)}: invalid JSON: {exc}")
            continue
        lessons = data.get("lessons")
        if not isinstance(lessons, list) or not lessons:
            errors.append(f"{path.relative_to(ROOT)}: no lessons list")
            continue
        for lesson in lessons:
            for step in lesson.get("steps", []):
                if "voice" in step:
                    errors.append(f"{path.relative_to(ROOT)}: lesson {lesson.get('id')} still has a voice field")
                if not step.get("explanation"):
                    errors.append(f"{path.relative_to(ROOT)}: lesson {lesson.get('id')} has a step without explanation")


def check_removed_assets(errors: list[str]) -> None:
    for rel in REMOVED_VOICE_ASSETS:
        if (ROOT / rel).exists():
            errors.append(f"{rel}: removed voice asset is still present")


def check_versions(errors: list[str]) -> None:
    expected = f"v{VERSION}"
    for path in sorted(ROOT.rglob("*.html")):
        if any(part in SKIP_DIRS for part in path.relative_to(ROOT).parts):
            continue
        text = path.read_text(encoding="utf-8", errors="ignore")
        for found in VERSION_RE.findall(text):
            if found != expected:
                errors.append(f"{path.relative_to(ROOT)}: footer version {found!r}, expected {expected!r}")


def check_inline_assets(errors: list[str]) -> None:
    for path in sorted(ROOT.rglob("*.html")):
        if any(part in SKIP_DIRS for part in path.relative_to(ROOT).parts):
            continue
        text = path.read_text(encoding="utf-8", errors="ignore")
        if '<pre class="mermaid">' in text:
            errors.append(f"{path.relative_to(ROOT)}: unrendered Mermaid block found; run render_mermaid.mjs")
        # Inline <style> elements inside generated SVG are part of the diagram,
        # not page-level inline CSS.
        text = SVG_RE.sub("", text)
        if INLINE_SCRIPT_RE.search(text):
            errors.append(f"{path.relative_to(ROOT)}: inline script found; run harden_inline.py")
        if INLINE_STYLE_RE.search(text):
            errors.append(f"{path.relative_to(ROOT)}: inline style block found; run harden_inline.py")
        if INLINE_STYLE_ATTR_RE.search(text):
            errors.append(f"{path.relative_to(ROOT)}: inline style attribute found; run harden_inline.py")
        if EVENT_HANDLER_RE.search(text):
            errors.append(f"{path.relative_to(ROOT)}: inline event handler found; use addEventListener")


def check_search_indexes(errors: list[str]) -> None:
    for path in SEARCH_INDEXES:
        try:
            entries = json.loads(path.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError) as exc:
            errors.append(f"{path.relative_to(ROOT)}: invalid search index: {exc}")
            continue
        if not isinstance(entries, list) or not entries:
            errors.append(f"{path.relative_to(ROOT)}: empty search index")
            continue
        for entry in entries:
            url = str(entry.get("url") or "")
            if not url.startswith("/"):
                errors.append(f"{path.relative_to(ROOT)}: search URL {url!r} is not absolute")
                continue
            if not (ROOT / url.lstrip("/")).is_file():
                errors.append(f"{path.relative_to(ROOT)}: search URL {url!r} has no file")


def check_sitemaps(errors: list[str]) -> None:
    for name in ("sitemap.xml",):
        path = ROOT / name
        if not path.is_file():
            errors.append(f"{name}: missing sitemap")
            continue
        for loc in LOC_RE.findall(path.read_text(encoding="utf-8")):
            target = ROOT / loc.lstrip("/")
            if loc.endswith("/"):
                target = target / "index.html"
            if not target.exists():
                errors.append(f"{name}: sitemap URL {loc!r} has no file")


def main() -> int:
    errors: list[str] = []
    check_links(errors)
    check_manifests(errors)
    check_removed_assets(errors)
    check_versions(errors)
    check_inline_assets(errors)
    check_search_indexes(errors)
    check_sitemaps(errors)
    if errors:
        print("\n".join(errors), file=sys.stderr)
        print(f"check_site.py: {len(errors)} problem(s) found", file=sys.stderr)
        return 1
    print("check_site.py: links, manifests, removed assets and sitemaps are OK")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
