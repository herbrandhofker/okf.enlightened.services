---
type: Metric
title: Monthly Recurring Revenue (Legacy Gross)
description: Deprecated gross MRR definition that included one-time onboarding fees; superseded by normalized MRR.
tags: [novapay, finance, mrr, legacy]
status: deprecated
superseded_by: /showcase/metrics/mrr.md
generated: { by: "antigravity/gemini-4", at: "2026-10-16T08:00:00Z" }
verified: { by: "human:alice-fpa", at: "2026-10-16T11:00:00Z" }
sources:
  - id: rev-policy-v4
    resource: https://wiki.novapay.example/finance/mrr-policy-v4
    title: NovaPay MRR Recognition Policy v4
    author: "team:finance-fpa"
---

# Monthly Recurring Revenue (Legacy Gross) — DEPRECATED

> **Deprecated on 2026-10-15:** This metric is retired and superseded by [Monthly Recurring Revenue (MRR)](mrr.md).

Prior to Finance Policy v4,[^rev-policy-v4] legacy operational dashboards added `setup_fee_cents` from [Customer Subscriptions](../tables/subscriptions.md) into first-month MRR. That practice overstated recurring run-rate during high-onboarding months and must no longer be used for current reporting.

[^rev-policy-v4]: NovaPay MRR Recognition Policy v4
