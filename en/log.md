# Directory Update Log

## 2026-12-09
* **Language**: The home page now follows the browser language (English → `/en/`), but only on `/`; deep links and crawlers are not redirected. A manual language choice is remembered in `localStorage` and takes precedence afterwards.
* **Accessibility**: The axe audit now covers every page in the sitemap, including both 404 pages. Contrast and link issues on the privacy and search pages have been fixed.
* **Search**: Full-text search for both editions, with a generated search index, search links in the header and footer, and results with context.
* **CSP**: Inline style attributes and Mermaid styles have been replaced by classes and external CSS. `style-src` no longer contains `unsafe-inline`, except on the interactive knowledge graph, where Cytoscape styles its canvas through the CSSOM.
* **Caching**: Stable CSS/JS files now carry a content hash in the URL, so Cloudflare does not keep serving the old version after a deploy.
* **Quiz & lessons**: Wrong-answer feedback with the correct answer, a “Retry quiz” button, and per-lesson learning objectives, duration and a “What you can do now” recap.
* **Deploy**: Zero-downtime deployment with a temporary candidate container, health check before stopping the old container, rollback when the candidate is unhealthy, and a public HTTPS check.
* **Glossary & copy**: Added a glossary with fixed terminology, carried out an English idiom pass across the modules, and kept `knowledge-base/` in the examples.
* **Landing**: Removed the “Start the course” buttons from the introduction page; the page is itself part of the course, and the top navigation remains available.
* **Explanations**: Redacted the per-slide Course Studio explanations: speech notation such as “index dot M D” is replaced by normal notation (`index.md`, `E004`, `0.3`), and typos, double spaces and Dutch-English phrasing were cleaned up.
* **Performance & accessibility**: Mermaid diagrams are now rendered to cached SVG at build time; the browser no longer loads Mermaid. Axe-core checks all key pages in CI against WCAG 2.1 AA; the audit currently reports 0 violations.
* **Course Studio & certificate**: Per-lesson quiz score, a next-unfinished-lesson button, keyboard hints and a certificate/progress page with local progress export and import.
* **Editing**: The Dutch landing page now consistently uses je/jouw, matching the course. The English edition was standardised to British English with more natural idioms; the privacy date was updated to 9 December 2026.
* **Sitemap & tests**: The sitemap now uses each page's last git date and there is one combined sitemap. Playwright smoke tests check diagrams, the knowledge graph, Course Studio, the changelog and the 404 page in CI.
* **CSP**: Inline JavaScript and CSS moved to `assets/inline/`; `script-src` no longer uses `unsafe-inline` and inline event handlers were replaced with event listeners.
* **Security & performance**: Added a limited CSP and `X-Frame-Options`. Mermaid, Cytoscape and Marked are now served locally from `assets/vendor/`, so the course no longer depends on a runtime CDN.
* **Changelog**: Public changelog pages generated from `log.md` and `en/log.md`; the footer version badge now links to them. The reference index also lists `build_all.py`, `check_site.py`, `build_changelog.py`, `Makefile` and `VERSION`.
* **404 & accessibility**: Language-specific 404 pages with navigation and footer; quiz feedback and slide progress are now `aria-live` regions and focus moves to the new heading on slide changes. Deployment now runs `validate.py` and `check_site.py` first.
* **Footer & version**: The site footer now has clear navigation, a language switch, a “back to top” link and a version badge. The version lives in `VERSION` (now **0.2**) and is stamped into every footer by `build_all.py`.
* **Build & checks**: `build_all.py` rebuilds both editions, both knowledge graphs and the combined sitemap; `check_site.py` checks links, manifests, versions and sitemaps. The Dutch builder now also emits the `hreflang` links and language switch.
* **Voice removed**: Removed the Voice Studio, recording page, TTS generator and Playwright presenter. The per-slide explanation remains available as text in the Course Studio; manifest `voice` fields are now `explanation`.
* **Localization**: Translated the remaining Dutch example names and identifiers in Lessons 0, 1, 3 and 4, the Course Studio and `lessons-manifest.json`: folder and file names, actor IDs, source IDs, URLs, SQL column names and example files.
* **Slug**: The English Introduction now uses its own slug (`00-cleanup-deduplicate-and-structure`); internal links, sitemap, `hreflang` and the language switch were updated, and the old URLs redirect via nginx with a 301.
* **Conformance**: Removed the YAML frontmatter from `en/index.md`. An `index.md` below the bundle root is a subdirectory index and must not have frontmatter (`E004`); the English edition is now a translated branch of the same bundle. As a result, `/`-rooted paths resolve to the shared tooling and `validate.py .` reports 0 errors again.
* **Reference**: The English reference index now points to `build_html_en.py` for the lesson builder instead of the Dutch `build_html.py`.

## 2026-12-08
* **Creation**: Added the English edition of the OKF course under `/en/`, including the introduction, all lessons, reference guides, showcase, Course Studio, course overview, knowledge graph, voice recorder and privacy page. The Dutch edition remains available at the site root.
* **Structure**: The English edition mirrors the Dutch directory tree. Links to non-translated tooling (validators, executors, attesters and scripts) point at the original root paths.
* **SEO**: Added `hreflang` alternates between the Dutch and English editions and included the English URLs in the sitemap.

## 2026-12-07
* **Course**: Initial OKF v0.3 course with lessons, Course Studio, course overview and interactive knowledge graph.
* **Tooling**: Added the bundle validator, frontmatter scanner, graph visualizer, static HTML lesson builder and local SQLite computation executor/attester.

---

© 2026 [enlightened.services](https://enlightened.services). Licensed under CC-BY-4.0.
