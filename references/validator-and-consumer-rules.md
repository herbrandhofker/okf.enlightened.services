---
type: Reference
title: Validator Codes & Consumer Conformance Reference
description: Reference guide to `validate.py` findings (`E*`, `W*`, `I*`) and normative OKF v0.3 consumer behavior.
tags: [validation, conformance, error-codes, consumer-rules, reference]
generated: { by: "antigravity/gemini-4", at: "2026-12-07T15:40:00Z" }
sources:
  - id: okf-spec-v03
    resource: https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md
    title: Open Knowledge Format (OKF) v0.3 Specification
    author: "team:okf-authors"
  - id: okf-validator
    resource: https://github.com/open-knowledge-format/open-knowledge-format/blob/main/skills/okf-generate/scripts/validate.py
    title: Official OKF v0.3 Validator Script (validate.py)
    author: "team:okf-authors"
---

# Validator Codes & Consumer Conformance Reference

> **Engelstalige technische referentie.** Deze gids volgt de Engelse OKF-specificatie. Hieronder staat de kern in het Nederlands; de codetabellen blijven Engels.

## Nederlandse samenvatting

- **Errors (`E*`)** betekenen dat de bundel niet conform is; de validator stopt met exitcode 1.
- **Warnings (`W*`)** wijzen op slordigheden of risico's; met `--strict` worden ze ook fataal.
- **Info (`I*`)** is alleen een observatie, bijvoorbeeld verouderde kennis (`I201`).
- Veelvoorkomende fouten: frontmatter in een submap-`index.md` (`E004`), frontmatter in `log.md` (`E006`) en dubbele YAML-sleutels (`E007`).
- Een lezer moet toleranter zijn dan de validator: sla een kapot bestand of onbekend type over in plaats van de hele bundel te weigeren.

This reference lists all diagnostic codes emitted by [validate.py](scripts/validate.py)[^okf-validator] alongside the corresponding normative consumer rules in OKF v0.3 §11.[^okf-spec-v03]

---

## 1. Conformance Errors (`E*` — Exit Status 1)

Errors violate §11.1 bundle conformance and **must** be fixed.

| Code | Trigger Condition | Spec Section | How to Fix |
| :--- | :--- | :---: | :--- |
| **`E002`** | Frontmatter fails YAML parsing, is missing closing `---`, or is not a YAML mapping | §4, §11.1 | Ensure valid YAML 1.2 key-value mapping enclosed between `---` lines; quote strings containing `: `. |
| **`E004`** | A subdirectory `index.md` starts with `---` frontmatter | §8, §11.1 | Remove YAML frontmatter from all `index.md` files below the bundle root. |
| **`E005`** | A `## ` heading inside `log.md` is not `YYYY-MM-DD` | §9, §11.1 | Format every `##` heading in `log.md` strictly as `## YYYY-MM-DD` (ISO 8601 date). |
| **`E006`** | `log.md` starts with `---` frontmatter | §9, §11.1 | Remove YAML frontmatter from `log.md`. |
| **`E007`** | Frontmatter repeats a duplicate YAML key in the same mapping | §4, §11.1 | Deduplicate keys (e.g., merge two `tags:` lines into one `tags: [...]` list). |

---

## 2. Specification Warnings (`W*` — Exit Status 1 with `--strict`)

