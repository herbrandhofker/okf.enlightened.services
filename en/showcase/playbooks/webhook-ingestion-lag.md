---
type: Playbook
title: "Incident Response: Payment Webhook Ingestion Lag"
description: Triage and recovery runbook when `payment_events` ingestion lags behind the 15-minute billing SLA.
tags: [novapay, oncall, incident, webhooks, playbook]
generated: { by: "antigravity/gemini-4", at: "2026-11-29T16:00:00Z" }
verified: { by: "human:marcus-sre", at: "2026-11-30T10:00:00Z" }
sources:
  - id: billing-sla
    resource: https://wiki.novapay.example/sre/billing-ingestion-sla
    title: Billing Webhook Ingestion SLA & Architecture
    author: "team:billing-sre"
---

# Trigger

*(Illustrative NovaPay operational runbook demonstrating a concept without an external `resource` URI.)*

This alert triggers when `MAX(received_at)` in [Payment Webhook Events](../tables/payment-events.md) lags behind processor event emission by more than **15 minutes**.[^billing-sla] During a lag window, recent renewals and cancellations will not yet appear in [Customer Subscriptions](../tables/subscriptions.md).

# Triage Steps

1. **Check Gateway Status:** Confirm whether the upstream payment processor is experiencing webhook delivery delays.
2. **Inspect Consumer Queue Depth:** Verify worker pod saturation on the `billing-webhook-ingestor` deployment.
3. **Replay Missed Window:** Once workers recover, trigger an idempotent gateway event replay—safe because `payment_events` keys on `gateway_event_id`.
4. **Pause Financial Close Exports:** Notify Finance FP&A if lag overlaps month-end [Monthly Recurring Revenue (MRR)](../metrics/mrr.md) close.

[^billing-sla]: Billing Webhook Ingestion SLA & Architecture
