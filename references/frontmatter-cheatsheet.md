---
type: Reference
title: OKF v0.3 Frontmatter & Syntax Cheat Sheet
description: Quick reference for every OKF v0.3 frontmatter key, RFC 3339 timestamp rule, actor format, and conventional Markdown heading.
tags: [cheatsheet, frontmatter, reference, yaml, syntax]
generated: { by: "antigravity/gemini-4", at: "2026-12-07T15:40:00Z" }
sources:
  - id: okf-spec-v03
    resource: https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md
    title: Open Knowledge Format (OKF) v0.3 Specification
    author: "team:okf-authors"
---

# OKF v0.3 Frontmatter & Syntax Cheat Sheet

> **Engelstalige technische referentie.** Deze gids volgt de Engelse OKF-specificatie. Hieronder staat de kern in het Nederlands; de tabellen en voorbeelden blijven Engels.

## Nederlandse samenvatting

- `type` is het enige verplichte veld; alle andere velden zijn optioneel.
- Gebruik voor datums en tijdstippen RFC 3339, bijvoorbeeld `"2026-12-09T10:00:00Z"`.
- `status` is `draft`, `stable` of `deprecated`; gebruik `superseded_by` alleen bij `deprecated`.
- `tags` is altijd een YAML-lijst, nooit één kommagescheiden string.
- Actoren zijn `human:<id>`, `team:<id>`, `process:<id>` of `<tool>/<version>`.
- Eigen velden krijgen de prefix `x-`.

## 1. Complete Concept Frontmatter Template

Every non-reserved `.md` file with a non-empty `type` is an OKF concept (§3.2).[^okf-spec-v03] **`type` is the only required key**; all other keys are optional unless `type` is `Attested Computation` (where `runtime` is required).

```yaml
---
# --- Core Identity & Discovery (§4.1) ---
type: BigQuery Table                    # REQUIRED: open short string (e.g. Table, Metric, Playbook, Reference, Attested Computation)
title: Customer Subscriptions           # Display title (falls back to filename if omitted)
description: One-sentence summary used in index.md, search snippets, and scan.py.
resource: https://console.cloud.google.com/bigquery?p=novapay&d=billing&t=subscriptions
tags: [billing, subscriptions, tier-1]  # Always a YAML list! Never comma-separated string.

# --- Lifecycle & Freshness (§5.4, §5.5) ---
status: stable                          # draft | stable (default if omitted) | deprecated
# superseded_by: /tables/contracts.md   # Only meaningful when status: deprecated
stale_after: "2027-06-30T00:00:00Z"     # Absolute RFC 3339 instant when re-verification is due

# --- Trust: Authorship & Confirmation (§5.2, §5.3, §7) ---
generated:
  by: "reference_agent/gemini-2.5-pro"  # Actor: <producer>/<version> or <scheme>:<id>
  at: "2026-12-01T14:00:00Z"            # Last meaningful content change (RFC 3339 date-time)
verified:
  - { by: "process:nightly-dq", at: "2026-12-02T02:00:00Z" }
  - { by: "human:alice-fpa", at: "2026-12-03T09:30:00Z" }

# --- Provenance & Credibility Signals (§5.1) ---
sources:
  - id: billing-spec                    # Stable join key for body footnotes: [^billing-spec]
    resource: https://wiki.novapay.example/billing/schema
    title: Billing Schema Specification
    author: "team:billing-eng"
    usage_count: 3400
    last_modified: "2026-11-25T00:00:00Z"
usage_window:
  from: "2026-11-01T00:00:00Z"
  to: "2026-11-30T00:00:00Z"

# --- Producer Extensions (§4.1) ---
x-novapay-pii: false                    # Always prefix custom keys with x-<producer>-<name>
---
```

---

## 2. Additional Keys for `type: Attested Computation` (§10.2)

```yaml
---
type: Attested Computation
runtime: sqlite                         # REQUIRED for Attested Computation (bigquery, dbt, sqlite, postgres, python, ...)
parameters:
  - { name: billing_month, type: string, required: true }   # required defaults to false
# computation: /references/sql/mrr.sql  # Use EITHER this path field OR a single fenced block under # Computation
executor:
  resource: /references/executors/run_sqlite.py
  receipt: [run_id, executed_sql, bound_parameters, result]
attester:
  resource: /references/attesters/sqlite_sql_attester.py
---
```

---

## 3. Reserved Files Rules (§8, §9)

| Reserved File | Frontmatter Allowed? | Required Body Conventions |
| :--- | :--- | :--- |
| **Root `index.md`** | **Yes (Recommended):** `okf_version: "0.3"`, `title`, `description`, `license` (SPDX or path) | `# Section Heading` with `* [Title](relative/path.md) - description` bullets |
| **Subdirectory `index.md`** | **NO (`E004` error if present!)** | `# Section Heading` with `* [Title](relative-file.md) - description` bullets |
| **`log.md` (any level)** | **NO (`E006` error if present!)** | Reverse chronological `## YYYY-MM-DD` headings (`E005` if invalid date) |

---

## 4. Actors, Trust Tiers & Timestamps Quick Lookup

- **Actors (§7):** `<tool>/<version>` (`"antigravity/gemini-4"`), `"human:<id>"`, `"team:<id>"`, `"process:<id>"`.
- **Trust Tiers (§5.3):** Computed **only** from `verified` events where `verified[].at >= generated.at` (or `generated` is absent):
  - `human-reviewed`: At least one current `human:<id>` event.
  - `machine-confirmed`: Current events exist, all non-`human:` (`team:`, `process:`, `<tool>/<ver>`).
  - `unverified`: Zero current verification events.
- **RFC 3339 Timestamps (§5):** Always quote strings! Allowed forms: `"2026-12-07T15:40:00Z"`, `"2026-12-07T16:40:00+01:00"`, or `"2026-12-07"` (`00:00:00Z`). Use full date-time on `generated.at` and `verified[].at`.
- **Conventional Body Headings (§4.2):** `# Schema`, `# Examples`, `# Computation`.

See [Module 2](../modules/02-bundles-concepts-and-frontmatter.md) and [Module 4](../modules/04-provenance-trust-and-lifecycle.md) for full explanations.

[^okf-spec-v03]: Open Knowledge Format (OKF) v0.3 Specification
