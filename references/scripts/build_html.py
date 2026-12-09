#!/usr/bin/env python3
"""Generate static, indexable HTML pages from the OKF Markdown concepts.

Run from anywhere:
    python3 references/scripts/build_html.py

Requires `pandoc` and `pyyaml`. The generated HTML files are committed, so the
Docker image does not need pandoc at runtime.
"""
from __future__ import annotations

import html
import json
import posixpath
import re
import subprocess
import sys
from pathlib import Path
from string import Template

import yaml

from site_dates import last_modified

ROOT = Path(__file__).resolve().parents[2]
VERSION = (ROOT / "VERSION").read_text(encoding="utf-8").strip()
BASE = "https://okf.enlightened.services"
CONTENT_DIRS = ("modules", "references", "showcase")
SKIP_REL = {"index.md"}  # Root index.md would overwrite the custom landing page.
CORE_PAGES = [
    ("/", "1.0", "weekly"),
    ("/references/lessons/course-overview.html", "0.9", "weekly"),
    ("/references/lessons/course-studio.html", "0.9", "weekly"),
    ("/viz.html", "0.6", "monthly"),
    ("/privacy.html", "0.3", "yearly"),
    ("/changelog.html", "0.4", "monthly"),
]

# Dutch lesson slugs whose English translation uses a different filename.
# Keep hreflang and the language switch pointing at the matching English page.
EN_SLUG = {
    "modules/00-opruimen-ontdubbelen-en-structureren.md": "modules/00-cleanup-deduplicate-and-structure.md",
}

CLOUDFLARE_BEACON = """<!-- Cloudflare Web Analytics -->
<script type='module' src='https://static.cloudflareinsights.com/beacon.min.js' data-cf-beacon='{"token": "5937d665259c49fc8bcb509031ae8659"}'></script>
<!-- End Cloudflare Web Analytics -->"""

