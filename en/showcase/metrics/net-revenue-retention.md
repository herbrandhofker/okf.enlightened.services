---
type: Metric
title: Net Revenue Retention (NRR)
description: Draft cohort expansion-minus-churn retention metric currently awaiting Finance FP&A sign-off.
tags: [novapay, finance, retention, nrr]
status: draft
generated: { by: "antigravity/gemini-4", at: "2026-12-06T17:00:00Z" }
sources:
  - id: revops-rfc
    resource: https://wiki.novapay.example/revops/rfc-019-nrr-cohorts
    title: "RFC-019: Cohort Net Revenue Retention Proposal"
    author: "team:revops"
---

# Net Revenue Retention (NRR)

*(Illustrative NovaPay teaching concept demonstrating `status: draft` and the `unverified` trust tier.)*

**Net Revenue Retention (NRR)** tracks the percentage of [Monthly Recurring Revenue (MRR)](mrr.md) retained from an existing cohort of paid customers in [Customer Subscriptions](../tables/subscriptions.md) over a trailing 12-month period, factoring in plan upgrades, downgrades, and cancellations.[^revops-rfc]

## Open Review Questions (Draft)

- Pending FP&A decision on whether customers acquired via M&A mid-year enter the starting cohort immediately or after 90 days.
- No sanctioned `Attested Computation` has been approved yet.

[^revops-rfc]: RFC-019: Cohort Net Revenue Retention Proposal
