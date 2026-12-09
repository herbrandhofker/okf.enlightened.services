---
type: Metric
title: Maandelijkse terugkerende omzet (legacy bruto)
description: Verouderde bruto-MRR-definitie die eenmalige opstartkosten meetelde; vervangen door de genormaliseerde MRR.
tags: [novapay, finance, mrr, legacy]
status: deprecated
superseded_by: /showcase/metrics/mrr.md
generated: { by: "antigravity/gemini-4", at: "2026-10-16T08:00:00Z" }
verified: { by: "human:alice-fpa", at: "2026-10-16T11:00:00Z" }
sources:
  - id: rev-policy-v4
    resource: https://wiki.novapay.example/finance/mrr-policy-v4
    title: NovaPay MRR-recognitiebeleid v4
    author: "team:finance-fpa"
---

# Maandelijkse terugkerende omzet (legacy bruto) — VERVANGEN

> **Vervangen op 2026-10-15:** Deze metriek is afgeschaft en opgevolgd door [maandelijkse terugkerende omzet (MRR)](mrr.md).

Vóór financieel beleid v4[^rev-policy-v4] telden oude operationele dashboards `setup_fee_cents` uit [klantabonnementen](../tables/subscriptions.md) op bij de MRR van de eerste maand. Daardoor werd de terugkerende omzet in maanden met veel nieuwe klanten te hoog voorgesteld. Die werkwijze mag niet meer worden gebruikt voor actuele rapportage.

[^rev-policy-v4]: NovaPay MRR-recognitiebeleid v4
