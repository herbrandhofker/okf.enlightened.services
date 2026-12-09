# Referentiegidsen en uitvoerbare assets

> **Let op:** de technische referentiegidsen hieronder zijn Engelstalig, omdat ze de Engelse OKF-specificatie volgen. Elke gids heeft bovenaan een korte Nederlandse samenvatting. Zie ook de [begrippenlijst](glossary.md).

## Reference Concepts

* [Begrippenlijst](glossary.md) - Eenduidige uitleg van de termen in de cursus.
* [OKF v0.3 Frontmatter & Syntax Cheat Sheet](frontmatter-cheatsheet.md) - Quick reference for every OKF v0.3 frontmatter key, RFC 3339 timestamp rule, actor format, and conventional Markdown heading.
* [Validator Codes & Consumer Conformance Reference](validator-and-consumer-rules.md) - Reference guide to `validate.py` findings (`E*`, `W*`, `I*`) and normative OKF v0.3 consumer behavior.
* [OKF vs. RAG, MCP & Semantic Layers Decision Guide](okf-vs-rag-architecture.md) - Architectural patterns for combining OKF bundles with vector search, Model Context Protocol (MCP) servers, OpenAPI, and dbt/Looker.

## Bundle Assets (Scripts, Executors & Attesters)

* [OKF v0.3 Bundle Validator](scripts/validate.py) - Validates an OKF v0.3 bundle for conformance errors, schema warnings, and freshness/verification info findings.
* [OKF v0.3 Frontmatter Scanner](scripts/scan.py) - Scans frontmatter across an OKF bundle and filters concepts by type, tag, status, trust tier, or staleness.
* [OKF Interactive Graph Visualizer](scripts/visualize_bundle.py) - Generates a single-file interactive HTML Knowledge Graph viewer (`viz.html`) for any OKF bundle.
* [Static HTML Lesson Builder](scripts/build_html.py) - Generates the indexable HTML versions of the Markdown lessons, with navigation, metadata and structured data.
* [Site Builder (Both Editions)](scripts/build_all.py) - Rebuilds both language editions, both knowledge graphs, the search indexes and the combined sitemap.
* [Site Checker](scripts/check_site.py) - Checks internal links, manifests, search indexes, sitemaps and footer version consistency before committing or deploying.
* [Changelog Builder](scripts/build_changelog.py) - Generates the public changelog pages from `log.md` and `en/log.md`.
* [Search Index Builder](scripts/build_search_index.py) - Extracts searchable text from the Markdown lessons, references and showcase pages for both editions.
* [Language Preference Helper](scripts/add_language_script.py) - Adds the `assets/lang.js` browser-language and homepage redirect helper to every page.
* [Inline Asset Hardener](scripts/harden_inline.py) - Moves inline CSS/JS and Mermaid styles into cacheable files so CSP can drop `unsafe-inline` for scripts and styles.
* [Mermaid Renderer](scripts/render_mermaid.mjs) - Pre-renders Mermaid diagrams to cached SVG files at build time.
* [Local SQLite Computation Executor](executors/run_sqlite.py) - Executes parameterized SQLite queries against an automatic sample database and emits a JSON execution receipt.
* [Deterministic SQLite SQL Attester](attesters/sqlite_sql_attester.py) - Deterministically verifies that the executed SQL matches the sanctioned OKF computation and that the displayed figure matches the receipt.
* [Interactive Course Studio (Introductie + Lessons 1–7)](lessons/course-studio.html) - Interactive visual course player covering all eight OKF v0.3 modules (Introductie and Lessons 1–7) with YAML inspectors, simulators, quizzes, and readable per-slide explanation text.
* [Course Overview & Progress](lessons/course-overview.html) - Overview of all lessons with local progress tracking, resume support, and direct links into the Course Studio.
* [Lessons Manifest & Slide Explanations](lessons/lessons-manifest.json) - Declarative slide content, Playwright choreography, and per-slide explanation text for Introductie and Lessons 1–7.
* [Changelog](../changelog.html) - Chronological overview of changes to the course.
* [Certificate & Progress](../certificate.html) - Completion certificate, quiz score and progress export/import.
* [Makefile](../Makefile) - Shortcuts for `build`, `validate`, `check` and `deploy`.
* [Site Version](../VERSION) - Current release number, stamped into every footer.
* [Vendored browser assets](../assets/vendor/README.md) - Local copies of Mermaid, Cytoscape and Marked, including pinned versions.
* [Browser smoke tests](../tests/smoke.mjs) - Playwright checks for diagrams, the knowledge graph, Course Studio, the changelog and the 404 page.
