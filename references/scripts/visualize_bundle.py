#!/usr/bin/env python3
"""Generate a self-contained interactive HTML Knowledge Graph viewer for any OKF v0.3 bundle.

Implements an OKF v0.3 static consumer (§3.2, §5.3, §5.4, §5.5, §6.4):
- Parses all concepts under the bundle root.
- Calculates Trust Tiers (human-reviewed, machine-confirmed, unverified),
  lifecycle status, and staleness.
- Extracts directed graph edges from both Markdown body links (§6.1) and
  in-bundle frontmatter path fields (§6.2).
- Embeds the bundle graph as a JSON payload inside a single-file HTML viewer
  powered by Cytoscape.js and Marked.js.

Usage:
    python3 references/scripts/visualize_bundle.py . --out viz.html
"""

from __future__ import annotations

import argparse
import json
import os
import re
import sys
import urllib.parse
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import yaml

DATETIME_RE = re.compile(r"^\d{4}-\d{2}-\d{2}[Tt]\d{2}:\d{2}:\d{2}(\.\d+)?([Zz]|[+-]\d{2}:\d{2})$")
DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
LINK_RE = re.compile(r"(?<!!)\[[^\]]*\]\(\s*<?([^)\s>]+)>?(?:\s+\"[^\"]*\")?\s*\)")
INLINE_CODE_RE = re.compile(r"`[^`]*`")
SCHEME_RE = re.compile(r"^[a-zA-Z][a-zA-Z0-9+.-]*:")


class _Loader(yaml.SafeLoader):
    pass


_Loader.yaml_implicit_resolvers = {
    ch: [(tag, rx) for tag, rx in resolvers if tag != "tag:yaml.org,2002:timestamp"]
    for ch, resolvers in yaml.SafeLoader.yaml_implicit_resolvers.items()
}


def parse_ts(val: Any) -> datetime | None:
    if not isinstance(val, str):
        return None
    try:
        if DATE_RE.match(val):
            return datetime.fromisoformat(val + "T00:00:00+00:00")
        if DATETIME_RE.match(val):
            return datetime.fromisoformat(val.upper().replace("Z", "+00:00"))
    except ValueError:
        return None
    return None


def as_list(val: Any) -> list[Any]:
    if val is None or val == "" or val == []:
        return []
    return val if isinstance(val, list) else [val]


def split_frontmatter(text: str) -> tuple[dict[str, Any] | None, str]:
    lines = text.splitlines()
    if not lines or lines[0].rstrip("\r") != "---":
        return None, text
    for idx in range(1, len(lines)):
        if lines[idx].rstrip("\r") == "---":
            try:
                meta = yaml.load("\n".join(lines[1:idx]), Loader=_Loader) or {}
            except yaml.YAMLError:
                return None, text
            if not isinstance(meta, dict):
                return None, text
            return meta, "\n".join(lines[idx + 1 :])
    return None, text


def prose_targets(body: str) -> list[str]:
    targets: list[str] = []
    fence = None
    for line in body.splitlines():
        stripped = line.lstrip()
        if fence is None and stripped.startswith(("```", "~~~")):
            fence = stripped[:3]
            continue
        if fence is not None:
            if stripped.startswith(fence):
                fence = None
            continue
        if line.startswith(("    ", "\t")):
            continue
        clean_line = INLINE_CODE_RE.sub("", line)
        targets.extend(LINK_RE.findall(clean_line))
    return targets


def resolve_concept_id(bundle_root: Path, source_file: Path, raw_target: str, known_ids: set[str]) -> str | None:
    if not isinstance(raw_target, str) or " " in raw_target or SCHEME_RE.match(raw_target) or raw_target.startswith(("//", "#")):
        return None
    clean = urllib.parse.unquote(raw_target.split("#", 1)[0].split("?", 1)[0])
    if not clean:
        return None
    base = bundle_root if clean.startswith("/") else source_file.parent
    candidate = Path(os.path.normpath(base / clean.lstrip("/"))).resolve()
    try:
        rel = candidate.relative_to(bundle_root.resolve()).as_posix()
    except ValueError:
        return None
    if rel.endswith(".md"):
        cid = rel[:-3]
        return cid if cid in known_ids else None
    return None