PAGE_TEMPLATE = Template("""<!DOCTYPE html>
<html lang="nl">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>$title — OKF Cursus</title>
<meta name="description" content="$description" />
<meta name="robots" content="index, follow, max-image-preview:large" />
<meta name="theme-color" content="#0b1120" />
<link rel="canonical" href="$canonical" />
<link rel="alternate" hreflang="nl" href="$canonical" />
<link rel="alternate" hreflang="en" href="$en_canonical" />
<link rel="alternate" hreflang="x-default" href="$canonical" />
<meta property="og:type" content="article" />
<meta property="og:url" content="$canonical" />
<meta property="og:title" content="$title — OKF Cursus" />
<meta property="og:description" content="$description" />
<meta property="og:site_name" content="OKF Cursus" />
<meta property="og:locale" content="nl_NL" />
<meta property="og:image" content="$base/og-image.png" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="$title — OKF Cursus" />
<meta name="twitter:description" content="$description" />
<meta name="twitter:image" content="$base/og-image.png" />
<link rel="sitemap" type="application/xml" href="/sitemap.xml" />
<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
<link rel="icon" href="/favicon.png" type="image/png" sizes="64x64" />
<script type="application/ld+json">
$json_ld
</script>
<style>
  :root { color-scheme: dark; }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    background: #0b1120;
    color: #cbd5e1;
    font-family: system-ui, -apple-system, 'Segoe UI', sans-serif;
    line-height: 1.7;
    -webkit-font-smoothing: antialiased;
  }
  a { color: #7dd3fc; text-decoration: none; }
  a:hover { text-decoration: underline; }
  a:focus-visible, summary:focus-visible { outline: 2px solid #7dd3fc; outline-offset: 3px; }
  .site-header {
    max-width: 860px;
    margin: 0 auto;
    padding: 26px 24px 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 18px;
    flex-wrap: wrap;
  }
  .brand { color: #f8fafc; font-weight: 800; letter-spacing: -0.01em; }
  .site-header nav { display: flex; gap: 16px; flex-wrap: wrap; font-size: 13px; }
  main { max-width: 760px; margin: 0 auto; padding: 34px 24px 64px; }
  .breadcrumb { margin: 0 0 20px; color: #94a3b8; font-size: 13px; }
  h1 {
    margin: 0 0 24px;
    color: #f8fafc;
    font-size: clamp(30px, 5vw, 42px);
    line-height: 1.16;
    letter-spacing: -0.025em;
  }
  h2 { margin: 40px 0 10px; color: #f8fafc; font-size: 22px; line-height: 1.3; }
  h3 { margin: 28px 0 8px; color: #e2e8f0; font-size: 17px; line-height: 1.4; }
  h4 { margin: 22px 0 6px; color: #e2e8f0; font-size: 15px; }
  p, ul, ol, blockquote, table, pre, details { margin: 0 0 16px; }
  ul, ol { padding-left: 24px; }
  li { margin: 4px 0; }
  strong { color: #f8fafc; }
  blockquote {
    padding: 14px 18px;
    border-left: 4px solid #38bdf8;
    border-radius: 0 8px 8px 0;
    background: #111827;
    color: #e2e8f0;
  }
  blockquote p:last-child { margin-bottom: 0; }
  code {
    padding: 2px 5px;
    border-radius: 4px;
    background: #111827;
    color: #e2e8f0;
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    font-size: 0.9em;
  }
  pre {
    padding: 14px 16px;
    border: 1px solid #1e293b;
    border-radius: 10px;
    background: #111827;
    overflow-x: auto;
    font-size: 13px;
    line-height: 1.55;
  }
  pre code { padding: 0; background: none; font-size: inherit; }
  pre.mermaid {
    margin: 0 0 20px;
    padding: 18px;
    border: 1px solid #1e293b;
    border-radius: 10px;
    background: #0f172a;
    text-align: center;
    overflow-x: auto;
  }
  pre.mermaid svg { max-width: 100%; height: auto; }
  table {
    width: 100%;
    border-collapse: collapse;
    display: block;
    overflow-x: auto;
    font-size: 14px;
  }
  th, td { padding: 8px 10px; border: 1px solid #334155; text-align: left; vertical-align: top; }
  th { background: #111827; color: #f8fafc; }
  hr { margin: 34px 0; border: 0; border-top: 1px solid #1e293b; }
  details {
    padding: 12px 16px;
    border: 1px solid #1e293b;
    border-radius: 10px;
    background: #0f172a;
  }
  summary { color: #7dd3fc; cursor: pointer; font-weight: 600; }
  .footnotes { color: #94a3b8; font-size: 14px; }
  .footnotes hr { margin: 20px 0; }
  .page-footer {
    margin-top: 48px;
    padding-top: 20px;
    border-top: 1px solid #1e293b;
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 14px;
    font-size: 14px;
  }
  .lesson-nav {
    margin-top: 34px;
    padding-top: 18px;
    border-top: 1px solid #1e293b;
    display: flex;
    justify-content: space-between;
    gap: 16px;
    flex-wrap: wrap;
    font-size: 14px;
  }
  .site-footer {
    max-width: 760px;
    margin: 0 auto;
    padding: 30px 24px 40px;
    border-top: 1px solid #1e293b;
    color: #94a3b8;
    font-size: 13px;
  }
  .footer-inner {
    display: grid;
    grid-template-columns: minmax(0, 1.1fr) minmax(0, 1.7fr);
    gap: 18px 32px;
    align-items: start;
  }
  .footer-brand a { color: #f8fafc; font-size: 15px; font-weight: 800; text-decoration: none; }
  .footer-brand a:hover { color: #7dd3fc; }
  .footer-brand p { margin: 6px 0 0; max-width: 36ch; line-height: 1.55; }
  .footer-nav { display: flex; flex-wrap: wrap; gap: 8px 18px; justify-content: flex-end; }
  .footer-nav a { color: #cbd5e1; text-decoration: none; }
  .footer-nav a:hover { color: #7dd3fc; text-decoration: underline; }
  .footer-meta {
    grid-column: 1 / -1;
    margin: 0;
    padding-top: 14px;
    border-top: 1px solid #1e293b;
    color: #64748b;
    font-size: 12px;
  }
  .footer-meta a { color: #94a3b8; }
  .site-version {
    display: inline-block;
    padding: 1px 6px;
    border: 1px solid #334155;
    border-radius: 999px;
    color: #94a3b8;
    font-size: 11px;
    font-variant-numeric: tabular-nums;
    text-decoration: none;
  }
  .site-version:hover { color: #7dd3fc; border-color: #38bdf8; text-decoration: none; }
  @media (max-width: 640px) {
    .footer-inner { grid-template-columns: 1fr; gap: 14px; }
    .footer-nav { justify-content: flex-start; }
  }
  .source-note { color: #94a3b8; }
</style>
</head>
<body id="top">
<header class="site-header">
  <a class="brand" href="/">OKF Cursus</a>
  <nav aria-label="Hoofdnavigatie">
    <a href="/references/lessons/course-overview.html">Cursusoverzicht</a>
    <a href="/references/lessons/course-studio.html">Course Studio</a>
    <a href="/viz.html">Kennisgraaf</a>
    <a href="$en_page" lang="en" hreflang="en">English</a>
  </nav>
</header>
<main>
  <p class="breadcrumb">$breadcrumb</p>
  <h1>$title</h1>
  <article>
$body
  </article>
  $lesson_nav
  <footer class="page-footer">
    <a href="/references/lessons/course-overview.html">← Terug naar het cursusoverzicht</a>
    <span class="source-note"><a href="$source_href">Bekijk de bron (Markdown)</a></span>
  </footer>
</main>
<footer class="site-footer">
  <div class="footer-inner">
    <div class="footer-brand">
      <a href="/">OKF Cursus</a>
      <p>Kennis vastleggen in gewone tekst, voor mensen en AI.</p>
    </div>
    <nav class="footer-nav" aria-label="Voetnavigatie">
      <a href="/references/lessons/course-overview.html">Cursusoverzicht</a>
      <a href="/references/lessons/course-studio.html">Course Studio</a>
      <a href="/viz.html">Kennisgraaf</a>
      <a href="/privacy.html">Privacy</a>
      <a href="/changelog.html">Wijzigingen</a>
      <a href="$en_page" lang="en" hreflang="en">English</a>
      <a href="#top">Naar boven ↑</a>
    </nav>
    <p class="footer-meta">© 2026 <a href="https://enlightened.services" target="_blank" rel="noopener">enlightened.services</a> · Licensed under <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC-BY-4.0</a> · <a class="site-version" href="/changelog.html">v$version</a></p>
  </div>
</footer>
$mermaid_script
$cloudflare_beacon
</body>
</html>
""")


