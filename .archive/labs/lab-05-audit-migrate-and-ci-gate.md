---
type: Hands-On Lab
title: "Lab 5: Auditing, Migrating & CI-Gating a Legacy v0.2 Bundle"
description: Diagnose errors and warnings in a realistic legacy bundle, migrate it to OKF v0.3, and configure an automated Pull Request quality gate.
tags: [lab, migration, validation, ci-cd, troubleshooting, hands-on]
generated: { by: "antigravity/gemini-4", at: "2026-12-07T15:45:00Z" }
sources:
  - id: okf-spec-v03
    resource: https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md
    title: Open Knowledge Format (OKF) v0.3 Specification
    author: "team:okf-authors"
x-okfcourse-lab: "05"
x-okfcourse-duration: "45m"
---

# Lab 5: Auditing, Migrating & CI-Gating a Legacy v0.2 Bundle

**Prerequisites:** [Module 7: Validation, Visualization, Migration & Knowledge CI/CD](../modules/07-validation-tooling-and-knowledge-ci.md) and [Validator Codes & Consumer Conformance Reference](../references/validator-and-consumer-rules.md).

## Scenario & Goal

You just inherited **ShopStream Analytics**, an older OKF v0.2 bundle authored hastily by a mix of humans and unvalidated scripts. Your goal is to generate the broken bundle in `.lab-workspace/legacy-bundle`, diagnose **every conformance error and warning**, migrate it cleanly to **OKF v0.3**,[^okf-spec-v03] and verify that `validate.py --strict` passes with exit code `0`!

---

## Step 1: Generate & Audit the Broken Bundle

Run the setup script included in this course:

```bash
python3 .archive/labs/tools/setup_lab05_bundle.py
python3 references/scripts/validate.py .lab-workspace/legacy-bundle
```

You should see **4 Conformance Errors** (`E004`, `E005`, `E006`, `E007`) and **multiple Warnings** (`W101`, `W103`, `W108`, `W109`, `W117`, `W118`, `W119`)!

---

## Step 2: Repair & Migrate Every Defect to OKF v0.3

Work through each file in `.lab-workspace/legacy-bundle` using the migration rules from [Module 7](../modules/07-validation-tooling-and-knowledge-ci.md):

1. **Root `index.md` (`W117` + v0.3 upgrade):**
   - Upgrade `okf_version: 0.2` to quoted `okf_version: "0.3"`.
2. **Subdirectory `tables/index.md` (`E004`) + Missing `metrics/index.md`:**
   - Strip the illegal YAML frontmatter from `tables/index.md`.
   - Optionally add `metrics/index.md` (without frontmatter) for complete progressive disclosure.
3. **`log.md` (`E006`, `E005`, `W118`):**
   - Remove the `---` YAML frontmatter block (`E006`).
   - Change `## May 15, 2026` to ISO 8601 `## 2026-05-15` (`E005`).
   - Reorder the date sections newest-first: `2026-05-20`, then `2026-05-15`, then `2026-04-01` (`W118`).
   - Prepend a `## 2026-12-07` entry documenting your migration to OKF v0.3!
4. **`tables/orders.md` (`E007`, `W110`, `W103`, `W101`):**
   - Merge the duplicate `tags:` keys (`E007`) and comma-separated string (`W110`) into `tags: [ecommerce, orders, core]`.
   - Fix `generated.by: alice` (`W103`) to a valid actor scheme: `"human:alice"`.
   - Fix `generated.at: "2026/05/20 14:00:00"` (`W101`) to RFC 3339 `"2026-05-20T14:00:00Z"`.
5. **`metrics/gross-margin.md` (`W119`/`W116`, `W108`, `W109`):**
   - Prefix the v0.2 bare path field `attester.resource` with a leading slash: `/references/attesters/check_sql.py` (recall that once `index.md` declares `okf_version: "0.3"`, bare path fields no longer fall back to the bundle root!).
   - Add a `usage_window: { from: "2026-05-01T00:00:00Z", to: "2026-05-31T00:00:00Z" }` for `usage_count: 1200` (`W109`).
   - Add a `sources` entry with `id: margin-doc` so the prose footnote `[^margin-doc]` resolves cleanly (`W108`).

---

## Step 3: Verify Strict Conformance & Render the Migrated Graph

Run your CI gate check and build an interactive visualization of your repaired bundle:

```bash
python3 references/scripts/validate.py .lab-workspace/legacy-bundle --strict
python3 references/scripts/scan.py .lab-workspace/legacy-bundle
python3 references/scripts/visualize_bundle.py .lab-workspace/legacy-bundle --out .lab-workspace/shopstream-viz.html
```

**Final Acceptance Criterion:**
```text
5 files checked: 0 errors, 0 warnings, 0 info. The bundle is conformant.
```

Congratulations—you can now author, enrich, attest, consume, migrate, and CI-gate production Open Knowledge Format v0.3 bundles!

[^okf-spec-v03]: Open Knowledge Format (OKF) v0.3 Specification