def compute_trust_tier(meta: dict[str, Any]) -> str:
    gen = meta.get("generated")
    gen_at = parse_ts(gen.get("at")) if isinstance(gen, dict) else None
    current_actors: list[str] = []
    for ev in as_list(meta.get("verified")):
        if not isinstance(ev, dict) or not ev.get("by") or not ev.get("at"):
            continue
        ev_at = parse_ts(ev.get("at"))
        if ev_at is None:
            continue
        if gen_at is None or ev_at >= gen_at:
            current_actors.append(str(ev["by"]))
    if not current_actors:
        return "unverified"
    if any(a.startswith("human:") for a in current_actors):
        return "human-reviewed"
    return "machine-confirmed"


HTML_TEMPLATE = """<!DOCTYPE html>
<html lang="nl">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="description" content="Interactieve kennisgraaf van de OKF-cursus: verken concepten, types, statussen, bronnen en onderlinge links." />
<meta name="robots" content="index, follow, max-image-preview:large" />
<meta name="theme-color" content="#0f172a" />
<link rel="canonical" href="https://okf.enlightened.services/viz.html" />
<link rel="alternate" hreflang="nl" href="https://okf.enlightened.services/viz.html" />
<link rel="alternate" hreflang="en" href="https://okf.enlightened.services/en/viz.html" />
<link rel="alternate" hreflang="x-default" href="https://okf.enlightened.services/viz.html" />
<meta property="og:type" content="website" />
<meta property="og:url" content="https://okf.enlightened.services/viz.html" />
<meta property="og:title" content="__TITLE__" />
<meta property="og:description" content="Interactieve kennisgraaf van de OKF-cursus: verken concepten, types, statussen, bronnen en onderlinge links." />
<meta property="og:site_name" content="OKF Cursus" />
<meta property="og:locale" content="nl_NL" />
<meta property="og:image" content="https://okf.enlightened.services/og-image.png" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="__TITLE__" />
<meta name="twitter:description" content="Interactieve kennisgraaf van de OKF-cursus: verken concepten, types, statussen, bronnen en onderlinge links." />
<meta name="twitter:image" content="https://okf.enlightened.services/og-image.png" />
<link rel="sitemap" type="application/xml" href="/sitemap.xml" />
<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
<link rel="icon" href="/favicon.png" type="image/png" sizes="64x64" />
<title>__TITLE__</title>
<script src="/assets/vendor/cytoscape.min.js"></script>
<script src="/assets/vendor/marked.umd.js"></script>
<style>
  * { box-sizing: border-box; }
  body { margin: 0; font-family: system-ui, -apple-system, sans-serif; display: flex; height: 100vh; background: #0f172a; color: #e2e8f0; }
  #left { flex: 1; display: flex; flex-direction: column; min-width: 0; }
  header { padding: 12px 18px; background: #1e293b; border-bottom: 1px solid #334155; display: flex; gap: 12px; align-items: center; flex-wrap: wrap; }
  header h1 { font-size: 16px; margin: 0; color: #f8fafc; margin-right: auto; }
  input, select { background: #0f172a; color: #f8fafc; border: 1px solid #475569; border-radius: 6px; padding: 6px 10px; font-size: 13px; }
  #graph-wrap { flex: 1; position: relative; min-height: 0; }
  #cy { position: absolute; inset: 0; }
  #right { width: 420px; background: #1e293b; border-left: 1px solid #334155; overflow-y: auto; padding: 20px; }
  #legend {
    background: #0f172a; border: 1px solid #334155; border-radius: 8px;
    padding: 8px 10px; display: flex; flex-wrap: wrap; gap: 6px 12px;
    margin-bottom: 14px; font-size: 11px;
  }
  #legend .item { display: flex; align-items: center; gap: 4px; color: #cbd5e1; }
  #legend .dot { width: 8px; height: 8px; border-radius: 50%; }
  .viz-intro { color: #94a3b8; }
  .viz-title { color: #94a3b8; font-size: 13px; }
  .viz-ref { color: #64748b; }
  .badge-tag { background: #334155; color: #cbd5e1; }
  .badge-type { color: #0f172a; }
  #tooltip {
    position: fixed; pointer-events: none; z-index: 100;
    background: #0b1120; border: 1px solid #38bdf8; border-radius: 6px;
    padding: 4px 8px; font-size: 12px; color: #e2e8f0; max-width: 320px;
  }
  #tooltip[hidden] { display: none; }
  .dot.type-0, .badge-type.type-0 { background: #38bdf8; }
  .dot.type-1, .badge-type.type-1 { background: #34d399; }
  .dot.type-2, .badge-type.type-2 { background: #fbbf24; }
  .dot.type-3, .badge-type.type-3 { background: #f472b6; }
  .dot.type-4, .badge-type.type-4 { background: #a78bfa; }
  .dot.type-5, .badge-type.type-5 { background: #fb923c; }
  .dot.type-6, .badge-type.type-6 { background: #2dd4bf; }
  .dot.type-7, .badge-type.type-7 { background: #f87171; }
  #copyright {
    margin-top: 20px; padding-top: 12px; border-top: 1px solid #334155;
    color: #94a3b8; font-size: 11px;
  }
  #copyright a { color: #94a3b8; text-decoration: none; }
  #copyright a:hover { color: #38bdf8; }
  #copyright .site-version {
    display: inline-block; margin-left: 4px; padding: 0 5px;
    border: 1px solid #334155; border-radius: 999px; font-size: 10px;
    text-decoration: none;
  }
  #copyright .site-version:hover { color: #7dd3fc; border-color: #38bdf8; text-decoration: none; }
  .toolbar-btn {
    background: #0f172a; color: #f8fafc; border: 1px solid #475569;
    border-radius: 6px; padding: 6px 10px; font-size: 12px; cursor: pointer;
    text-decoration: none; display: inline-flex; align-items: center; white-space: nowrap;
  }
  .toolbar-btn:hover { border-color: #38bdf8; color: #38bdf8; }
  header label { display: flex; align-items: center; gap: 5px; font-size: 12px; color: #cbd5e1; }
  .badge { display: inline-block; padding: 2px 8px; border-radius: 999px; font-size: 11px; font-weight: 600; margin-right: 6px; margin-bottom: 6px; }
  .tier-human-reviewed { background: #065f46; color: #a7f3d0; }
  .tier-machine-confirmed { background: #1e40af; color: #bfdbfe; }
  .tier-unverified { background: #475569; color: #e2e8f0; }
  .status-deprecated { background: #7f1d1d; color: #fecaca; }
  .status-draft { background: #78350f; color: #fde68a; }
  .stale { background: #9a3412; color: #ffedd5; }
  #detail h2 { margin-top: 6px; font-size: 20px; color: #f8fafc; }
  .cid { font-family: monospace; font-size: 12px; color: #94a3b8; margin-bottom: 10px; }
  #body-md { font-size: 14px; line-height: 1.6; color: #cbd5e1; border-top: 1px solid #334155; margin-top: 14px; padding-top: 14px; }
  #body-md pre { background: #0f172a; padding: 10px; border-radius: 6px; overflow-x: auto; }
  #body-md code { font-family: monospace; font-size: 12.5px; }
  #body-md table { border-collapse: collapse; width: 100%; font-size: 12.5px; }
  #body-md th, #body-md td { border: 1px solid #334155; padding: 6px 8px; text-align: left; }
  .backlinks { margin-top: 18px; border-top: 1px solid #334155; padding-top: 12px; font-size: 13px; }
  .backlinks a { color: #38bdf8; cursor: pointer; text-decoration: none; }
</style>
</head>
<body>
  <div id="left">
    <header>
      <a class="toolbar-btn" href="index.html" title="Terug naar de introductie">← Terug</a>
      <h1>__TITLE__</h1>
      <input id="search" type="search" placeholder="Zoek op titel, ID of tag..." />
      <select id="typeFilter" aria-label="Filter op soort"><option value="">Alle soorten</option></select>
      <select id="layoutSelect" aria-label="Grafiekindeling">
        <option value="cose">Krachtgericht (COSE)</option>
        <option value="breadthfirst">Hiërarchie</option>
        <option value="concentric">Concentrisch</option>
        <option value="circle">Cirkel</option>
      </select>
      <label><input type="checkbox" id="labelsToggle" /> Titels</label>
      <button class="toolbar-btn" id="resetView">Herstel</button>
    </header>
    <div id="graph-wrap">
      <div id="cy"></div>
    </div>
  </div>
  <div id="right">
    <div id="legend"></div>
    <div id="detail">
      <p class="viz-intro">Beweeg over een punt voor de titel. Klik op een punt om de kenniskaart, status en bronnen te bekijken. Zet <b>Titels</b> aan om alle titels te tonen.</p>
    </div>
    <div id="copyright">© 2026 <a href="https://enlightened.services" target="_blank" rel="noopener">enlightened.services</a> · <a href="/privacy.html">Privacy</a> · <a class="site-version" href="/changelog.html">v0.2</a></div>
  </div>
  <div id="tooltip" hidden></div>
<script>
const BUNDLE = __BUNDLE_JSON__;
const palette = ["#38bdf8", "#34d399", "#fbbf24", "#f472b6", "#a78bfa", "#fb923c", "#2dd4bf", "#f87171"];
const types = [...new Set(BUNDLE.concepts.map(c => c.type))].sort();
const typeColor = Object.fromEntries(types.map((t, i) => [t, palette[i % palette.length]]));
const typeClass = Object.fromEntries(types.map((t, i) => [t, `type-${i % palette.length}`]));
const typeLabel = {
  "Course Module": "Les",
  "Reference": "Naslag",
  "Table": "Tabel",
  "Metric": "Metriek",
  "Attested Computation": "Bewezen berekening",
  "Playbook": "Stappenplan",
  "Hands-On Lab": "Lab"
};
const labelForType = t => typeLabel[t] || t;

const tf = document.getElementById("typeFilter");
types.forEach(t => { const o = document.createElement("option"); o.value = t; o.textContent = labelForType(t); tf.appendChild(o); });

const byId = Object.fromEntries(BUNDLE.concepts.map(c => [c.id, c]));
const backlinks = Object.fromEntries(BUNDLE.concepts.map(c => [c.id, []]));
const degree = Object.fromEntries(BUNDLE.concepts.map(c => [c.id, 0]));
BUNDLE.edges.forEach(e => {
  if (backlinks[e.target]) backlinks[e.target].push(e.source);
  if (degree[e.source] !== undefined) degree[e.source]++;
  if (degree[e.target] !== undefined) degree[e.target]++;
});

const shortLabel = (s) => (s.length > 34 ? s.slice(0, 31) + "…" : s);

const cy = window.cy = cytoscape({
  container: document.getElementById("cy"),
  elements: [
    ...BUNDLE.concepts.map(c => ({ data: {
      id: c.id, label: shortLabel(c.title), fullTitle: c.title, type: c.type,
      color: typeColor[c.type], size: 16 + Math.min(24, degree[c.id] * 3)
    }})),
    ...BUNDLE.edges.map((e, i) => ({ data: { id: "e" + i, source: e.source, target: e.target, kind: e.kind } }))
  ],
  style: [
    { selector: "node", style: {
        "background-color": "data(color)", "label": "", "color": "#e2e8f0",
        "font-size": "10px", "min-zoomed-font-size": 7,
        "text-valign": "bottom", "text-margin-y": 4,
        "text-wrap": "wrap", "text-max-width": "110px",
        "text-background-color": "#0f172a", "text-background-opacity": 0.85,
        "text-background-padding": "2px",
        "width": "data(size)", "height": "data(size)",
        "border-width": 1, "border-color": "#0f172a"
    }},
    { selector: "node:selected", style: { "label": "data(label)", "border-width": 3, "border-color": "#ffffff" }},
    { selector: "edge", style: {
        "width": 1.2, "line-color": "#475569", "target-arrow-color": "#64748b",
        "target-arrow-shape": "triangle", "arrow-scale": 0.7,
        "curve-style": "bezier", "opacity": 0.55
    }},
    { selector: 'edge[kind = "path_field"]', style: {
        "line-color": "#38bdf8", "target-arrow-color": "#38bdf8", "opacity": 0.75
    }},
    { selector: ".hidden", style: { "display": "none" }},
    { selector: ".dimmed", style: { "opacity": 0.08, "text-opacity": 0.08 }},
    { selector: "edge.dimmed", style: { "opacity": 0.05 }}
  ],
  layout: {
    name: "cose", animate: false, padding: 60,
    nodeRepulsion: 40000, idealEdgeLength: 180, edgeElasticity: 80,
    gravity: 0.15, numIter: 2500, componentSpacing: 200, nodeOverlap: 20
  }
});

const legend = document.getElementById("legend");
legend.innerHTML = types.map(t =>
  `<span class="item"><span class="dot ${typeClass[t]}"></span>${labelForType(t)}</span>`
).join("");

const tooltip = document.getElementById("tooltip");
let tooltipRule = -1;
const tooltipSheet = new CSSStyleSheet();
document.adoptedStyleSheets = [...document.adoptedStyleSheets, tooltipSheet];
cy.on("mouseover", "node", evt => {
  const c = byId[evt.target.id()];
  tooltip.textContent = `${c.title} · ${labelForType(c.type)}`;
  tooltip.hidden = false;
});
cy.on("mousemove", "node", evt => {
  const oe = evt.originalEvent;
  if (!oe) return;
  if (tooltipRule >= 0) tooltipSheet.deleteRule(tooltipRule);
  tooltipRule = tooltipSheet.insertRule(
    `#tooltip{left:${oe.clientX + 12}px;top:${oe.clientY + 12}px}`,
    tooltipSheet.cssRules.length
  );
});
cy.on("mouseout", "node", () => { tooltip.hidden = true; });

function focusNode(n) {
  const hood = n.closedNeighborhood();
  cy.elements().addClass("dimmed");
  hood.removeClass("dimmed");
  n.removeClass("dimmed");
}

function selectConcept(id) {
  const c = byId[id];
  if (!c) return;
  cy.$("node").unselect();
  cy.getElementById(id).select();
  const tierLabel = { "human-reviewed": "menselijk nagekeken", "machine-confirmed": "machine-bevestigd", "unverified": "onbevestigd" };
  const statusLabel = { stable: "actueel", draft: "concept", deprecated: "verouderd" };
  const badges = [
    `<span class="badge badge-type ${typeClass[c.type]}">${labelForType(c.type)}</span>`,
    `<span class="badge tier-${c.trust_tier}">${tierLabel[c.trust_tier] || c.trust_tier}</span>`
  ];
  if (c.status !== "stable") badges.push(`<span class="badge status-${c.status}">${statusLabel[c.status] || c.status}</span>`);
  if (c.stale) badges.push(`<span class="badge stale">verouderd</span>`);
  const tagsHtml = c.tags.map(t => `<span class="badge badge-tag">#${t}</span>`).join("");
  const cited = [...new Set(backlinks[id] || [])];
  const backHtml = cited.length
    ? `<div class="backlinks"><strong>Wordt genoemd door (${cited.length}):</strong><ul>` +
      cited.map(s => `<li><a href="#" data-concept="${s}">${byId[s].title}</a> <span class="viz-ref">(${s})</span></li>`).join("") +
      `</ul></div>`
    : `<div class="backlinks viz-ref">Geen inkomende links.</div>`;
  document.getElementById("detail").innerHTML = `
    <div>${badges.join("")}</div>
    <h2>${c.title}</h2>
    <div class="cid">${c.id}.md</div>
    <p class="viz-title">${c.description || ""}</p>
    <div>${tagsHtml}</div>
    <div id="body-md">${marked.parse(c.body || "")}</div>
    ${backHtml}
  `;
}

cy.on("tap", "node", evt => { selectConcept(evt.target.id()); focusNode(evt.target); });
cy.on("tap", evt => { if (evt.target === cy) cy.elements().removeClass("dimmed"); });

document.getElementById("resetView").onclick = () => {
  cy.elements().removeClass("dimmed");
  cy.fit(undefined, 40);
};
document.getElementById("labelsToggle").addEventListener("change", e => {
  cy.style().selector("node").style("label", e.target.checked ? "data(label)" : "").update();
});

function applyFilters() {
  const q = document.getElementById("search").value.toLowerCase().trim();
  const t = tf.value;
  cy.nodes().forEach(n => {
    const c = byId[n.id()];
    const matchType = !t || c.type === t;
    const matchQ = !q || c.title.toLowerCase().includes(q) || c.id.toLowerCase().includes(q) || c.tags.some(tag => tag.toLowerCase().includes(q));
    n.toggleClass("hidden", !(matchType && matchQ));
  });
  cy.edges().forEach(e => {
    e.toggleClass("hidden", e.source().hasClass("hidden") || e.target().hasClass("hidden"));
  });
}
document.getElementById("search").addEventListener("input", applyFilters);
tf.addEventListener("change", applyFilters);
document.getElementById("layoutSelect").addEventListener("change", e => {
  cy.elements().removeClass("dimmed");
  cy.layout({ name: e.target.value, animate: true, padding: 60, nodeRepulsion: 40000, idealEdgeLength: 180, edgeElasticity: 80, gravity: 0.15, numIter: 2500, componentSpacing: 200, nodeOverlap: 20 }).run();
});
document.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) return;
  const link = event.target.closest("[data-concept]");
  if (!link) return;
  event.preventDefault();
  selectConcept(link.dataset.concept);
});
</script>
<!-- Cloudflare Web Analytics -->
<script type='module' src='https://static.cloudflareinsights.com/beacon.min.js' data-cf-beacon='{"token": "5937d665259c49fc8bcb509031ae8659"}'></script>
<!-- End Cloudflare Web Analytics -->
</body>
</html>
"""


