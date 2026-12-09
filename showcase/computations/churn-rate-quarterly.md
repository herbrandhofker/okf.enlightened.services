---
type: Attested Computation
title: Kwartaalverloop van klanten
description: Goedgekeurde SQLite-berekening voor het kwartaalverloop van betalende klanten; bewust voorbij de `stale_after`-datum gezet voor lesdoeleinden.
tags: [novapay, finance, churn, retention]
status: stable
runtime: sqlite
parameters:
  - { name: target_month, type: string, required: true }
executor:
  resource: /references/executors/run_sqlite.py
  receipt: [run_id, db_path, executed_sql, bound_parameters, result]
attester:
  resource: /references/attesters/sqlite_sql_attester.py
generated: { by: "antigravity/gemini-4", at: "2026-07-01T10:00:00Z" }
verified: { by: "process:nightly-dq", at: "2026-07-02T04:00:00Z" }
stale_after: "2026-10-01T00:00:00Z"
sources:
  - id: churn-std
    resource: https://wiki.novapay.example/revops/churn-definitions-2026
    title: RevOps-standaard voor klantverloop
    author: "team:revops"
---

# Computation

```sql
SELECT ROUND(
  100.0 * SUM(CASE WHEN status = 'canceled' THEN 1 ELSE 0 END)
  / NULLIF(COUNT(*), 0),
  2
) AS logo_churn_pct
FROM subscriptions
WHERE is_trial = 0
  AND active_month = :target_month
```

Berekent het percentage betalende klanten dat in een kwartaal vertrekt, op basis van [klantabonnementen](../tables/subscriptions.md) en de RevOps-standaard.[^churn-std] Let op: `stale_after` (`2026-10-01T00:00:00Z`) is bewust verstreken, zodat cursisten `I201` in `validate.py` en het filter `--stale` in `scan.py` kunnen zien.

[^churn-std]: RevOps-standaard voor klantverloop
