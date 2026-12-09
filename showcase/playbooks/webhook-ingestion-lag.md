---
type: Playbook
title: "Incidentrespons: vertraging bij de verwerking van betalingswebhooks"
description: Draaiboek voor triage en herstel wanneer de verwerking van `payment_events` achterloopt op de SLA van 15 minuten.
tags: [novapay, oncall, incident, webhooks, playbook]
generated: { by: "antigravity/gemini-4", at: "2026-11-29T16:00:00Z" }
verified: { by: "human:marcus-sre", at: "2026-11-30T10:00:00Z" }
sources:
  - id: billing-sla
    resource: https://wiki.novapay.example/sre/billing-ingestion-sla
    title: SLA en architectuur voor de verwerking van betalingswebhooks
    author: "team:billing-sre"
---

# Wanneer dit draait

*(Illustratief NovaPay-operationeel draaiboek dat een concept zonder externe `resource`-URI laat zien.)*

Deze alert draait wanneer `MAX(received_at)` in [betalingswebhookgebeurtenissen](../tables/payment-events.md) meer dan **15 minuten** achterloopt op het moment waarop de betaalprovider de gebeurtenis uitstuurde.[^billing-sla] Tijdens een vertraging verschijnen recente verlengingen en opzeggingen nog niet in [klantabonnementen](../tables/subscriptions.md).

# Triage-stappen

1. **Controleer de gatewaystatus:** Kijk of de upstream-betaalprovider vertraging heeft bij de levering van webhooks.
2. **Controleer de wachtrij van de consumer:** Controleer of de worker-pods van de deployment `billing-webhook-ingestor` verzadigd zijn.
3. **Herhaal het gemiste venster:** Zodra de workers hersteld zijn, start je een idempotente herhaling van de gatewaygebeurtenissen. Dat is veilig omdat `payment_events` op `gateway_event_id` dedupliceert.
4. **Pauzeer exporten voor de financiële afsluiting:** Waarschuw Finance FP&A als de vertraging overlapt met de maandafsluiting van [maandelijkse terugkerende omzet (MRR)](../metrics/mrr.md).

[^billing-sla]: SLA en architectuur voor de verwerking van betalingswebhooks
