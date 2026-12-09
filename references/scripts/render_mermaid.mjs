import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const CACHE = path.join(ROOT, "assets", "mermaid");
const MERMAID = path.join(ROOT, "assets", "vendor", "mermaid.min.js");
const SKIP_DIRS = new Set([".git", ".github", ".playwright-demo", ".lab-workspace", ".venv", "node_modules", "__pycache__"]);
const PRE_RE = /<pre class="mermaid">([\s\S]*?)<\/pre>/g;
const CACHE_VERSION = "2";

async function walk(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) out.push(...await walk(path.join(dir, entry.name)));
    } else if (entry.name.endsWith(".html")) {
      out.push(path.join(dir, entry.name));
    }
  }
  return out;
}

function hashOf(raw) {
  return createHash("sha256").update(`${CACHE_VERSION}\n${raw}`).digest("hex").slice(0, 16);
}

const files = await walk(ROOT);
const blocks = new Map();
for (const file of files) {
  const text = await readFile(file, "utf8");
  for (const match of text.matchAll(PRE_RE)) {
    blocks.set(hashOf(match[1]), match[1]);
  }
}

await mkdir(CACHE, { recursive: true });

const svgByHash = new Map();
const missing = [];
for (const [hash, raw] of blocks) {
  try {
    svgByHash.set(hash, await readFile(path.join(CACHE, `${hash}.svg`), "utf8"));
  } catch {
    missing.push([hash, raw]);
  }
}

if (missing.length) {
  let chromium;
  try {
    ({ chromium } = await import("playwright"));
  } catch {
    throw new Error(
      "render_mermaid.mjs needs Playwright for new diagrams: run `npm ci && npx playwright install chromium`.",
    );
  }
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setContent("<!doctype html><html><body></body></html>");
  await page.addScriptTag({ path: MERMAID });
  await page.evaluate(() => {
    window.mermaid.initialize({
      startOnLoad: false,
      theme: "dark",
      themeVariables: {
        background: "#0f172a",
        mainBkg: "#111827",
        primaryColor: "#111827",
        primaryTextColor: "#e5e7eb",
        primaryBorderColor: "#38bdf8",
        lineColor: "#64748b",
        secondaryColor: "#1e293b",
        tertiaryColor: "#0f172a",
        edgeLabelBackground: "#1f2937",
        fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif",
      },
    });
  });

  for (const [hash, raw] of missing) {
    const svg = await page.evaluate(async ({ id, raw }) => {
      const area = document.createElement("textarea");
      area.innerHTML = raw;
      const result = await window.mermaid.render(id, area.value);
      return result.svg;
    }, { id: `mermaid-${hash}`, raw });
    if (svg.includes('aria-roledescription="error"')) {
      throw new Error(`Mermaid failed to render diagram ${hash}`);
    }
    await writeFile(path.join(CACHE, `${hash}.svg`), svg + "\n", "utf8");
    svgByHash.set(hash, svg);
  }
  await browser.close();
}

for (const file of files) {
  const text = await readFile(file, "utf8");
  if (!text.includes('<pre class="mermaid">')) continue;
  const updated = text.replace(PRE_RE, (_match, raw) => {
    const hash = hashOf(raw);
    const svg = svgByHash.get(hash);
    if (!svg) throw new Error(`missing rendered SVG for ${hash}`);
    return `<figure class="mermaid-figure" tabindex="0">${svg}</figure>`;
  });
  if (updated !== text) await writeFile(file, updated, "utf8");
}

console.log(`render_mermaid.mjs: ${blocks.size} diagram(s), ${missing.length} rendered from scratch`);
