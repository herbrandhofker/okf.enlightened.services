---
type: Metric
title: Netto-omzetbehoud (NRR)
description: Concept-retentiemetriek op basis van cohortuitbreiding minus verloop, in afwachting van goedkeuring door Finance FP&A.
tags: [novapay, finance, retention, nrr]
status: draft
generated: { by: "antigravity/gemini-4", at: "2026-12-06T17:00:00Z" }
sources:
  - id: revops-rfc
    resource: https://wiki.novapay.example/revops/rfc-019-nrr-cohorts
    title: "RFC-019: voorstel voor netto-omzetbehoud per cohort"
    author: "team:revops"
---

# Netto-omzetbehoud (NRR)

*(Illustratief NovaPay-lesconcept dat `status: draft` en het trustniveau `unverified` laat zien.)*

**Netto-omzetbehoud (NRR)** meet welk percentage van de [maandelijkse terugkerende omzet (MRR)](mrr.md) behouden blijft uit een bestaand cohort betaalde klanten in [klantabonnementen](../tables/subscriptions.md), gemeten over de afgelopen twaalf maanden. Daarbij tellen upgrades, downgrades en opzeggingen mee.[^revops-rfc]

## Openstaande reviewvragen (concept)

- Finance FP&A moet nog beslissen of klanten die halverwege het jaar via een overname binnenkomen direct in het startcohort vallen of pas na 90 dagen.
- Er is nog geen goedgekeurde `Attested Computation` voor deze metriek.

[^revops-rfc]: RFC-019: voorstel voor netto-omzetbehoud per cohort
