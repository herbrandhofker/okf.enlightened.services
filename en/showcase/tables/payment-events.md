---
type: Table
title: Payment Webhook Events
description: Append-only ledger of raw payment processor webhook events received by the billing ingestion service.
resource: sqlite://novapay/payment_events
tags: [novapay, billing, webhooks, ingestion]
generated: { by: "antigravity/gemini-4", at: "2026-11-28T10:15:00Z" }
verified: { by: "process:nightly-schema-sync", at: "2026-12-06T03:00:00Z" }
sources:
  - id: webhook-proto
    resource: https://git.novapay.example/billing-service/proto/payment_event.proto
    title: Payment Webhook Event Protobuf Contract
    author: "team:billing-eng"
    last_modified: "2026-11-10T00:00:00Z"
---

# Payment Webhook Events (`payment_events`)

*(Illustrative NovaPay teaching concept demonstrating the `machine-confirmed` trust tier via `process:nightly-schema-sync`.)*

Append-only table recording every inbound payment gateway webhook (`invoice.paid`, `invoice.payment_failed`, `customer.subscription.updated`).[^webhook-proto] Downstream workers reconcile these events to update [Customer Subscriptions](subscriptions.md).

**Caveat:** Gateway webhooks have at-least-once delivery semantics; always deduplicate on `gateway_event_id` before counting events! If `received_at` lags behind real time by more than 15 minutes, follow [Incident Response: Payment Webhook Ingestion Lag](../playbooks/webhook-ingestion-lag.md).

# Schema

| Column | Type | Description |
| :--- | :--- | :--- |
| `gateway_event_id` | `TEXT` | Globally unique idempotency ID from payment processor. |
| `subscription_id` | `TEXT` | Foreign key linking to [Customer Subscriptions](subscriptions.md). |
| `event_type` | `TEXT` | Processor event type (`'invoice.paid'`, `'invoice.payment_failed'`). |
| `amount_cents` | `INTEGER` | Settled or attempted charge amount in USD cents. |
| `occurred_at` | `TEXT` | RFC 3339 timestamp when the processor emitted the event. |
| `received_at` | `TEXT` | RFC 3339 timestamp when NovaPay persisted the webhook. |

# Examples

```sql
SELECT event_type, COUNT(DISTINCT gateway_event_id) AS unique_events
FROM payment_events
WHERE occurred_at >= '2026-11-01T00:00:00Z'
GROUP BY event_type;
```

[^webhook-proto]: Payment Webhook Event Protobuf Contract
