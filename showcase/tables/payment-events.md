---
type: Table
title: Betalingswebhookgebeurtenissen
description: Alleen-toevoegen-logboek van ruwe webhookgebeurtenissen die de factureringsdienst van de betaalprovider ontvangt.
resource: sqlite://novapay/payment_events
tags: [novapay, billing, webhooks, ingestion]
generated: { by: "antigravity/gemini-4", at: "2026-11-28T10:15:00Z" }
verified: { by: "process:nightly-schema-sync", at: "2026-12-06T03:00:00Z" }
sources:
  - id: webhook-proto
    resource: https://git.novapay.example/billing-service/proto/payment_event.proto
    title: Protobuf-contract voor betalingswebhookgebeurtenissen
    author: "team:billing-eng"
    last_modified: "2026-11-10T00:00:00Z"
---

# Betalingswebhookgebeurtenissen (`payment_events`)

*(Illustratief NovaPay-lesconcept dat het trustniveau `machine-confirmed` laat zien via `process:nightly-schema-sync`.)*

Alleen-toevoegen-tabel die elke inkomende webhook van de betaalprovider vastlegt (`invoice.paid`, `invoice.payment_failed`, `customer.subscription.updated`).[^webhook-proto] Downstream-workers verwerken deze gebeurtenissen om [klantabonnementen](subscriptions.md) bij te werken.

**Let op:** webhooks van de betaalprovider hebben at-least-once-levering; dedupliceer altijd op `gateway_event_id` voordat je gebeurtenissen telt. Loopt `received_at` meer dan 15 minuten achter op de werkelijkheid, volg dan [incidentrespons: vertraging bij de verwerking van betalingswebhooks](../playbooks/webhook-ingestion-lag.md).

# Schema

| Kolom | Type | Beschrijving |
| :--- | :--- | :--- |
| `gateway_event_id` | `TEXT` | Globaal unieke idempotentie-ID van de betaalprovider. |
| `subscription_id` | `TEXT` | Vreemde sleutel naar [klantabonnementen](subscriptions.md). |
| `event_type` | `TEXT` | Type gebeurtenis van de provider (`'invoice.paid'`, `'invoice.payment_failed'`). |
| `amount_cents` | `INTEGER` | Afgerekend of geprobeerd bedrag in Amerikaanse dollarcenten. |
| `occurred_at` | `TEXT` | RFC 3339-tijdstempel waarop de provider de gebeurtenis uitstuurde. |
| `received_at` | `TEXT` | RFC 3339-tijdstempel waarop NovaPay de webhook opsloeg. |

# Voorbeelden

```sql
SELECT event_type, COUNT(DISTINCT gateway_event_id) AS unique_events
FROM payment_events
WHERE occurred_at >= '2026-11-01T00:00:00Z'
GROUP BY event_type;
```

[^webhook-proto]: Protobuf-contract voor betalingswebhookgebeurtenissen
