#!/usr/bin/env python3
"""Build the client-side search index for both editions."""
from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CONTENT_DIRS = ("modules", "references", "showcase")


def split_frontmatter(text: str) -> tuple[dict, str]:
    if not text.startswith("---"):
        return {}, text
    match = re.match(r"---\s*\n(.*?)\n---\s*\n?", text, re.S)
    if not match:
        return {}, text
    import yaml
    try:
        meta = yaml.safe_load(match.group(1)) or {}
    except yaml.YAMLError:
        meta = {}
    return meta if isinstance(meta, dict) else {}, text[match.end():]


def plain_text(body: str) -> str:
    body = re.sub(r"```.*?```", " ", body, flags=re.S)
    body = re.sub(r"`([^`]*)`", r"\1", body)
    body = re.sub(r"!\[[^\]]*\]\([^)]*\)", " ", body)
    body = re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", body)
    body = re.sub(r"^[#>*+\-\d.\s]+", "", body, flags=re.M)
    body = re.sub(r"[_*~|]", " ", body)
    return re.sub(r"\s+", " ", body).strip()


def build(root: Path, prefix: str) -> list[dict]:
    entries: list[dict] = []
    for directory in CONTENT_DIRS:
        for path in sorted((root / directory).rglob("*.md")):
            rel = path.relative_to(root).as_posix()
            if path.name in ("index.md", "log.md"):
                continue
            meta, body = split_frontmatter(path.read_text(encoding="utf-8"))
            title = str(meta.get("title") or "").strip()
            if not title:
                heading = re.search(r"^#\s+(.+)$", body, re.M)
                title = heading.group(1).strip() if heading else path.stem
            entries.append({
                "title": title,
                "description": str(meta.get("description") or "").strip(),
                "type": str(meta.get("type") or "").strip(),
                "url": prefix + rel[:-3] + ".html",
                "text": plain_text(body),
            })
    return entries


EXTRA_PAGES = {
    "nl": [
        {
            "title": "Cursusoverzicht",
            "description": "Alle acht lessen, de Course Studio en je voortgang in één overzicht.",
            "type": "Overzicht",
            "url": "/references/lessons/course-overview.html",
            "text": "Cursusoverzicht alle lessen starten verdergaan voortgang per les Course Studio quiz voortgang certificaat",
        },
        {
            "title": "Course Studio",
            "description": "Doorloop de lessen dia voor dia, met uitleg, quizzen en voortgang.",
            "type": "Cursus",
            "url": "/references/lessons/course-studio.html",
            "text": "Course Studio dia uitleg quiz voortgang volgende les sneltoetsen",
        },
        {
            "title": "Voortgang en certificaat",
            "description": "Bekijk je voortgang, exporteer of importeer je lokale cursusgegevens en print je certificaat.",
            "type": "Cursus",
            "url": "/certificate.html",
            "text": "voortgang certificaat exporteren importeren lokale opslag printen",
        },
        {
            "title": "Van chaos naar netjes — proceskaart",
            "description": "De processtappen voor documentbeheer met OKF: inventariseren, oude ballast wegdoen, ontdubbelen, structureren en de kennisbank netjes houden.",
            "type": "Proceskaart",
            "url": "/proces.html",
            "text": "documentbeheer processtappen chaos netjes opruimen inventariseren ontdubbelen structureren OKF kennisbank onderhoud bronnen AI",
        },
    ],
    "en": [
        {
            "title": "Course overview",
            "description": "All eight lessons, the Course Studio and your progress in one overview.",
            "type": "Overview",
            "url": "/en/references/lessons/course-overview.html",
            "text": "course overview all lessons start continue progress per lesson Course Studio quiz certificate",
        },
        {
            "title": "Course Studio",
            "description": "Work through the lessons slide by slide, with explanations, quizzes and progress.",
            "type": "Course",
            "url": "/en/references/lessons/course-studio.html",
            "text": "Course Studio slides explanation quiz progress next lesson keyboard shortcuts",
        },
        {
            "title": "Progress and certificate",
            "description": "View your progress, export or import your local course data and print your certificate.",
            "type": "Course",
            "url": "/en/certificate.html",
            "text": "progress certificate export import local storage print",
        },
    ],
}


def main() -> int:
    for root, prefix, out, lang in (
        (ROOT, "/", ROOT / "search-index.json", "nl"),
        (ROOT / "en", "/en/", ROOT / "en" / "search-index.json", "en"),
    ):
        entries = build(root, prefix) + EXTRA_PAGES[lang]
        out.write_text(json.dumps(entries, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(f"written: {out.relative_to(ROOT)} ({len(entries)} entries)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
