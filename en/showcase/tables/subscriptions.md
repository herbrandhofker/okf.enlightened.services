---
type: Table
title: Customer Subscriptions
description: One row per SaaS customer subscription contract, tracking plan tier, billing interval, and recurring amount.
resource: sqlite://novapay/subscriptions
tags: [novapay, billing, subscriptions, core]
generated: { by: "antigravity/gemini-4", at: "2026-11-28T10:00:00Z" }
verified: { by: "human:alice-fpa", at: "2026-11-29T14:15:00Z" }
stale_after: "2027-06-30T00:00:00Z"
sources:
  - id: billing-ddl
    resource: https://git.novapay.example/billing-service/migrations/004_subscriptions.sql
    title: Billing Service Subscriptions DDL
    author: "team:billing-eng"
    last_modified: "2026-11-15T00:00:00Z"
---

# Customer Subscriptions (`subscriptions`)

*(Illustrative NovaPay teaching concept with simulated human verification for course demonstrations.)*

The `subscriptions` table stores one row per customer subscription snapshot per `active_month`.[^billing-ddl] It is the authoritative source of truth for [Monthly Recurring Revenue (MRR)](../metrics/mrr.md) and [Quarterly Logo Churn Rate](../computations/churn-rate-quarterly.md).

**Caveats:**
- Trial subscriptions (`is_trial = 1`) carry a non-zero `recurring_cents` preview price and **must be excluded** from recognised recurring revenue.
- Annual contracts store the full 12-month contract charge in `recurring_cents` (`billing_interval = 'annual'`) and must be divided by `12.0` when computing monthly recurring figures.

# Schema

| Column | Type | Description |
| :--- | :--- | :--- |
| `subscription_id` | `TEXT` | Primary key per contract-month row (`sub_001`, `sub_002`, ...). |
| `customer_id` | `TEXT` | Unique NovaPay customer account identifier. |
| `active_month` | `TEXT` | Billing month in `YYYY-MM` format (e.g., `'2026-11'`). |
| `plan_tier` | `TEXT` | Product tier (`'starter'`, `'growth'`, `'enterprise'`). |
| `billing_interval` | `TEXT` | Either `'monthly'` or `'annual'`. |
| `recurring_cents` | `INTEGER` | Contracted recurring fee in USD cents (excludes setup fees and sales tax). |
| `setup_fee_cents` | `INTEGER` | One-time onboarding charge in USD cents (excluded from normalized MRR). |
| `is_trial` | `INTEGER` | `1` during free trial period, `0` once converted to paid. |
| `status` | `TEXT` | `'active'`, `'canceled'`, or `'past_due'`. |

# Examples

```sql
SELECT plan_tier, COUNT(*) AS active_paid_contracts
FROM subscriptions
WHERE active_month = '2026-11'
  AND status = 'active'
  AND is_trial = 0
GROUP BY plan_tier;
```

Joined operationally with [Payment Webhook Events](payment-events.md) on `subscription_id` during billing incident triage.

[^billing-ddl]: Billing Service Subscriptions DDL