def iter_markdown() -> list[tuple[Path, str]]:
    pages: list[tuple[Path, str]] = []
    for directory in CONTENT_DIRS:
        for path in sorted((ROOT / directory).rglob("*.md")):
            rel = path.relative_to(ROOT).as_posix()
            if rel in SKIP_REL:
                continue
            pages.append((path, rel))
    return pages


def split_frontmatter(text: str) -> tuple[dict, str]:
    if not text.startswith("---"):
        return {}, text
    match = re.match(r"---\s*\n(.*?)\n---\s*\n?", text, re.S)
    if not match:
        return {}, text
    try:
        meta = yaml.safe_load(match.group(1)) or {}
    except yaml.YAMLError:
        meta = {}
    if not isinstance(meta, dict):
        meta = {}
    return meta, text[match.end():]


def extract_title(meta: dict, body: str, rel: str) -> tuple[str, str]:
    title = str(meta.get("title", "")).strip()
    match = re.match(r"\s*#\s+(.+?)\s*\n", body)
    if match:
        if not title:
            title = match.group(1).strip()
        body = body[match.end():].lstrip("\n")
    if not title:
        title = Path(rel).stem.replace("-", " ").title()
    return title, body


def extract_description(meta: dict, body: str, title: str) -> str:
    description = str(meta.get("description", "")).strip()
    if not description:
        for block in re.split(r"\n\s*\n", body):
            block = block.strip()
            if not block or block.startswith(("#", "|", "```", ">", "-", "*", "<")):
                continue
            description = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", block)
            description = re.sub(r"[*_`#>]", "", description)
            break
    description = re.sub(r"\s+", " ", description).strip()
    if not description:
        description = f"{title} — onderdeel van de Nederlandstalige OKF-cursus."
    if len(description) > 160:
        description = description[:157].rstrip() + "..."
    return description


def render_markdown(body: str) -> str:
    try:
        proc = subprocess.run(
            ["pandoc", "--from", "gfm+footnotes", "--to", "html5", "--wrap=none"],
            input=body,
            text=True,
            capture_output=True,
            check=True,
        )
    except FileNotFoundError as exc:
        raise SystemExit("pandoc is niet gevonden. Installeer pandoc om de HTML-pagina's te genereren.") from exc
    except subprocess.CalledProcessError as exc:
        raise SystemExit(f"pandoc faalde: {exc.stderr}") from exc
    rendered = re.sub(
        r'<pre class="mermaid"><code>(.*?)</code></pre>',
        r'<pre class="mermaid">\1</pre>',
        proc.stdout,
        flags=re.S,
    )
    return rendered