| Code | Trigger Condition | Spec Section | How to Fix |
| :--- | :--- | :---: | :--- |
| **`W101`** | Invalid RFC 3339 timestamp or malformed `{ from, to }` `usage_window` | §5 | Quote timestamps as `"YYYY-MM-DDTHH:MM:SSZ"` or `"YYYY-MM-DD"`. |
| **`W102`** | `generated` is not a mapping or lacks `generated.by` | §5.2 | Write `generated: { by: "tool/ver", at: "2026-12-07T00:00:00Z" }`. |
| **`W103`** | Invalid actor format on `generated.by`, `verified[].by`, or `sources[].author` | §7 | Use `<producer>/<version>` or `<scheme>:<id>` (`human:`, `team:`, `process:`). |
| **`W104`** | A `verified` entry lacks `by` or `at` | §5.2 | Provide both `by` and `at` on every verification event. |
| **`W105`** | `status` is outside `draft`, `stable`, `deprecated` | §5.4 | Use one of the three standard lifecycle statuses. |
| **`W106`** | A `sources` entry lacks `resource` | §5.1 | Add a URL, `/`-path, or scope descriptor string to `resource`. |
| **`W107`** | Duplicate `id` across `sources` entries | §5.1 | Give each `sources` entry a unique `id`. |
| **`W108`** | Body prose contains footnote `[^label]` with no matching `sources[].id` | §5.1 | Add a matching `sources` entry with `id: label` (never use bare `[^1]` without a source entry). |
| **`W109`** | `sources[].usage_count` set without a sibling or entry-level `usage_window` | §5.1 | Add `usage_window: { from: "...", to: "..." }`. |
| **`W110`** | `tags` written as a scalar string instead of a YAML list | §4.1, §11.2 | Change `tags: a, b` to `tags: [a, b]`. |
| **`W111`** | `Attested Computation` missing `runtime` | §10.2 | Add `runtime: bigquery` (or `sqlite`, `dbt`, `postgres`, `python`). |
| **`W112`** | `Attested Computation` has neither (or both!) `computation` path and `# Computation` fence | §10.3 | Provide **either** `computation: /path` **or** one fenced block under `# Computation`. |
| **`W113`** | A `parameters` entry lacks `name` or `type` | §10.2 | Write `{ name: param_name, type: string, required: true }`. |
| **`W114`** | `executor` or `attester` lacks `resource`, or `executor.receipt` is not a list | §10.2 | Ensure `resource` is set and `executor.receipt` is a YAML list of field names. |
| **`W115`** | Markdown body link target does not resolve to an existing file in the bundle | §6.1 | Fix the relative path or create the target file. |
| **`W116`** | Frontmatter path field (`resource`, `superseded_by`, `attester.resource`, `license`, etc.) missing | §6.2, §8.1 | Prefix bundle-root paths with `/` and verify the target file exists (or use valid SPDX for `license`). |
| **`W117`** | String field (`okf_version`, `type`, `title`, `description`, `status`) parsed as number/bool | §4, §8.1 | Wrap in quotes, e.g., `okf_version: "0.3"`. |
| **`W118`** | `log.md` date headings are not in reverse chronological order (newest first) | §9 | Put newer `## YYYY-MM-DD` sections above older ones. |
| **`W119`** | Bare path field resolved only via v0.2 bundle-root fallback | §6.2 | Add a leading slash: `/references/...`. |
| **`W120`** | `.md` file has no frontmatter or no `type` (not a concept) | §3.2 | Expected **only** for repo docs like `README.md`; add `type:` if intended as a concept. |
| **`W122`** | `generated.at` or `verified[].at` uses date-only form instead of full date-time | §5 | Use `"YYYY-MM-DDTHH:MM:SSZ"` so timestamp comparisons are exact. |
| **`W123`** | `superseded_by` is set when `status` is not `deprecated` | §5.4 | Add `status: deprecated` or remove `superseded_by`. |
| **`W125`** | Missing root `index.md` or missing `okf_version` in root `index.md` | §8.1 | Add root `index.md` with `okf_version: "0.3"`. |
| **`W126`** | Multiple fenced code blocks under `# Computation` | §10.3 | Keep exactly one fenced code block inside `# Computation`. |

---

## 3. Informational Findings (`I*` — Never Fail)

- **`I201`**: `now >= stale_after` — Concept is stale and due for re-verification (§5.5).
- **`I203`**: Unknown top-level key does not use the `x-` extension prefix (§4.1).
- **`I204`**: All `verified` timestamps are older than `generated.at` — Concept currently evaluates to `unverified` (§5.3).
- **`I205`**: `Attested Computation` omits `attester` — Results cannot be marked attested (§10.2).

See [Module 7](../modules/07-validation-tooling-and-knowledge-ci.md) for CI integration patterns.

[^okf-spec-v03]: Open Knowledge Format (OKF) v0.3 Specification
[^okf-validator]: Official OKF v0.3 Validator Script (validate.py)
