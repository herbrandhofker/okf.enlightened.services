---
type: Course Module
title: "Les 3: Je kennis met elkaar verbinden"
description: Hoe gewone links in je tekst en verwijzingen bovenaan een bestand samen een kennisnetwerk maken, hoe je paden leest en waarom je nooit buiten je eigen map moet kijken.
tags: [kennisgraaf, links, paden, veiligheid, nederlands]
generated: { by: "opencode/deepseek-flash", at: "2026-12-07T21:10:00Z" }
sources:
  - id: okf-spec-v03
    resource: https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md
    title: Open Knowledge Format (OKF) v0.3 Specificatie
    author: "team:okf-authors"
x-okfcourse-module: "03"
x-okfcourse-duration: "40m"
---

# Les 3: Je kennis met elkaar verbinden

## Leerdoelen

- Je kunt kennis met gewone Markdown-links verbinden.
- Je begrijpt externe, absolute en relatieve paden.
- Je herkent de veiligheidsgrens van de bundelroot.

## Waar deze les over gaat

Losse kennisbestanden zijn als losse hoofdstukken uit een boek. Pas als ze naar elkaar verwijzen, ontstaat er een verhaal.

Na deze les weet je:

1. Hoe je met gewone links een kennisnetwerk maakt.
2. Hoe je verwijzingen leest die met `/` beginnen of juist relatief zijn.
3. Waarom een link naar een nog niet geschreven bestand geen ramp is.
4. Waarom je een AI nooit zomaar buiten je eigen map moet laten lezen.

---

## Deel 1: Een map is nog geen kennisnetwerk

Kennis past zelden netjes in één boomstructuur. Een tabel met abonnementen hoort in de map `tables/`, maar hij hoort inhoudelijk ook bij klanten, bij de omzetmetriek en bij het stappenplan voor betalingsproblemen.

OKF laat die twee dingen naast elkaar bestaan:[^okf-spec-v03]

- **De mappenboom** zegt waar een bestand staat.
- **De links** zeggen hoe kennis met elkaar samenhangt.

Een tabel kan dus in `tables/` staan en tegelijk linken naar een metriek in `metrics/` en naar een stappenplan in `playbooks/`. Samen vormen al die links een **kennisgraaf**: een kaart van onderwerpen die naar elkaar wijzen.

Metaforisch kun je dit het **gedeelde geheugen van het bedrijf** noemen—het "brein" waarin de kennis ligt opgeslagen. Belangrijk onderscheid: het denkwerk doen mensen en AI; OKF bewaart en verbindt de kennis.

Een **OKF-link** is niets bijzonders: het is een **gewone Markdown-link** naar een ander bestand in de bundel, zoals `[Klantabonnementen](../tables/subscriptions.md)`. De linktekst is voor mensen; het pad tussen de haakjes wijst naar het bestand. De zin eromheen vertelt waarom de twee onderwerpen bij elkaar horen.

Er zijn twee manieren om zo'n verbinding te maken:

1. **Een gewone link in de tekst**, bijvoorbeeld: *"De omzet halen we uit [de abonnementstabel](../showcase/tables/subscriptions.md)."*
2. **Een verwijzing bovenaan het bestand**, bijvoorbeeld bij `superseded_by` (welk nieuwer bestand dit vervangt) of bij `sources` (waar de informatie vandaan komt).

Meer is het niet. Geen aparte linktaal, geen verplichte labels zoals "hangt af van" of "is onderdeel van". De zin om de link heen vertelt wat de bedoeling is.

### Waarom geen `[[wikilinks]]`?

Programma's zoals Obsidian gebruiken `[[subscriptions]]`. Dat is kort, maar het werkt alleen goed binnen dat ene programma.

OKF gebruikt daarom gewone Markdown-links: `[Klantabonnementen](../tables/subscriptions.md)`. Die werken op GitHub, in GitLab, in elke tekstverwerker en in elke AI-omgeving. En ze blijven ondubbelzinnig als twee afdelingen allebei een bestand `users.md` hebben.

---

## Deel 2: Hoe lees je een verwijzing?

Je komt drie soorten verwijzingen tegen. Je hoeft alleen naar het begin te kijken:

| Begin van de verwijzing | Wat het betekent | Voorbeeld |
| :--- | :--- | :--- |
| `https:`, `s3:`, `bigquery:` | **Extern.** Ergens op internet of in een andere dienst. OKF leest dit nooit van je eigen schijf. | `https://wiki.novapay.example/omzetregels` |
| `/` | **Vanaf de hoofdmap van de bundel.** Dus niet vanaf de hoofdmap van je computer. | `/showcase/computations/monthly-recurring-revenue.md` |
| Iets anders | **Relatief.** Vanaf de map waarin het bestand staat dat de link bevat. | `../tables/subscriptions.md` |

