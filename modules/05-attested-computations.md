---
type: Course Module
title: "Les 5: Belangrijke cijfers die een AI niet zelf mag bedenken"
description: Hoe je een goedgekeurde berekening vastlegt als een soort verzegeld recept, zodat een AI alleen de invoer mag invullen en een controleprogramma achteraf bewijst dat het cijfer klopt.
tags: [berekeningen, cijfers, controle, sql, nederlands]
generated: { by: "opencode/deepseek-flash", at: "2026-12-07T21:20:00Z" }
sources:
  - id: okf-spec-v03
    resource: https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md
    title: Open Knowledge Format (OKF) v0.3 Specificatie
    author: "team:okf-authors"
x-okfcourse-module: "05"
x-okfcourse-duration: "45m"
---

# Les 5: Belangrijke cijfers die een AI niet zelf mag bedenken

## Leerdoelen

- Je weet waarom belangrijke cijfers een goedgekeurde berekening nodig hebben.
- Je kunt `Attested Computation`, executor en attester onderscheiden.
- Je herkent wanneer een berekening of getal geblokkeerd moet worden.

Kort gezegd gaat deze les over **betrouwbare cijfers**: de AI mag de berekening niet zelf verzinnen—alleen de invoer invullen.

## Waar deze les over gaat

Vraag een AI: *"Wat was onze omzet vorige maand?"* En je krijgt vaak een prachtig, overtuigend antwoord. Maar klopt het ook?

Een taalmodel is goed in taal, niet in rekenen. Het kan zomaar een filter vergeten, een verkeerde maand pakken of een getal afronden dat niet afgerond mag worden. Bij belangrijke cijfers is dat onacceptabel.

OKF lost dat op met een **Attested Computation**: een goedgekeurde berekening die als een verzegeld recept vastligt. De AI mag alleen de ingrediënten invullen—de maand, bijvoorbeeld. Aan de berekening zelf mag hij niet komen. Een controleprogramma kijkt achteraf of precies het goedgekeurde recept is gebruikt.

---

## Deel 1: Het probleem met "schrijf maar even een query"

Stel dat een AI elke keer zelf een SQL-query schrijft voor de maandomzet. Dan gebeurt dit:

- Op dinsdag schrijft hij `status = 'actief'`, maar vergeet hij proefabonnementen uit te sluiten.
- Op woensdag deelt hij jaarabonnementen door 12, maar rondt hij halverwege af.
- Op donderdag leest hij de uitkomst verkeerd en noemt hij in zijn antwoord een ander getal.

Elke keer ziet het antwoord er overtuigend uit. En elke keer kan het net anders zijn.

De oplossing is simpel: **leg de berekening één keer vast, keur hem goed, en laat de AI er daarna alleen nog naar wijzen.**

> **De gouden regel:** de AI mag alleen waarden invullen voor de invoervelden die van tevoren zijn afgesproken. Hij mag de berekening niet aanpassen, geen filters toevoegen en geen andere query verzinnen. Een controleprogramma—zonder AI—kijkt of de juiste berekening is uitgevoerd en of het getoonde cijfer overeenkomt met de uitkomst.

Let op: OKF voert zelf geen code uit. OKF legt alleen de afspraak vast tussen de berekening, het programma dat hem uitvoert en het programma dat hem controleert.

---

## Deel 2: Eén berekening, één eigen bestand

Je stopt niet vijf SQL-query's in één metriekbestand. In plaats daarvan krijg je:

- Een **metriekbestand** dat uitlegt wat de omzet is en waarom die belangrijk is.
- Een **apart berekeningsbestand** met daarin het goedgekeurde recept.

Dat heeft drie voordelen:

1. **Duidelijkheid.** Eén berekening hoort bij één uitvoeromgeving (bijvoorbeeld SQLite of BigQuery) en één lijst met invoervelden. Geen verwarring.
2. **Hergebruik.** Meerdere rapporten en metrieken kunnen naar dezelfde berekening verwijzen. Je hoeft de SQL dus maar op één plek te onderhouden.
3. **Eigen levensloop.** De omzetberekening kan door een mens zijn nagekeken, terwijl een andere berekening misschien verouderd is. Elk concept heeft zijn eigen status.

### Waar staat dat bestand?

Een Attested Computation is een gewoon `.md`-bestand in je bundel, meestal in een map `computations/` of `berekeningen/`:

```text
kennisbank/
├── index.md
├── computations/                      ← kennis: de goedgekeurde berekening
│   ├── index.md
│   └── monthly-recurring-revenue.md
├── metrics/                           ← kennis: de businessdefinitie
│   └── mrr.md                         ← linkt naar de berekening
└── references/                        ← hulpmiddelen: scripts
    ├── executors/run_sqlite.py        ← voert de berekening uit
    └── attesters/sqlite_sql_attester.py ← controleert de uitvoering
```

De **computation** is de kennis: een tekstbestand met een etiket dat het goedgekeurde recept beschrijft. De **executor** en **attester** zijn **gereedschap**: scripts die de berekening uitvoeren en controleren. Daarom staan ze apart onder `references/`. Eén executor of attester kan door meerdere berekeningen gebruikt worden. De berekening zelf is en blijft een kennisbestand met een etiket.

---

## Deel 3: Hoe ziet zo'n berekening eruit?

Een vereenvoudigd voorbeeld:

