#!/usr/bin/env python3
"""Move inline CSS/JS into cacheable files so CSP can drop 'unsafe-inline'.

Run after the HTML builders:
    python3 references/scripts/harden_inline.py
"""
from __future__ import annotations

import hashlib
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT_DIR = ROOT / "assets" / "inline"
ASSET_REF_RE = re.compile(r'/assets/inline/([^"\']+)')
SKIP_DIRS = {".git", ".github", ".playwright-demo", ".lab-workspace", ".venv", "node_modules", "__pycache__"}
STYLE_RE = re.compile(r"<style\b([^>]*)>(.*?)</style>", re.S | re.I)
SCRIPT_RE = re.compile(r"<script\b([^>]*)>(.*?)</script>", re.S | re.I)
SVG_RE = re.compile(r"<svg\b.*?</svg>", re.S | re.I)
SVG_STYLE_RE = re.compile(r"<style\b[^>]*>(.*?)</style>", re.S | re.I)
STYLE_ATTR_RE = re.compile(r'(<[^>]*?)\sstyle="([^"]*)"([^>]*>)', re.S)
SVG_LINK_RE = re.compile(r'\n?<link rel="stylesheet" href="[^"]*" data-okf-svg-css(?:="")?>\n?')
STABLE_ASSET_RE = re.compile(
    r"(/assets/(?:course-studio(?:\.en)?|course-overview(?:\.en)?|search|lang|redirect|landing|privacy|site-footer|404|certificate|proces)\.(?:css|js))(?:\?v=[a-f0-9]+)?"
)

MERMAID_CSS = """
.mermaid-label-cell {
  display: table-cell;
  white-space: nowrap;
  line-height: 1.5;
  max-width: 200px;
  text-align: center;
}
.mermaid-label-table {
  display: table;
  white-space: break-spaces;
  line-height: 1.5;
  max-width: 200px;
  text-align: center;
  width: 200px;
}
"""

# Exact style attributes left in hand-written pages, mapped to a class. Values
# nobody needs (the default left alignment) map to None and are removed.
STYLE_CLASS_MAP = {
    "": None,
    ";": None,
    "text-align: left": None,
    "text-align: center": "align-center",
}


def asset_name(kind: str, content: str) -> str:
    digest = hashlib.sha256(content.encode("utf-8")).hexdigest()[:16]
    return f"inline-{digest}.{kind}"


def write_asset(kind: str, content: str) -> str:
    content = content.strip() + "\n"
    name = asset_name(kind, content)
    target = OUT_DIR / name
    if not target.exists():
        target.write_text(content, encoding="utf-8")
    return f"/assets/inline/{name}"


def add_class(attrs: str, cls: str) -> str:
    match = re.search(r'\sclass="([^"]*)"', attrs)
    if match:
        return attrs[: match.start()] + f' class="{match.group(1)} {cls}"' + attrs[match.end() :]
    return attrs + f' class="{cls}"'


def clean_svg(svg: str, css_parts: list[str]) -> str:
    """Remove CSP-blocked style blocks/attributes from a rendered Mermaid SVG."""

    def style_block(match: re.Match) -> str:
        css_parts.append(match.group(1).strip())
        return ""

    svg = SVG_STYLE_RE.sub(style_block, svg)

    def style_attr(match: re.Match) -> str:
        before, value, after = match.group(1), match.group(2).strip(), match.group(3)
        if value in ("", ";"):
            return before + after
        if value.startswith("max-width:"):
            return before + after
        if value.startswith("display: table-cell;"):
            return add_class(before, "mermaid-label-cell") + after
        if value.startswith("display: table;"):
            return add_class(before, "mermaid-label-table") + after
        if value.startswith("stroke-width:"):
            width = re.search(r"stroke-width:\s*([^;]+)", value)
            dash = re.search(r"stroke-dasharray:\s*([^;]+)", value)
            attrs = ""
            if width:
                attrs += f' stroke-width="{width.group(1).strip()}"'
            if dash:
                attrs += f' stroke-dasharray="{dash.group(1).strip()}"'
            return before + attrs + after
        raise ValueError(f"Unhandled SVG style attribute: {value!r}")

    return STYLE_ATTR_RE.sub(style_attr, svg)


