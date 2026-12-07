---
type: Hands-On Lab
title: "Lab 1: Authoring & Structuring an OKF Bundle from Scratch"
description: Scaffold a multi-directory SaaS knowledge bundle with concepts, progressive-disclosure indexes, and a changelog that passes strict validation.
tags: [lab, bootstrap, frontmatter, index-md, log-md, hands-on]
generated: { by: "antigravity/gemini-4", at: "2026-12-07T15:45:00Z" }
sources:
  - id: okf-spec-v03
    resource: https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md
    title: Open Knowledge Format (OKF) v0.3 Specification
    author: "team:okf-authors"
x-okfcourse-lab: "01"
x-okfcourse-duration: "40m"
---

# Lab 1: Authoring & Structuring an OKF Bundle from Scratch

**Prerequisites:** [Module 1](../modules/01-why-okf-and-architecture.md) and [Module 2](../modules/02-bundles-concepts-and-frontmatter.md).

## Scenario & Goal

Your engineering team runs **CloudPulse**, a multi-tenant observability API. New AI coding agents keep querying deprecated endpoints and joining the wrong tenant tables. Your task is to bootstrap a brand-new, **zero-warning OKF v0.3 Knowledge Bundle** inside `.lab-workspace/cloudpulse-bundle` (remember: paths starting with `.` are excluded from the parent course bundle under §3.2!).[^okf-spec-v03]

---

## Step-by-Step Instructions

### Task 1: Create the Directory Tree

From the course root (`/home/herbrand/course`), create your lab bundle directories:

```bash
mkdir -p .lab-workspace/cloudpulse-bundle/tables \
         .lab-workspace/cloudpulse-bundle/apis \
         .lab-workspace/cloudpulse-bundle/playbooks
```

### Task 2: Author Three Domain Concepts

Create the following three concept documents, carefully applying the YAML 1.2 syntax rules from [OKF v0.3 Frontmatter & Syntax Cheat Sheet](../references/frontmatter-cheatsheet.md):

1. **`.lab-workspace/cloudpulse-bundle/tables/telemetry-events.md`**
   - `type: ClickHouse Table`
   - `title: Tenant Telemetry Events`
   - `description`: One concise sentence describing the table grain.
   - `resource: https://clickhouse.cloudpulse.example/prod/telemetry_events`
   - `tags: [telemetry, clickhouse, tier-1]` (YAML list—not comma-separated!)
   - Add a `# Schema` GFM table with at least `tenant_id`, `metric_name`, `value`, and `ingested_at`, plus a `# Examples` SQL block.
2. **`.lab-workspace/cloudpulse-bundle/apis/ingest-v2.md`**
   - `type: API Endpoint`
   - `title: "POST /v2/ingest: Batch Telemetry Ingestion"` (remember to quote strings containing `: `!)
   - `description`: One sentence summarizing the endpoint.
   - `resource: https://api.cloudpulse.example/openapi.yaml#/paths/~1v2~1ingest`
   - `tags: [api, ingestion]`
   - Add a custom extension key `x-cloudpulse-rate-limit: "10000 req/min"`.
   - In the Markdown body, link relatively to `[Tenant Telemetry Events](../tables/telemetry-events.md)`.
3. **`.lab-workspace/cloudpulse-bundle/playbooks/high-cardinality-spike.md`**
   - `type: Playbook`
   - Omit `resource` (playbooks are procedural concepts, not external data assets!).
   - Link relatively to both `../tables/telemetry-events.md` and `../apis/ingest-v2.md`.

### Task 3: Add Progressive Disclosure (`index.md`) & History (`log.md`)

1. Create **`.lab-workspace/cloudpulse-bundle/index.md`** **with** bundle metadata frontmatter (`okf_version: "0.3"`, `title`, `description`, `license: Apache-2.0`) and sectioned bullet entries (`* [Title](path) - description`).
2. Create subdirectory `index.md` files in `tables/`, `apis/`, and `playbooks/` **without frontmatter** (§8).
3. Create **`.lab-workspace/cloudpulse-bundle/log.md`** **without frontmatter** (§9) and add a `## 2026-12-07` entry.

---

## Verification & Acceptance Criteria

Run both the validator (in `--strict` mode!) and the scanner:

```bash
python3 references/scripts/validate.py .lab-workspace/cloudpulse-bundle --strict
python3 references/scripts/scan.py .lab-workspace/cloudpulse-bundle
```

**Expected Result:**
- `validate.py --strict` exits with code `0`: `0 errors, 0 warnings, 0 info. The bundle is conformant.`
- `scan.py` lists all 3 concepts (`apis/ingest-v2`, `playbooks/high-cardinality-spike`, `tables/telemetry-events`).

<details>
<summary><strong>Reference Solution Hint (Troubleshooting Common Warnings)</strong></summary>

- **Got `E004`?** You accidentally included `---` YAML frontmatter in `tables/index.md`, `apis/index.md`, or `playbooks/index.md`. Only the bundle-root `index.md` may have frontmatter!
- **Got `W117`?** Make sure `okf_version: "0.3"` is quoted as a string, not `0.3`.
- **Got `W110`?** Write `tags: [telemetry, clickhouse]`, not `tags: telemetry, clickhouse`.
- **Got `I203`?** Prefix custom frontmatter keys with `x-` (`x-cloudpulse-rate-limit`).

</details>

Continue next to [Lab 2: Adding Provenance, Trust Tiers & Safe Deprecations](lab-02-provenance-trust-and-deprecation.md).

[^okf-spec-v03]: Open Knowledge Format (OKF) v0.3 Specification
