---
type: Metric
title: Monthly Recurring Revenue (MRR)
description: Normalized monthly recurring revenue across active paid subscriptions, excluding one-time setup fees and taxes.
tags: [novapay, finance, mrr, revenue, tier-1]
status: stable
generated: { by: "antigravity/gemini-4", at: "2026-12-01T09:00:00Z" }
verified:
  - { by: "process:finance-reconcile", at: "2026-12-01T12:00:00Z" }
  - { by: "human:alice-fpa", at: "2026-12-02T14:30:00Z" }
stale_after: "2027-06-30T00:00:00Z"
sources:
  - id: rev-policy-v4
    resource: https://wiki.novapay.example/finance/mrr-policy-v4
    title: NovaPay MRR Recognition Policy v4
    author: "team:finance-fpa"
    last_modified: "2026-10-15T00:00:00Z"
  - id: exec-mrr-dash
    resource: https://bi.novapay.example/dashboards/exec-mrr
    title: Executive SaaS MRR Scorecard
    author: "team:revops"
    usage_count: 4200
    last_modified: "2026-11-28T09:15:00Z"
usage_window: { from: "2026-11-01T00:00:00Z", to: "2026-11-30T00:00:00Z" }
---

# Monthly Recurring Revenue (MRR)

*(Illustrative NovaPay teaching concept demonstrating `human-reviewed` trust, source credibility signals, and linkage to an `Attested Computation`.)*

**Monthly Recurring Revenue (MRR)** measures normalized contracted monthly recurring revenue in USD across all active, non-trial contracts in [Customer Subscriptions](../tables/subscriptions.md).[^rev-policy-v4] It replaces the retired [Monthly Recurring Revenue (Legacy Gross)](mrr-legacy.md) definition and powers the headline figure on the executive scorecard.[^exec-mrr-dash]

## Inclusion & Normalization Rules

1. **Active Paid Only:** Include only rows with `status = 'active'` and `is_trial = 0`.[^rev-policy-v4]
2. **Annual Normalization:** Divide `recurring_cents` on `billing_interval = 'annual'` contracts by `12.0`.
3. **Strict Exclusions:** One-time `setup_fee_cents`, usage overages, and sales taxes are excluded.

## Sanctioned Computation

Always compute MRR values via [Normalized MRR for Billing Month](../computations/monthly-recurring-revenue.md). Consumers must not write ad-hoc MRR queries.

[^rev-policy-v4]: NovaPay MRR Recognition Policy v4
[^exec-mrr-dash]: Executive SaaS MRR Scorecard
