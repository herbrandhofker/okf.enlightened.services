---
type: Hands-On Lab
title: "Lab 2: Adding Provenance, Trust Tiers & Safe Deprecations"
description: Enrich concepts with source credibility signals, per-claim footnote citations, human and machine verifications, and zero-broken-link deprecations.
tags: [lab, provenance, trust-tiers, deprecation, citations, hands-on]
generated: { by: "antigravity/gemini-4", at: "2026-12-07T15:45:00Z" }
sources:
  - id: okf-spec-v03
    resource: https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md
    title: Open Knowledge Format (OKF) v0.3 Specification
    author: "team:okf-authors"
x-okfcourse-lab: "02"
x-okfcourse-duration: "45m"
---

# Lab 2: Adding Provenance, Trust Tiers & Safe Deprecations

**Prerequisites:** [Module 3](../modules/03-graphs-links-and-path-resolution.md), [Module 4](../modules/04-provenance-trust-and-lifecycle.md), and `.lab-workspace/cloudpulse-bundle` from [Lab 1](lab-01-bootstrap-your-first-bundle.md).

## Scenario & Goal

Your CloudPulse bundle works, but every concept currently shows `unverified` in `scan.py` and has zero source citations. Furthermore, your team needs to retire the legacy `POST /v1/ingest` endpoint without breaking links in older runbooks.

---

## Step-by-Step Instructions

### Task 1: Add Provenance, Credibility Signals & `[^id]` Footnotes

Open `.lab-workspace/cloudpulse-bundle/tables/telemetry-events.md` and add:

1. A `sources:` list with two entries:
   - `id: ch-schema`, `resource: https://git.cloudpulse.example/ClickHouse/012_telemetry.sql`, `title: Telemetry ClickHouse DDL`, `author: "team:storage-eng"`, `last_modified: "2026-11-20T00:00:00Z"`.
   - `id: grafana-ops`, `resource: https://grafana.cloudpulse.example/d/telemetry-core`, `title: Core Telemetry Dashboard`, `author: "team:sre"`, `usage_count: 6800`.
2. A sibling `usage_window: { from: "2026-11-01T00:00:00Z", to: "2026-11-30T00:00:00Z" }` (required whenever `usage_count` is present!).
3. Two prose claims in the Markdown body citing `[^ch-schema]` and `[^grafana-ops]`, with matching footnote definitions at the bottom of the file.[^okf-spec-v03]

### Task 2: Produce All Three Trust Tiers & Watch Automatic Downgrade

Configure different trust states across your three concepts:

1. **`tables/telemetry-events.md` → `human-reviewed`:**
   - Set `generated: { by: "antigravity/gemini-4", at: "2026-12-05T10:00:00Z" }`
   - Set `verified: { by: "human:sara-staff-eng", at: "2026-12-06T09:00:00Z" }`
2. **`apis/ingest-v2.md` → `machine-confirmed`:**
   - Set `generated: { by: "openapi-sync/0.4.0", at: "2026-12-05T10:00:00Z" }`
   - Set `verified: { by: "process:openapi-contract-test", at: "2026-12-06T01:00:00Z" }`
3. **Experiment — Trigger Trust Downgrade (`I204`) on `playbooks/high-cardinality-spike.md`:**
   - Set `verified: { by: "human:sara-staff-eng", at: "2026-11-01T09:00:00Z" }`
   - Then simulate a newer agent rewrite by setting `generated: { by: "antigravity/gemini-4", at: "2026-12-07T12:00:00Z" }`.

### Task 3: Retire a Concept Safely with `status: deprecated` and `superseded_by`

Create `.lab-workspace/cloudpulse-bundle/apis/ingest-v1.md`:
- `type: API Endpoint`
- `title: "POST /v1/ingest (Deprecated)"`
- `status: deprecated`
- `superseded_by: /apis/ingest-v2.md` (note the leading `/` resolving from the bundle root!)
- Add it to `apis/index.md` and record the deprecation in `log.md`.

---

## Verification & Acceptance Criteria

Run these three commands and verify the exact behavior:

```bash
# 1. Validate strictly (expect 0 errors, 0 warnings, and 1 info I204 on the playbook!)
python3 references/scripts/validate.py .lab-workspace/cloudpulse-bundle --strict

# 2. Observe all three trust tiers + deprecated redirect
python3 references/scripts/scan.py .lab-workspace/cloudpulse-bundle

# 3. Filter to ONLY current concepts (excludes deprecated ingest-v1!)
python3 references/scripts/scan.py .lab-workspace/cloudpulse-bundle --current
```

**Verify:**
- `tables/telemetry-events` displays `human-reviewed`.
- `apis/ingest-v2` displays `machine-confirmed`.
- `playbooks/high-cardinality-spike` displays `unverified` (and `validate.py` emits `I204`) even though `human:sara-staff-eng` verified an earlier version!
- `apis/ingest-v1` is excluded when `--current` is passed.

Continue next to [Lab 3: Executing & Attesting a Sanctioned SQLite Computation](lab-03-attested-computations-in-action.md).

[^okf-spec-v03]: Open Knowledge Format (OKF) v0.3 Specification
