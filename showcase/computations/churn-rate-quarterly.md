---
type: Attested Computation
title: Quarterly Logo Churn Rate
description: Sanctioned SQLite computation for quarterly customer logo churn rate, intentionally past its `stale_after` review date for teaching purposes.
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
    title: RevOps Logo Churn Standard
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

Computes paid customer logo cancellation percentage on [Customer Subscriptions](../tables/subscriptions.md) per the RevOps standard.[^churn-std] Note that `stale_after` (`2026-10-01T00:00:00Z`) has intentionally passed so students can observe `I201` in `validate.py` and `--stale` filtering in `scan.py`.

[^churn-std]: RevOps Logo Churn Standard
