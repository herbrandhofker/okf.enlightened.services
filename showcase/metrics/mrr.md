---
type: Metric
title: Maandelijkse terugkerende omzet (MRR)
description: Genormaliseerde maandelijkse terugkerende omzet over actieve betaalde abonnementen, exclusief eenmalige opstartkosten en belastingen.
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
    title: NovaPay MRR-recognitiebeleid v4
    author: "team:finance-fpa"
    last_modified: "2026-10-15T00:00:00Z"
  - id: exec-mrr-dash
    resource: https://bi.novapay.example/dashboards/exec-mrr
    title: Executive SaaS MRR-scorekaart
    author: "team:revops"
    usage_count: 4200
    last_modified: "2026-11-28T09:15:00Z"
usage_window: { from: "2026-11-01T00:00:00Z", to: "2026-11-30T00:00:00Z" }
---

# Maandelijkse terugkerende omzet (MRR)

*(Illustratief NovaPay-lesconcept dat het trustniveau `human-reviewed`, bronkwaliteit en de koppeling met een `Attested Computation` laat zien.)*

**Maandelijkse terugkerende omzet (MRR)** meet de genormaliseerde contractuele maandelijkse terugkerende omzet in USD over alle actieve, niet-proefabonnementen in [klantabonnementen](../tables/subscriptions.md).[^rev-policy-v4] De metriek vervangt de afgeschafte [maandelijkse terugkerende omzet (legacy bruto)](mrr-legacy.md) en levert het hoofdcijfer op de management-scorekaart.[^exec-mrr-dash]

## Insluitings- en normalisatieregels

1. **Alleen actief en betaald:** Neem alleen rijen mee met `status = 'active'` en `is_trial = 0`.[^rev-policy-v4]
2. **Jaarnormalisatie:** Deel `recurring_cents` bij contracten met `billing_interval = 'annual'` door `12.0`.
3. **Strikte uitsluitingen:** Eenmalige `setup_fee_cents`, verbruikskosten boven de limiet en btw worden uitgesloten.

## Goedgekeurde berekening

Bereken MRR altijd via [genormaliseerde MRR voor factuurmaand](../computations/monthly-recurring-revenue.md). Lezers mogen geen ad-hoc-MRR-query's schrijven.

[^rev-policy-v4]: NovaPay MRR-recognitiebeleid v4
[^exec-mrr-dash]: Executive SaaS MRR-scorekaart