```markdown
---
type: Attested Computation
title: Genormaliseerde MRR voor een factuurmaand
runtime: sqlite
parameters:
  - { name: factuurmaand, type: string, required: true }
executor:
  resource: /references/executors/run_sqlite.py
attester:
  resource: /references/attesters/sqlite_sql_attester.py
---

# Computation

SELECT ROUND(SUM(
  CASE factuurperiode
    WHEN 'jaar' THEN bedrag_centen / 12.0 / 100.0
    WHEN 'maand' THEN bedrag_centen / 100.0
  END
), 2) AS mrr
FROM abonnementen
WHERE status = 'actief'
  AND is_proef = 0
  AND actieve_maand = :factuurmaand
```

De belangrijkste onderdelen:

- **`runtime`** — waar de berekening draait, bijvoorbeeld `sqlite`, `bigquery` of `python`.
- **`parameters`** — welke invoer de AI mag invullen. Hier: alleen de maand.
- **`executor`** — het programma dat de berekening **uitvoert** en een ontvangstbewijs oplevert. Het leest de code uit het `# Computation`-blok (of het bestand achter `computation:`), vult de parameters in en laat de code draaien in de gekozen `runtime`.
- **`attester`** — de **controleur**: het programma dat achteraf kijkt of de juiste code is uitgevoerd en of het getoonde cijfer klopt.

De berekening zelf staat onder de kop **`# Computation`**. Bij lange query's mag je ook verwijzen naar een los bestand, bijvoorbeeld `computation: /references/sql/mrr.sql`.

### Wie doet wat?

| Rol | Wat doet het? | Vergelijking |
| :--- | :--- | :--- |
| **Executor** | Voert de berekening uit. | De kok. |
| **Attester** | Controleert of het recept en het resultaat kloppen. | De inspecteur. |
| **AI** | Vult alleen de invoer in. | De ober die de bestelling doorgeeft. |
| **Metriek** | Beschrijft het cijfer en linkt naar de berekening. | De menukaart. |

De **attester is dus de controleur**, niet de uitvoerder. Hij rekent niets zelf uit; hij controleert het bewijs dat de executor heeft gemaakt.

Let op: `attester` is een **vaste sleutel** in de frontmatter van een Attested Computation, geen gereserveerde bestandsnaam. Het script waarnaar hij verwijst mag je zelf een naam geven, bijvoorbeeld `check_mrr.py`.

---

## Deel 4: Zo werkt het in de praktijk

Als een gebruiker vraagt naar de omzet van november, gebeurt dit:

1. **Zoeken.** De AI zoekt het juiste berekeningsbestand.
2. **Laden.** Hij leest het goedgekeurde recept.
3. **Invullen.** Hij vult alleen de afgesproken invoer in: `{ "factuurmaand": "2026-11" }`.
4. **Uitvoeren.** Het uitvoerprogramma leest de goedgekeurde code uit `# Computation` (of het bestand achter `computation:`), vult de invoer in en laat de code draaien in de gekozen runtime. Daarna maakt het een ontvangstbewijs met de gebruikte code en de uitkomst.
5. **Controleren.** Het controleprogramma vergelijkt de uitgevoerde code met het goedgekeurde recept en vergelijkt de uitkomst met het getal dat de AI wil tonen.
6. **Tonen of blokkeren.** Is de controle goed? Dan mag het cijfer worden getoond, met de vermelding dat het gecontroleerd is. Is de controle niet goed? Dan mag het cijfer **nergens** verschijnen—ook niet in een excuses-zin.

En als er iets ontbreekt? Dan geldt:

- Geen `runtime` of geen `attester`? Dan mag het resultaat nooit "gecontroleerd" heten.
- Geen toegang tot de database? Dan verzint de AI **geen** vervangende query. Hij zegt eerlijk dat de berekening niet is uitgevoerd.
- Is de kennis verouderd? Dan toont hij het cijfer alleen met een duidelijke waarschuwing.

---

## Deel 5: Goedgekeurd recept versus goed uitgevoerde maaltijd

Mensen verwarren twee soorten controle vaak met elkaar. Het verschil is als volgt:

| Vraag | `verified` (goedkeuring) | Controle na uitvoering (attestatie) |
| :--- | :--- | :--- |
| **Wat wordt gecontroleerd?** | Klopt het opgeschreven recept met het bedrijfsbeleid? | Is déze berekening, door déze vraag, echt met dat recept uitgevoerd? |
| **Wanneer?** | Af en toe, bijvoorbeeld bij een review. | Elke keer dat iemand een cijfer opvraagt. |
| **Waar bewaard?** | In het bestand zelf. | Alleen in het tijdelijke ontvangstbewijs. |

Een recept kan dus goedgekeurd zijn en toch elke keer opnieuw gecontroleerd moeten worden. Anders zou een sluwe vraag de AI alsnog kunnen verleiden om stiekem een filter te veranderen.

---

## Zelf proberen

De showcase bevat een werkende executor en attester. Bekijk de [voorbeeldberekening](../showcase/computations/monthly-recurring-revenue.md) en draai die eventueel lokaal met `references/executors/run_sqlite.py`.

Daarna gaan we in [Les 6](06-ai-agents-producing-and-consuming-okf.md) kijken hoe je een AI-agent zulke kennis netjes laat gebruiken—en laten aanvullen.


## Wat je nu kunt

- Je weet dat de AI alleen parameters mag invullen, niet de berekening.
- Je kunt uitleggen wat de executor en de attester doen.
- Je herkent de drie faalscenario’s: aangepaste SQL, verkeerde uitkomst en verzonnen getal.

[^okf-spec-v03]: Open Knowledge Format (OKF) v0.3 Specificatie