def rewrite_links(rendered: str, rel: str, generated_md: set[str]) -> str:
    def repl(match: re.Match) -> str:
        raw = html.unescape(match.group(1))
        if re.match(r"^(?:[a-z][a-z0-9+.-]*:|#)", raw, re.I):
            return match.group(0)
        path, frag_sep, fragment = raw.partition("#")
        path, query_sep, query = path.partition("?")
        if not path:
            return match.group(0)

        target = None
        if path.endswith(".md"):
            norm = posixpath.normpath(posixpath.join(posixpath.dirname(rel), path))
            if norm in generated_md:
                target = norm[:-3] + ".html"
            elif norm == "index.md":
                target = "index.html"
        elif path.endswith("/"):
            norm = posixpath.normpath(posixpath.join(posixpath.dirname(rel), path, "index.md"))
            if norm in generated_md:
                target = norm[:-3] + ".html"

        if not target:
            return match.group(0)

        new_path = posixpath.relpath(target, start=posixpath.dirname(rel))
        new_href = new_path + (("?" + query) if query_sep else "") + (("#" + fragment) if frag_sep else "")
        return f'href="{html.escape(new_href, quote=True)}"'

    return re.sub(r'href="([^"]+)"', repl, rendered)


MERMAID_SCRIPT = """<script src="/assets/vendor/mermaid.min.js"></script>
<script>
if (window.mermaid) {
  mermaid.initialize({
    startOnLoad: false,
    theme: 'dark',
    themeVariables: {
      background: '#0f172a',
      mainBkg: '#111827',
      primaryColor: '#111827',
      primaryTextColor: '#e5e7eb',
      primaryBorderColor: '#38bdf8',
      lineColor: '#64748b',
      secondaryColor: '#1e293b',
      tertiaryColor: '#0f172a',
      fontFamily: 'system-ui, -apple-system, Segoe UI, sans-serif'
    }
  });
  mermaid.run();
}
</script>"""


def mermaid_script_for(body_html: str) -> str:
    return MERMAID_SCRIPT if '<pre class="mermaid"' in body_html else ""


def build_page(rel: str, title: str, description: str, meta: dict, body_html: str,
               source_href: str, lesson_nav: str, mermaid_script: str) -> str:
    canonical = f"{BASE}/{rel[:-3]}.html"
    en_canonical = f"{BASE}/en/{EN_SLUG.get(rel, rel)[:-3]}.html"
    page_type = str(meta.get("type", "")).strip()
    if page_type == "Course Module":
        ld_type = "LearningResource"
    elif page_type:
        ld_type = "TechArticle"
    else:
        ld_type = "WebPage"
    ld = {
        "@context": "https://schema.org",
        "@type": ld_type,
        "name": title,
        "headline": title,
        "description": description,
        "url": canonical,
        "inLanguage": "nl",
        "isPartOf": {"@id": f"{BASE}/#website"},
        "publisher": {"@id": "https://enlightened.services/#organization"},
        "about": {"@type": "Thing", "name": "Open Knowledge Format"},
    }
    if ld_type == "LearningResource":
        ld["learningResourceType"] = "Les"
        ld["educationalLevel"] = "Beginner tot gevorderd"
    breadcrumb = (
        '<a href="/">Home</a> / '
        '<a href="/references/lessons/course-overview.html">Cursusoverzicht</a> / '
        f'<span>{html.escape(title)}</span>'
    )
    return PAGE_TEMPLATE.substitute(
        title=html.escape(title),
        description=html.escape(description, quote=True),
        canonical=canonical,
        en_canonical=en_canonical,
        en_page=en_canonical,
        version=VERSION,
        base=BASE,
        json_ld=json.dumps(ld, ensure_ascii=False, indent=2),
        breadcrumb=breadcrumb,
        body=body_html,
        lesson_nav=lesson_nav,
        source_href=html.escape(source_href, quote=True),
        mermaid_script=mermaid_script,
        cloudflare_beacon=CLOUDFLARE_BEACON,
    )


