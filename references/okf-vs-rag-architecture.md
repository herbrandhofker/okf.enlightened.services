---
type: Reference
title: OKF vs. RAG, MCP & Semantic Layers Decision Guide
description: Architectural patterns for combining OKF bundles with vector search, Model Context Protocol (MCP) servers, OpenAPI, and dbt/Looker.
tags: [architecture, rag, mcp, semantic-layer, dbt, openapi, reference]
generated: { by: "antigravity/gemini-4", at: "2026-12-07T15:40:00Z" }
sources:
  - id: okf-spec-v03
    resource: https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md
    title: Open Knowledge Format (OKF) v0.3 Specification
    author: "team:okf-authors"
  - id: okf-repo
    resource: https://github.com/open-knowledge-format/open-knowledge-format
    title: Open Knowledge Format Reference Repository
    author: "team:okf-authors"
---

# OKF vs. RAG, MCP & Semantic Layers Decision Guide

> **Engelstalige technische referentie.** Deze gids volgt de Engelse OKF-specificatie. Hieronder staat de kern in het Nederlands; de uitwerking blijft Engels.

## Nederlandse samenvatting

- OKF is een **opslag- en uitwisselingsformaat**, geen database of zoekmachine.
- Gebruik OKF als bron van waarheid en combineer het met vectorzoeken voor brede semantische vragen.
- Gebruik MCP om een agent gericht toegang te geven tot een OKF-bundel.
- Gebruik `Attested Computation` voor cijfers die aantoonbaar berekend moeten worden.
- Houd Git als bron van waarheid; indexeer de Markdown-concepten, niet losse tekstfragmenten.

OKF is an **artifact and interchange specification**, not a database or serving engine.[^okf-spec-v03] Use this decision guide to decide how OKF fits into your AI and data stack.

---

## 1. Decision Matrix: Where Does Each Artifact Belong?

| Concern | Put It In... | Do NOT Put It In... | How They Connect |
| :--- | :--- | :--- | :--- |
| **Curated meanings, grain, join caveats, runbooks, provenance, trust & freshness** | **OKF Concept Documents (`.md`)** | Unstructured Slack threads or chunked PDF blobs | Stored in Git as an OKF bundle (`index.md` + concept directories). |
| **Wire schemas & API contracts** | **OpenAPI, Protobuf, Avro, JSON Schema** | Re-typed manually inside OKF YAML frontmatter | OKF concept sets `resource:` to the schema URI and explains business semantics & examples.[^okf-repo] |
| **Metric SQL / Python formulas requiring runtime proof** | **OKF `Attested Computation`** (inline `# Computation` or `computation: /path.sql`) | Ad-hoc LLM text-to-SQL prompts | Narrative `Metric` concepts link directly to the `Attested Computation` concept. |
| **Large transformation pipelines** | **dbt models / Dataform / Spark repos** | Copy-pasted multi-thousand-line SQL inside prose | OKF `Table` and `Attested Computation` (`runtime: dbt`) concepts point to the dbt model. |
| **Fuzzy semantic search over 10,000+ concepts** | **Hybrid / Vector Index** built *from* OKF files | Replacing OKF files with opaque vector DB rows | Index each OKF concept as **1 document = 1 vector + frontmatter metadata filters**, keeping Git OKF files as the source of truth. |
| **Remote agent tool access** | **MCP Server** wrapping the OKF bundle | Custom per-agent scraping glue | Expose `okf_scan`, `okf_read_concept`, and `okf_run_computation` over MCP. |

---

## 2. Three Production Reference Architectures

### Pattern A: Git-Mounted Workspace Bundle (Zero Infrastructure)
- **Best for:** Coding agents (Antigravity, Claude Code, Codex), CI agents, and < 1,000 concepts.
- **How it works:** Include the OKF bundle directly inside the monorepo (e.g., `knowledge/index.md`) or clone it as a Git submodule. Equip the agent with `okf-consume` / `okf-generate` skills ([Module 6](../modules/06-ai-agents-producing-and-consuming-okf.md)).
- **Pros:** Zero servers, instant PR atomic updates alongside code changes, native `scan.py` and `validate.py` execution.

### Pattern B: Hybrid Graph-RAG (Vector Entry + Deterministic OKF Graph Hop)
- **Best for:** Enterprise QA assistants spanning 5,000–100,000 concepts across dozens of domain bundles.
- **How it works:**
  1. On `git push`, a CI pipeline validates each bundle (`validate.py`) and indexes every `status != deprecated` concept's `title + description + body` into a hybrid BM25 + vector index, storing `concept_id`, `type`, `tags`, `trust_tier`, and `is_stale` as structured filter metadata.
  2. At query time, hybrid search retrieves the top 3 **entry-point Concept IDs** (not disconnected text chunks!).
  3. The agent loads those full OKF concepts and **deterministically traverses** outbound links (`../computations/...`, `../tables/...`, `superseded_by`) to gather complete relational context and run any `Attested Computation`.

### Pattern C: Governed Metric Execution Service (MCP + Attester Gate)
- **Best for:** Executive finance, BI, and customer-facing analytics agents where hallucinated SQL or numbers are unacceptable.
- **How it works:** An MCP server loads verified OKF bundles, exposes parameterized `Attested Computation` tools, runs queries using read-only service credentials via `executor`, runs the non-LLM `attester` script on the warehouse job receipt ([Module 5](../modules/05-attested-computations.md)), and blocks any unattested figure before returning to the LLM.

[^okf-spec-v03]: Open Knowledge Format (OKF) v0.3 Specification
[^okf-repo]: Open Knowledge Format Reference Repository
