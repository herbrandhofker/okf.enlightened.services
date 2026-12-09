---
type: Attested Computation
title: Genormaliseerde MRR voor factuurmaand
description: Goedgekeurde SQLite-berekening voor genormaliseerde maandelijkse terugkerende omzet in een gegeven factuurmaand (`YYYY-MM`).
tags: [novapay, finance, mrr, revenue]
status: stable
runtime: sqlite
parameters:
  - { name: billing_month, type: string, required: true }
executor:
  resource: /references/executors/run_sqlite.py
  receipt: [run_id, db_path, executed_sql, bound_parameters, result]
attester:
  resource: /references/attesters/sqlite_sql_attester.py
generated: { by: "antigravity/gemini-4", at: "2026-12-01T10:00:00Z" }
verified: { by: "human:alice-fpa", at: "2026-12-02T14:30:00Z" }
stale_after: "2027-06-30T00:00:00Z"
sources:
  - id: rev-policy-v4
    resource: https://wiki.novapay.example/finance/mrr-policy-v4
    title: NovaPay MRR-recognitiebeleid v4
    author: "team:finance-fpa"
  - id: subs-table
    resource: /showcase/tables/subscriptions.md
    title: Tabel klantabonnementen
---

# Computation

```sql
SELECT ROUND(COALESCE(SUM(
  CASE billing_interval
    WHEN 'annual' THEN recurring_cents / 12.0 / 100.0
    WHEN 'monthly' THEN recurring_cents / 100.0
    ELSE 0.0
  END
), 0.0), 2) AS normalized_mrr_usd
FROM subscriptions
WHERE status = 'active'
  AND is_trial = 0
  AND active_month = :billing_month
```

Berekent de [maandelijkse terugkerende omzet (MRR)](../metrics/mrr.md) in USD uit [klantabonnementen](../tables/subscriptions.md)[^subs-table] volgens het NovaPay MRR-recognitiebeleid v4.[^rev-policy-v4]

[^rev-policy-v4]: NovaPay MRR-recognitiebeleid v4
[^subs-table]: Tabel klantabonnementen