def source_for_url(url: str) -> Path:
    overrides = {
        "/": ROOT / "index.html",
        "/en/": ROOT / "en" / "index.html",
    }
    if url in overrides:
        return overrides[url]
    if url.endswith("/"):
        return ROOT / url.strip("/") / "index.html"
    return ROOT / url.lstrip("/")


def write_sitemap(generated_html: list[str]) -> None:
    entries: dict[str, tuple[str, str, Path]] = {
        path: (priority, freq, source_for_url(path))
        for path, priority, freq in CORE_PAGES
    }
    for path in generated_html:
        if path.startswith("/modules/"):
            priority, freq = "0.8", "monthly"
        elif path.startswith("/references/"):
            priority, freq = "0.6", "monthly"
        else:
            priority, freq = "0.5", "monthly"
        entries[path] = (priority, freq, source_for_url(path))

    # Include the English branch in the canonical sitemap. Exclude pages that
    # robots.txt deliberately keeps out of the index.
    skip_en = {"/en/references/lessons/lesson-01-interactive.html", "/en/404.html"}
    for path in sorted((ROOT / "en").rglob("*.html")):
        rel = path.relative_to(ROOT / "en").as_posix()
        url = "/en/" if rel == "index.html" else f"/en/{rel}"
        if url in skip_en:
            continue
        body = url[len("/en"):]
        if body.startswith("/modules/"):
            priority, freq = "0.8", "monthly"
        elif body.startswith("/references/"):
            priority, freq = "0.6", "monthly"
        else:
            priority, freq = "0.5", "monthly"
        entries[url] = (priority, freq, source_for_url(url))

    lines = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ]
    for path in sorted(entries, key=lambda p: (p != "/", p)):
        priority, freq, source = entries[path]
        lines += [
            "  <url>",
            f"    <loc>{html.escape(BASE + path)}</loc>",
            f"    <lastmod>{last_modified(ROOT, source)}</lastmod>",
            f"    <changefreq>{freq}</changefreq>",
            f"    <priority>{priority}</priority>",
            "  </url>",
        ]
    lines.append("</urlset>")
    (ROOT / "sitemap.xml").write_text("\n".join(lines) + "\n", encoding="utf-8")


def main() -> int:
    pages = iter_markdown()
    generated_md = {rel for _, rel in pages}
    titles: dict[str, str] = {}
    bodies: dict[str, str] = {}
    metas: dict[str, dict] = {}
    descriptions: dict[str, str] = {}

    for path, rel in pages:
        text = path.read_text(encoding="utf-8")
        meta, body = split_frontmatter(text)
        title, body = extract_title(meta, body, rel)
        description = extract_description(meta, body, title)
        titles[rel], bodies[rel], metas[rel], descriptions[rel] = title, body, meta, description

    module_pages = sorted(
        rel for rel in generated_md
        if rel.startswith("modules/") and re.match(r"modules/\d", rel)
    )

    generated_html: list[str] = []
    for path, rel in pages:
        body_html = render_markdown(bodies[rel])
        body_html = rewrite_links(body_html, rel, generated_md)
        source_href = posixpath.basename(rel)

        lesson_nav = ""
        if rel in module_pages:
            idx = module_pages.index(rel)
            links = []
            if idx > 0:
                prev_rel = module_pages[idx - 1]
                links.append(
                    f'<a href="{posixpath.basename(prev_rel)[:-3]}.html">← {html.escape(titles[prev_rel])}</a>'
                )
            if idx + 1 < len(module_pages):
                next_rel = module_pages[idx + 1]
                links.append(
                    f'<a href="{posixpath.basename(next_rel)[:-3]}.html">{html.escape(titles[next_rel])} →</a>'
                )
            if links:
                lesson_nav = '<nav class="lesson-nav" aria-label="Lesnavigatie">' + "".join(links) + "</nav>"

        output = build_page(
            rel=rel,
            title=titles[rel],
            description=descriptions[rel],
            meta=metas[rel],
            body_html=body_html,
            source_href=source_href,
            lesson_nav=lesson_nav,
            mermaid_script=mermaid_script_for(body_html),
        )
        out_path = ROOT / (rel[:-3] + ".html")
        out_path.write_text(output, encoding="utf-8")
        generated_html.append("/" + rel[:-3] + ".html")
        print("geschreven:", out_path.relative_to(ROOT))

    write_sitemap(generated_html)
    print(f"klaar: {len(generated_html)} HTML-pagina's + sitemap.xml")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