def main() -> int:
    parser = argparse.ArgumentParser(description="Visualize an OKF v0.3 bundle as a single-file interactive HTML graph.")
    parser.add_argument("bundle", type=Path, help="OKF bundle root directory")
    parser.add_argument("--out", type=Path, help="Output HTML file path (default: <bundle>/viz.html)")
    parser.add_argument("--name", help="Display title in the viewer header")
    parser.add_argument("--exclude", action="append", default=[], metavar="PATH",
                        help="skip a path relative to the bundle root (repeatable)")
    args = parser.parse_args()

    bundle_root = args.bundle.resolve()
    if not bundle_root.is_dir():
        print(f"Error: {bundle_root} is not a directory", file=sys.stderr)
        return 2
    excludes = [(bundle_root / item).resolve() for item in args.exclude]

    now = datetime.now(timezone.utc)
    root_title = args.name or "OKF Cursus — Kennisgraaf"

    raw_concepts: dict[str, tuple[Path, dict[str, Any], str]] = {}
    for path in sorted(bundle_root.rglob("*.md")):
        rel_parts = path.relative_to(bundle_root).parts
        if any(p.startswith(".") or p == "node_modules" for p in rel_parts):
            continue
        resolved = path.resolve()
        if any(resolved == item or item in resolved.parents for item in excludes):
            continue
        if path.name in ("index.md", "log.md"):
            continue
        meta, body = split_frontmatter(path.read_text(encoding="utf-8"))
        if not meta or not isinstance(meta.get("type"), str) or not meta["type"].strip():
            continue
        cid = path.relative_to(bundle_root).as_posix()[:-3]
        raw_concepts[cid] = (path, meta, body)

    known_ids = set(raw_concepts)
    concepts_json: list[dict[str, Any]] = []
    edges_set: set[tuple[str, str, str]] = set()

    for cid, (path, meta, body) in raw_concepts.items():
        stale_raw = meta.get("stale_after")
        is_stale = False
        if stale_raw not in (None, "", []):
            parsed_stale = parse_ts(stale_raw)
            is_stale = True if parsed_stale is None else (now >= parsed_stale)

        status = meta.get("status") or "stable"
        tags = [str(x) for x in as_list(meta.get("tags"))]
        concepts_json.append(
            {
                "id": cid,
                "type": meta["type"].strip(),
                "title": str(meta.get("title") or path.stem),
                "description": str(meta.get("description") or ""),
                "tags": tags,
                "status": str(status),
                "trust_tier": compute_trust_tier(meta),
                "stale": is_stale,
                "body": body,
            }
        )

        for target in prose_targets(body):
            tid = resolve_concept_id(bundle_root, path, target, known_ids)
            if tid and tid != cid:
                edges_set.add((cid, tid, "link"))

        path_candidates: list[Any] = [
            meta.get("resource"),
            meta.get("superseded_by"),
            meta.get("computation"),
        ]
        for key in ("executor", "attester"):
            if isinstance(meta.get(key), dict):
                path_candidates.append(meta[key].get("resource"))
        for src_entry in as_list(meta.get("sources")):
            if isinstance(src_entry, dict):
                path_candidates.append(src_entry.get("resource"))

        for cand in path_candidates:
            if isinstance(cand, str):
                tid = resolve_concept_id(bundle_root, path, cand, known_ids)
                if tid and tid != cid:
                    edges_set.add((cid, tid, "path_field"))

    payload = {
        "title": root_title,
        "concepts": concepts_json,
        "edges": [{"source": s, "target": t, "kind": k} for (s, t, k) in sorted(edges_set)],
    }

    out_path = args.out or (bundle_root / "viz.html")
    html = HTML_TEMPLATE.replace("__TITLE__", root_title).replace("__BUNDLE_JSON__", json.dumps(payload))
    out_path.write_text(html, encoding="utf-8")
    print(f"Wrote {out_path} ({len(concepts_json)} concepts, {len(edges_set)} directed edges).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
