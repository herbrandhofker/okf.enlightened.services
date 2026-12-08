---
type: Hands-On Lab
title: "Lab 3: Executing & Attesting a Sanctioned SQLite Computation"
description: Build, parameterize, run, and deterministically attest a financial SQL computation end-to-end against a local SQLite database.
tags: [lab, attested-computation, sqlite, attester, executor, hands-on]
generated: { by: "antigravity/gemini-4", at: "2026-12-07T15:45:00Z" }
sources:
  - id: okf-spec-v03
    resource: https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md
    title: Open Knowledge Format (OKF) v0.3 Specification
    author: "team:okf-authors"
x-okfcourse-lab: "03"
x-okfcourse-duration: "45m"
---

# Lab 3: Executing & Attesting a Sanctioned SQLite Computation

**Prerequisites:** [Module 5: Deterministic Numbers — Attested Computations](../modules/05-attested-computations.md).

## Scenario & Goal

In this lab, you will run the 6-step OKF v0.3 Attested Computation pipeline (§10.5)[^okf-spec-v03] against our live NovaPay showcase computation ([monthly-recurring-revenue.md](../showcase/computations/monthly-recurring-revenue.md)) using [run_sqlite.py](../references/executors/run_sqlite.py) and [sqlite_sql_attester.py](../references/attesters/sqlite_sql_attester.py). Then you will simulate **two real-world LLM failures**—a tampered SQL `WHERE` clause and a hallucinated display figure—and prove that deterministic attestation catches both!

---

## Part 1: Run & Attest the Happy Path

### Step 1: Inspect the Contract
Read [showcase/computations/monthly-recurring-revenue.md](../showcase/computations/monthly-recurring-revenue.md). Notice:
- `runtime: sqlite`
- `parameters: [{ name: billing_month, type: string, required: true }]`
- `executor.resource: /references/executors/run_sqlite.py`
- `attester.resource: /references/attesters/sqlite_sql_attester.py`

### Step 2: Execute Parameterized Computation for `2026-11`

```bash
python3 references/executors/run_sqlite.py \
  --bundle . \
  --concept showcase/computations/monthly-recurring-revenue.md \
  --param billing_month=2026-11 \
  --receipt-out .lab-workspace/mrr-2026-11-receipt.json
```

Inspect `.lab-workspace/mrr-2026-11-receipt.json`: the authoritative result is **`14850.0`** ($500 + $2,000 monthly + $148,200/12 annual, excluding the $999 active trial and $199 canceled subscription).

### Step 3: Run the Deterministic Attester

```bash
python3 references/attesters/sqlite_sql_attester.py \
  --bundle . \
  --concept showcase/computations/monthly-recurring-revenue.md \
  --receipt .lab-workspace/mrr-2026-11-receipt.json \
  --claimed-value 14850.0
```

**Expected Output:** Exit code `0` with `"ok": true`!

---

## Part 2: Red-Team the Attestation Gate!

### Attack A: Rogue Agent Rewrites SQL (Forgets `AND is_trial = 0`)

Simulate an LLM that ignores the sanctioned query and runs its own SQL (accidentally including trial plans, inflating MRR to `$15,849.00`):

```bash
python3 references/executors/run_sqlite.py \
  --bundle . \
  --concept showcase/computations/monthly-recurring-revenue.md \
  --param billing_month=2026-11 \
  --sql-override "SELECT ROUND(SUM(CASE billing_interval WHEN 'annual' THEN recurring_cents/12.0/100.0 ELSE recurring_cents/100.0 END), 2) FROM subscriptions WHERE status = 'active' AND active_month = :billing_month" \
  --receipt-out .lab-workspace/tampered-receipt.json

python3 references/attesters/sqlite_sql_attester.py \
  --bundle . \
  --concept showcase/computations/monthly-recurring-revenue.md \
  --receipt .lab-workspace/tampered-receipt.json \
  --claimed-value 15849.0
```

**Observe:** Exit code `1` (`"ok": false`, `"Query provenance mismatch: executed_sql in receipt does not match the sanctioned computation in the bundle!"`). Under OKF gating rules, the consumer **hard-blocks** `$15,849.00` from ever reaching the user!

### Attack B: Valid Execution, Hallucinated LLM Prose Number

Now pass the *valid* receipt (`.lab-workspace/mrr-2026-11-receipt.json`), while simulating an LLM that misstates the figure as `15000.0`:

```bash
python3 references/attesters/sqlite_sql_attester.py \
  --bundle . \
  --concept showcase/computations/monthly-recurring-revenue.md \
  --receipt .lab-workspace/mrr-2026-11-receipt.json \
  --claimed-value 15000.0
```

**Observe:** Exit code `1` (`"ok": false`, `"Value fidelity mismatch: agent claimed '15000.0', authoritative computation produced 14850.0"`).

---

## Part 3: Author Your Own `Attested Computation`

Now create a new sanctioned computation inside your Lab 1 bundle (`.lab-workspace/cloudpulse-bundle/computations/active-enterprise-mrr.md`) or run [churn-rate-quarterly.md](../showcase/computations/churn-rate-quarterly.md) for `--param target_month=2026-11` (expect `25.0`%), noting how a compliant consumer **must** warn the user that `churn-rate-quarterly` is past its `stale_after` (`2026-10-01T00:00:00Z`) even though runtime attestation passes!

Continue next to [Lab 4: Building a Trust-Aware Consumer & Conflict Resolver](lab-04-build-an-okf-consumer-agent.md).

[^okf-spec-v03]: Open Knowledge Format (OKF) v0.3 Specification