def clean_page_styles(text: str) -> str:
    """Replace the remaining page-level style attributes with utility classes."""

    def style_attr(match: re.Match) -> str:
        before, value, after = match.group(1), match.group(2).strip().rstrip(";").strip(), match.group(3)
        if value not in STYLE_CLASS_MAP:
            raise ValueError(f"Unhandled page style attribute: {value!r}")
        cls = STYLE_CLASS_MAP[value]
        if cls is None:
            return before + after
        return add_class(before, cls) + after

    return STYLE_ATTR_RE.sub(style_attr, text)


def fingerprint_assets(text: str) -> str:
    def repl(match: re.Match) -> str:
        rel = match.group(1)
        asset = ROOT / rel.lstrip("/")
        if not asset.is_file():
            return rel
        digest = hashlib.sha256(asset.read_bytes()).hexdigest()[:12]
        return f"{rel}?v={digest}"

    return STABLE_ASSET_RE.sub(repl, text)


def process(path: Path, used: set[str], svg_href: str, svg_cache: dict[str, str]) -> None:
    text = path.read_text(encoding="utf-8")
    original = text
    used.update(ASSET_REF_RE.findall(text))
    svgs: list[str] = []

    def stash_svg(match: re.Match) -> str:
        raw = match.group(0)
        svgs.append(svg_cache.get(raw, raw))
        return f"@@SVG{len(svgs) - 1}@@"

    text = SVG_RE.sub(stash_svg, text)

    def style_repl(match: re.Match) -> str:
        return f'<link rel="stylesheet" href="{write_asset("css", match.group(2))}">'

    def script_repl(match: re.Match) -> str:
        attrs, body = match.group(1), match.group(2)
        lowered = attrs.lower()
        if "src=" in lowered or "application/ld+json" in lowered:
            return match.group(0)
        if not body.strip():
            return match.group(0)
        type_attr = ' type="module"' if "module" in lowered else ""
        return f'<script{type_attr} src="{write_asset("js", body)}"></script>'

    text = STYLE_RE.sub(style_repl, text)
    text = SCRIPT_RE.sub(script_repl, text)
    text = re.sub(r"@@SVG(\d+)@@", lambda match: svgs[int(match.group(1))], text)
    text = clean_page_styles(text)

    if svgs and svg_href:
        text = SVG_LINK_RE.sub("", text)
        text = text.replace("</head>", f'<link rel="stylesheet" href="{svg_href}" data-okf-svg-css>\n</head>', 1)
        used.add(Path(svg_href).name)
    else:
        text = SVG_LINK_RE.sub("", text)

    text = fingerprint_assets(text)
    used.update(ASSET_REF_RE.findall(text))
    if re.search(r'\sstyle="', text):
        raise ValueError(f"Inline style attribute left in {path}")
    if re.search(r"<style\b", text, re.I):
        raise ValueError(f"Inline style block left in {path}")
    if text != original:
        path.write_text(text, encoding="utf-8")


def main() -> int:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    pages = [
        path
        for path in sorted(ROOT.rglob("*.html"))
        if not any(part in SKIP_DIRS for part in path.relative_to(ROOT).parts)
    ]

    svg_cache: dict[str, str] = {}
    svg_css: list[str] = []
    for path in pages:
        text = path.read_text(encoding="utf-8")
        for match in SVG_RE.finditer(text):
            raw = match.group(0)
            if raw in svg_cache:
                continue
            part: list[str] = []
            svg_cache[raw] = clean_svg(raw, part)
            svg_css.extend(part)
    svg_href = write_asset("css", MERMAID_CSS + "\n" + "\n".join(svg_css)) if svg_css else ""

    used: set[str] = set()
    if svg_href:
        used.add(Path(svg_href).name)
    for path in pages:
        process(path, used, svg_href, svg_cache)

    for asset in OUT_DIR.iterdir():
        if asset.is_file() and asset.name not in used:
            asset.unlink()
    print(f"harden_inline.py: moved inline CSS/JS to {OUT_DIR.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
