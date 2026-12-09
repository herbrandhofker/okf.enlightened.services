# Engineering Knowledge for AI Agents: The Open Knowledge Format (OKF) Course

> **Live course:** [https://okf.enlightened.services](https://okf.enlightened.services)
>
> **English edition:** [https://okf.enlightened.services/en/](https://okf.enlightened.services/en/)

Welcome! This repository is a **complete engineering course on the Open Knowledge Format (OKF v0.3)**—designed specifically for **software developers, data engineers, and AI engineers** building trustworthy knowledge bases and agentic systems.

> **Online version:** the repository contains the full course, lessons, Course Studio, progress overview, and knowledge graph. The course is text-first: each slide has a written explanation, and no audio or voice setup is required.

> **Meta-Design: This course is itself a valid OKF v0.3 Knowledge Bundle.**
> Every module, reference sheet, and case-study document in this repository adheres strictly to the OKF v0.3 specification. Notice that this `README.md` deliberately omits YAML frontmatter: under **OKF §3.2**, Markdown files without a `type` field are skipped by OKF consumers so repository documentation (`README.md`, `CONTRIBUTING.md`, `AGENTS.md`) can coexist peacefully inside any bundle.

---

## What You Will Learn

1. **Knowledge as Infrastructure ([Module 1](modules/01-why-okf-and-architecture.md))** — Why ad-hoc vector RAG and proprietary catalogs break down when agents both *read* and *maintain* organizational context, and how OKF formalizes the git-native "LLM-wiki" pattern.
2. **Bundles, Concepts & YAML 1.2 Frontmatter ([Module 2](modules/02-bundles-concepts-and-frontmatter.md))** — Directory anatomy, Concept IDs, reserved files (`index.md`, `log.md`), YAML 1.2 core-schema pitfalls, open `type` design, and `x-` extensions.
3. **Graph Navigation & Path Resolution ([Module 3](modules/03-graphs-links-and-path-resolution.md))** — Combining hierarchical progressive disclosure with directed Markdown link edges, `/`-rooted path fields, URI encoding, and traversal security boundaries.
4. **Provenance, Trust Tiers & Lifecycle ([Module 4](modules/04-provenance-trust-and-lifecycle.md))** — Objective source credibility signals (`sources`, `usage_count`, `usage_window`), per-claim `[^id]` footnotes, Actor conventions (`human:`, `team:`, `process:`, `<tool>/<version>`), computing Trust Tiers (`unverified`, `machine-confirmed`, `human-reviewed`), `status`, `superseded_by`, and `stale_after`.
5. **Attested Computations ([Module 5](modules/05-attested-computations.md))** — Preventing LLM metric hallucinations with `type: Attested Computation`, typed `parameters`, execution receipts, and deterministic non-LLM `attester` verification.
6. **AI Agents Producing & Consuming OKF ([Module 6](modules/06-ai-agents-producing-and-consuming-okf.md))** — Permissive conformance (§11), deterministic conflict resolution, hybrid OKF + Vector RAG + MCP architectures, two-pass enrichment agents, and Agent Skills (`okf-generate`, `okf-consume`).
7. **Validation, Visualization, Migration & Knowledge CI ([Module 7](modules/07-validation-tooling-and-knowledge-ci.md))** — Linting with `validate.py`, fast frontmatter discovery with `scan.py`, interactive graph rendering, migrating v0.1/v0.2 bundles, and GitHub Actions PR gates.

---

## Prerequisites & Local Setup

You only need **Python 3.10+** (with `pyyaml` and built-in `sqlite3`) and `git`. Static HTML pages are generated with `pandoc`; the generated files are committed. No cloud credentials or external databases are required to run any tool in this course.

Verify your environment from the course root:

```bash
# 1. Scan all concepts in this course bundle (frontmatter-only discovery!)
python3 references/scripts/scan.py .

# 2. Validate this entire course bundle against the OKF v0.3 specification
python3 references/scripts/validate.py .

# 3. Generate an interactive single-file HTML Knowledge Graph of this course
python3 references/scripts/visualize_bundle.py . --out viz.html

# 4. Rebuild both editions, both knowledge graphs and the combined sitemap
python3 references/scripts/build_all.py
```

> The individual builders remain available as `build_html.py` (Dutch) and
> `build_html_en.py` (English). Use `build_all.py` so the bilingual
> `hreflang` links, language switches and sitemap stay in sync. The same
> sequence is available as `make build`. The site version lives in
> [`VERSION`](VERSION) and is stamped into every footer; bump that file when
> you release a new version.

> **Tip:** When you run `validate.py .`, you will see **0 errors**, **1 expected `W120` warning** pointing at `README.md` (`not a concept: the file has no frontmatter`), and **2 expected `I201` info findings** for the intentionally stale churn-rate showcase in both editions. You will explore why validators emit `W120` while consumers silently skip `README.md` in [Module 2](modules/02-bundles-concepts-and-frontmatter.md) and [Module 7](modules/07-validation-tooling-and-knowledge-ci.md).
>
> After changing the site, run `python3 references/scripts/check_site.py` (or `make check`) to catch broken internal links, invalid manifests and sitemap drift before committing. The deployment script (`./deploy-hetzner.sh`) runs both `validate.py` and `check_site.py` before building the Docker image.
>
> Browser libraries are vendored in [`assets/vendor/`](assets/vendor/README.md)
> and served locally; no runtime CDN access is required. Mermaid diagrams are
> pre-rendered to SVG by `render_mermaid.mjs` and cached in `assets/mermaid/`;
> changing a diagram therefore needs Node and Playwright
> (`npm ci && npx playwright install chromium`). Browser smoke and
> accessibility tests live in [`tests/`](tests/): run `npm run test:smoke` and
> `npm run test:a11y` against a local server on port 8080.
>
> The English edition under [`/en/`](en/) is a translated branch of the **same** bundle, not a second bundle. Its `en/index.md` is therefore a subdirectory index without frontmatter, and `/`-rooted paths in the English concepts resolve to the shared tooling at the bundle root.

> **Nieuw hier?** Start met de [introductie](index.html).
>
> **Voortgang & overzicht:** open de [Course Overview](references/lessons/course-overview.html) om alle lessen te zien, je voortgang te bekijken en verder te gaan waar je gebleven was.

---

## Recommended Study Path (~4–5 Hours Total)

| Step | Theory | Estimated Time |
| :--- | :--- | :--- |
| **1. Foundations** | [Module 1](modules/01-why-okf-and-architecture.md) & [Module 2](modules/02-bundles-concepts-and-frontmatter.md) | 60 min |
| **2. Graph & Trust** | [Module 3](modules/03-graphs-links-and-path-resolution.md) & [Module 4](modules/04-provenance-trust-and-lifecycle.md) | 60 min |
| **3. Safe Metrics** | [Module 5: Attested Computations](modules/05-attested-computations.md) | 45 min |
| **4. Agent Integration** | [Module 6: AI Agents & OKF](modules/06-ai-agents-producing-and-consuming-okf.md) | 60 min |
| **5. Production Ops** | [Module 7: Validation & Knowledge CI](modules/07-validation-tooling-and-knowledge-ci.md) | 45 min |

Explore the embedded **[NovaPay Showcase](showcase/index.md)** at any point to inspect realistic `Table`, `Metric`, `Attested Computation`, and `Playbook` documents across different trust tiers, statuses, and staleness states.

---

© 2026 [enlightened.services](https://enlightened.services). Licensed under CC-BY-4.0.
