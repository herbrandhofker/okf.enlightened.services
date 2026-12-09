---
type: Table
title: Klantabonnementen
description: Eén rij per abonnement van een SaaS-klant, met abonnementsniveau, factuurinterval en terugkerend bedrag.
resource: sqlite://novapay/subscriptions
tags: [novapay, billing, subscriptions, core]
generated: { by: "antigravity/gemini-4", at: "2026-11-28T10:00:00Z" }
verified: { by: "human:alice-fpa", at: "2026-11-29T14:15:00Z" }
stale_after: "2027-06-30T00:00:00Z"
sources:
  - id: billing-ddl
    resource: https://git.novapay.example/billing-service/migrations/004_subscriptions.sql
    title: DDL voor abonnementen van de factureringsdienst
    author: "team:billing-eng"
    last_modified: "2026-11-15T00:00:00Z"
---

# Klantabonnementen (`subscriptions`)

*(Illustratief NovaPay-lesconcept met gesimuleerde menselijke verificatie voor cursusdemonstraties.)*

De tabel `subscriptions` bevat één rij per abonnementsmoment per `active_month`.[^billing-ddl] Het is de gezaghebbende bron voor [maandelijkse terugkerende omzet (MRR)](../metrics/mrr.md) en [kwartaalverloop van klanten](../computations/churn-rate-quarterly.md).

**Let op:**
- Proefabonnementen (`is_trial = 1`) hebben een niet-nul `recurring_cents`-previewprijs en **moeten worden uitgesloten** van erkende terugkerende omzet.
- Jaarcontracten bevatten de volledige contractprijs voor twaalf maanden in `recurring_cents` (`billing_interval = 'annual'`) en moeten bij maandelijkse berekeningen door `12.0` worden gedeeld.

# Schema

| Kolom | Type | Beschrijving |
| :--- | :--- | :--- |
| `subscription_id` | `TEXT` | Primaire sleutel per contract-maandrij (`sub_001`, `sub_002`, ...). |
| `customer_id` | `TEXT` | Unieke identificatie van het NovaPay-klantaccount. |
| `active_month` | `TEXT` | Factuurmaand in `YYYY-MM`-formaat (bijvoorbeeld `'2026-11'`). |
| `plan_tier` | `TEXT` | Productniveau (`'starter'`, `'growth'`, `'enterprise'`). |
| `billing_interval` | `TEXT` | Ofwel `'monthly'` ofwel `'annual'`. |
| `recurring_cents` | `INTEGER` | Contractueel terugkerend bedrag in Amerikaanse dollarcenten (exclusief opstartkosten en btw). |
| `setup_fee_cents` | `INTEGER` | Eenmalige onboardingkosten in dollarcenten (uitgesloten van genormaliseerde MRR). |
| `is_trial` | `INTEGER` | `1` tijdens de gratis proefperiode, `0` zodra het abonnement betaald is. |
| `status` | `TEXT` | `'active'`, `'canceled'` of `'past_due'`. |

# Voorbeelden

```sql
SELECT plan_tier, COUNT(*) AS active_paid_contracts
FROM subscriptions
WHERE active_month = '2026-11'
  AND status = 'active'
  AND is_trial = 0
GROUP BY plan_tier;
```

Operationeel gekoppeld aan [betalingswebhookgebeurtenissen](payment-events.md) via `subscription_id` tijdens de afhandeling van factureringsincidenten.

[^billing-ddl]: DDL voor abonnementen van de factureringsdienst