Een handige gewoonte:

- **In de lopende tekst gebruik je relatieve links.** Die werken ook als iemand je bundel op GitHub bekijkt of hem in een groter project plaatst.
- **Bovenaan het bestand gebruik je liever een `/`-pad.** Dan is meteen duidelijk dat je vanaf de hoofdmap van de bundel bedoelt, hoe diep het bestand ook staat.

> **Let op:** in oudere OKF-versies (v0.2) werd een pad zonder `/` nog vanaf de bundelmap gelezen. In v0.3 is dat veranderd: zonder `/` telt de map van het bestand zelf. Bij het overzetten van oude bundels is dat een veelgemaakte fout.

---

## Deel 3: Spaties, hoofdletters en kapotte links

Een paar kleine gewoonten voorkomen veel ellende:

- **Gebruik geen spaties in bestandsnamen.** Noem een bestand `sales-metrics.md` in plaats van `sales metrics.md`. Kleine letters en streepjes werken overal het beste.
- **Let op hoofdletters.** `Tabellen/Orders.md` en `tabellen/orders.md` zijn twee verschillende bestanden. Maak nooit twee bestanden die alleen in hoofdletters verschillen.
- **Een link met een sprongetje is handig.** `[MRR-uitsluitingen](../metrics/mrr.md#exclusions)` brengt de lezer meteen naar het juiste kopje.

### Een link naar iets dat nog niet bestaat

Stel: je schrijft in een tabel dat de verzendgegevens in `shipments.md` staan, maar dat bestand is nog niet geschreven. Is je bundel nu kapot?

**Nee.** In een levende kennisbank is zo'n link juist nuttig: hij markeert een gat dat je later wilt vullen. Een lezer slaat hem over; een validator waarschuwt alleen zodat je een echte typefout niet vergeet.

---

## Deel 4: Nooit buiten je eigen map lezen

AI-agenten krijgen vaak kennisbundels van andere teams of organisaties. Die kun je niet blind vertrouwen.

Stel dat ergens in een bestand dit staat:

```yaml
computation: ../../../../etc/passwd
```

Dan wijst die verwijzing naar een belangrijk systeembestand buiten de bundel. Een goede OKF-lezer **weigert** dat. Hij behandelt zo'n pad als "extern" en leest het nooit van je computer.

Hetzelfde geldt voor snelkoppelingen (symbolische links) die naar buiten de bundel wijzen. Die worden niet gevolgd.

Dit is geen detail voor beveiligingsexperts. Zodra je een bundel van iemand anders inleest, is dit het verschil tussen "kennis lezen" en "per ongeluk je hele schijf openzetten".

---

## Deel 5: Waar bewaar je scripts en hulpbestanden?

Soms hoort er bij je kennis een script, een SQL-bestand of een kopie van een beleidsdocument. Daarvoor gebruikt OKF de afgesproken map **`references/`**.

Dat is geen magische map: een kennisbestand in `references/` met een `type` is gewoon een concept, zoals het [spiekbriefje](../references/frontmatter-cheatsheet.md). En een script zonder `.md`, zoals [sqlite_sql_attester.py](../references/attesters/sqlite_sql_attester.py), is een hulpbestand.

Door alles wat ondersteunend is in `references/` te zetten, blijven je domeinmappen `tables/`, `metrics/` en `playbooks/` lekker overzichtelijk.

---

## Even checken

1. Een bestand staat in `bundles/finance/metrics/gross-margin.md`. Naar welk bestand wijst `superseded_by: net-margin.md`, en naar welk bestand wijst `superseded_by: /metrics/net-margin.md`?
   *(Antwoord: allebei naar `bundles/finance/metrics/net-margin.md`. De eerste vanaf de map van het bestand zelf, de tweede vanaf de hoofdmap van de bundel.)*
2. Waarom gebruikt OKF gewone Markdown-links in plaats van `[[wikilinks]]`?
   *(Omdat gewone links overal werken en niet afhankelijk zijn van één programma of van unieke bestandsnamen.)*
3. Voer `python3 references/scripts/visualize_bundle.py . --out viz.html` uit en bekijk de kaart van deze cursus.


## Wat je nu kunt

- Je weet dat links en etiketverwijzingen samen een kennisnetwerk vormen.
- Je kunt de drie padregels toepassen.
- Je weet dat een lezer nooit buiten de bundelroot mag lezen.

[^okf-spec-v03]: Open Knowledge Format (OKF) v0.3 Specificatie
