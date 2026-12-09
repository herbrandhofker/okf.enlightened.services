---
type: Reference
title: Begrippenlijst
description: Eenduidige uitleg van de termen die in de OKF-cursus worden gebruikt.
tags: [begrippen, glossary, terminologie, reference]
generated: { by: "antigravity/gemini-4", at: "2026-12-09T12:00:00Z" }
sources:
  - id: okf-spec-v03
    resource: https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md
    title: Open Knowledge Format (OKF) v0.3 Specification
    author: "team:okf-authors"
---

# Begrippenlijst

Deze pagina legt de termen vast die in de cursus steeds dezelfde betekenis hebben. Zo voorkomen we dat dezelfde woorden op verschillende plekken net iets anders worden gebruikt.

| Term | Betekenis |
| :--- | :--- |
| **Kennisbank** | De map met kennis die je met mensen en AI deelt. In de voorbeelden heet die map `kennisbank/`. |
| **Kennisbundel** | De technische OKF-naam voor diezelfde map: één boom met concepten, submappen, `index.md` en `log.md`. In de uitleg zeggen we meestal “kennisbank”; in specificaties en validatie spreken we van een “bundel”. |
| **Concept** | Eén Markdown-bestand met een niet-lege `type` in het etiket. Eén concept gaat over één onderwerp. |
| **Etiket** | Het blok tussen twee regels van drie streepjes (`---`) bovenaan een concept. De technische naam is *frontmatter*. In de cursus gebruiken we vooral “etiket”. |
| **Index** | `index.md`, de inhoudsopgave van een map. Alleen de index in de hoofdmap heeft een etiket; een index in een submap niet. |
| **Logboek** | `log.md`, het wijzigingsdagboek van de map. Het heeft nooit een etiket en gebruikt datumkoppen van nieuw naar oud. |
| **Lezer** | Een programma of AI dat een kennisbank leest. De OKF-specificatie noemt dit een *consumer*. |
| **AI-hulp** | Een assistent waarmee je praat, zoals ChatGPT of Claude. Deze leest en schrijft mee, maar werkt niet zelfstandig. |
| **AI-agent** | Een zelfstandiger systeem dat zelf stappen zet: lezen, kiezen, een berekening uitvoeren en wegschrijven. |
| **Bron** | De plek waar de informatie oorspronkelijk vandaan komt: een document, dashboard, database of mail. |
| **Trust tier** | Het vertrouwensniveau dat een lezer berekent uit de bronnen en verificaties: `unverified`, `machine-confirmed` of `human-reviewed`. |
| **Tabel / Table** | Een beschrijving van een tabel of dataset: kolommen, types en herkomst. In de Nederlandse lessen zeggen we “tabel”; de showcase gebruikt de Engelse typewaarde `Table`. |
| **Metriek / Metric** | Een meetbaar cijfer met een definitie en berekening. In de Nederlandse lessen zeggen we “metriek”; de showcase gebruikt `Metric`. |
| **Stappenplan / Playbook** | Een vaste procedure voor een terugkerende taak. In de Nederlandse lessen zeggen we “stappenplan”; de showcase gebruikt `Playbook`. |
| **Rekenrecept / Attested Computation** | Een goedgekeurde berekening die een AI niet zelf mag bedenken. De vaste OKF-typewaarde is `Attested Computation`. |

Heb je een term gevonden die hier niet bij staat of die anders wordt gebruikt? Meld het, dan houden we deze lijst actueel.
