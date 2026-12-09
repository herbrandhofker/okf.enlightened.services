---
type: Course Module
title: "Les 4: Waar komt de kennis vandaan — en is het nog te vertrouwen?"
description: Hoe je bronnen vastlegt, wie iets heeft geschreven en nagekeken, wanneer kennis verouderd is en hoe je oude kennis netjes vervangt zonder linkjes te breken.
tags: [bronnen, betrouwbaarheid, levenscyclus, verouderd, nederlands]
generated: { by: "opencode/deepseek-flash", at: "2026-12-07T21:15:00Z" }
sources:
  - id: okf-spec-v03
    resource: https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md
    title: Open Knowledge Format (OKF) v0.3 Specificatie
    author: "team:okf-authors"
x-okfcourse-module: "04"
x-okfcourse-duration: "45m"
---

# Les 4: Waar komt de kennis vandaan — en is het nog te vertrouwen?

## Leerdoelen

- Je kunt bronnen, verificaties en trustniveaus vastleggen.
- Je begrijpt hoe een latere AI-wijziging een menselijke controle ongeldig maakt.
- Je kunt verouderde kennis markeren en vervangen.

Kort gezegd gaat deze les over **betrouwbaarheid**: waar komt de informatie vandaan, wie heeft haar geschreven en gecontroleerd, hoeveel vertrouwen kun je erin hebben, en is ze nog actueel?

## Waar deze les over gaat

Een kennisbank wordt pas waardevol als je kunt zien:

- **Waar** een uitspraak vandaan komt.
- **Wie** de tekst heeft geschreven.
- **Of** iemand de tekst heeft nagekeken.
- **Of** de tekst misschien verouderd is.

Dat klinkt als veel werk, maar OKF maakt het juist makkelijk: je legt het één keer vast bovenaan het bestand, en elk programma kan het daarna controleren.

Een **uitspraak** is een zin die iets beweert, bijvoorbeeld: *"De omzet was € 14.850."* Niet elke uitspraak is automatisch een feit; daarom leg je vast waar hij vandaan komt.

---

## Deel 1: Bronnen vastleggen

Vraag je af: als een AI morgen een tabel samenvat, waar heeft hij die wijsheid dan vandaan? Zonder bronnen is dat niet na te gaan.

Een **bron** is de plek waar de informatie oorspronkelijk vandaan komt: een beleidsdocument, een dashboard, een database of een mail. Het is niet het OKF-bestand zelf—dat verwijst alleen naar de bron.

Daarom zet je bovenaan het bestand een lijstje met **bronnen**:

```yaml
sources:
  - id: omzetbeleid
    resource: https://wiki.novapay.example/finance/omzetregels
    title: NovaPay Omzetbeleid v4
    author: "team:finance"
  - id: mrr-dashboard
    resource: https://bi.novapay.example/dashboards/mrr
    title: Directie-dashboard MRR
    author: "team:revops"
    usage_count: 4200
```

Elke bron heeft een korte **`id`** (een naam die je zelf kiest), een **`resource`** (waar de bron staat) en een **`title`** (hoe de bron heet). Soms vul je aan met **`author`**, hoe vaak de bron gebruikt is (**`usage_count`**) of wanneer hij voor het laatst is aangepast (**`last_modified`**).

Waarom die extra gegevens? Omdat je zo kunt zien of een bron nog leeft. Een dashboard dat duizenden keren per maand wordt bekeken, is waarschijnlijk actueler dan een spreadsheet die niemand meer opent.

> **Belangrijk:** OKF slaat nooit een cijfer als "betrouwbaarheid: 87%" op. Zo'n cijfer zegt niets en veroudert meteen. In plaats daarvan bewaart OKF **feiten**: wie de bron maakte, hoe vaak hij gebruikt wordt en wanneer hij veranderde.

### Welke zin komt uit welke bron?

Je kunt zelfs per zin aangeven waar de informatie vandaan komt:

```markdown
De genormaliseerde MRR laat eenmalige opstartkosten en btw weg,[^omzetbeleid] en komt overeen met het cijfer op het directiedashboard.[^mrr-dashboard]


## Wat je nu kunt

- Je kunt uitleggen waarom herkomst en verificatie betrouwbaarheid bepalen.
- Je weet hoe `generated`, `verified` en datums samenwerken.
- Je kunt `status`, `superseded_by` en `stale_after` toepassen.

[^omzetbeleid]: NovaPay Omzetbeleid v4
[^mrr-dashboard]: Directie-dashboard MRR
```

Gebruik daarvoor de **`id`** van de bron, niet een nummer zoals `[^1]`. Waarom? Omdat een AI teksten regelmatig herschrijft en bronnen verplaatst. Een nummer wijst dan ineens naar de verkeerde bron; een vaste naam blijft kloppen.

---

## Deel 2: Wie schreef het, en wie keek het na?

Dit is het hart van het vertrouwen in OKF. Een bestand houdt twee dingen apart:

- **`generated`** — wie de huidige tekst heeft gemaakt, en wanneer.
- **`verified`** — wie daarna heeft gecontroleerd dat de tekst klopt.

```yaml
generated: { by: "ai-hulp/versie-4", at: "2026-11-20T14:00:00Z" }
verified:
  - { by: "process:nightly-check", at: "2026-11-21T02:00:00Z" }
  - { by: "human:alice", at: "2026-11-22T09:30:00Z" }
```

Achter `by` staat altijd **wie** het deed, in een vaste vorm:

| Vorm | Betekenis | Voorbeeld |
| :--- | :--- | :--- |
| `human:naam` | Een echt persoon | `human:alice` |
| `team:naam` | Een team | `team:finance` |
| `process:naam` | Een automatische controle | `process:nachtcontrole` |
| `tool/versie` | Een AI-hulp of script | `ai-hulp/versie-4` |

Alleen `human:` telt als een **menselijke** controle. Een teamnaam of een automatisch script is nuttig, maar het is geen persoon die de tekst heeft gelezen.

`human:`, `team:` en `process:` zijn **vaste actorvormen**. De naam vóór de slash—zoals `ai-hulp` in `ai-hulp/versie-4`—is vrij: dat is gewoon de naam van je tool of model.

### De slimme veiligheidsrem

Stel: Alice keurt de tekst goed op 22 november. Op 1 december vult een AI-hulp een nieuwe alinea in. Dan springt de datum bij `generated` naar 1 december.

Elk programma ziet nu meteen: **de tekst is nieuwer dan Alice' controle.** Haar vinkje geldt dus niet meer voor de nieuwe tekst. Dat is precies de bedoeling.

Zo kent OKF drie niveaus van vertrouwen:

1. **`unverified`** — niemand heeft de huidige tekst gecontroleerd.
2. **`machine-confirmed`** — een team, script of AI heeft gekeken, maar geen mens.
3. **`human-reviewed`** — een echt persoon heeft de huidige tekst nagekeken.

En de belangrijkste regel: **een AI mag nooit zelf een goedkeuring verzinnen.** Geen `verified`-regel namens een mens, ook niet omdat de naam toevallig in de computer staat.

---

## Deel 3: Oude kennis netjes vervangen

Kennis verandert. Een oude rekenregel wordt vervangen, een metriek krijgt een nieuwe naam, een stappenplan raakt in onbruik.

Je kunt zo'n bestand dan weggooien, maar dan lopen oude links dood. Beter is om het te laten staan en te markeren:

```yaml
status: deprecated
superseded_by: /showcase/metrics/mrr.md
```

- **`status: stable`** — normaal te gebruiken. Dit is de standaard als je niets invult.
- **`status: draft`** — nog in wording.
- **`status: deprecated`** — verouderd, maar bewaard zodat oude links blijven werken.

Met **`superseded_by`** wijs je naar het nieuwe bestand. Een lezer die het oude bestand opzoekt, wordt als het ware doorgestuurd naar de opvolger.

Bekijk in de showcase maar eens [mrr-legacy.md](../showcase/metrics/mrr-legacy.md) en zie hoe hij verwijst naar [mrr.md](../showcase/metrics/mrr.md).

> **Tip bij het verplaatsen van een bestand:** verplaats de inhoud naar de nieuwe plek en laat op de oude plek een kort berichtje achter met `status: deprecated` en `superseded_by`. Zo blijft niemand met een dode link achter.

---

## Deel 4: Hoe lang blijft kennis vers?

Sommige kennis heeft een houdbaarheidsdatum. Een prijsafspraak van vorig jaar is misschien nog waar, maar verdient wel een nieuwe controle.

Daarvoor gebruik je **`stale_after`**:

```yaml
stale_after: "2027-03-31"
```

Is die datum voorbij, dan zegt OKF niet "deze kennis is fout". Hij zegt: **"deze kennis moet opnieuw bekeken worden."** De lezer krijgt een waarschuwing, maar mag de kennis nog steeds gebruiken.

Twee praktische afspraken:

- **Verzin geen datum.** Heeft je kennis geen vaste controledatum? Laat `stale_after` dan gewoon weg.
- **Een onleesbare datum is verdacht.** Kan een programma de datum niet lezen, dan behandelt het de kennis als verouderd. Liever veilig dan stilzwijgend "vers".

---

## Even oefenen

Voer eens uit:

```bash
python3 references/scripts/scan.py . --grep "MRR"
```

Je ziet dan zowel `mrr` (stabiel en door een mens nagekeken) als `mrr-legacy` (verouderd, met een verwijzing naar de nieuwe versie).

Daarna gaan we in [Les 5](05-attested-computations.md) een stap verder: belangrijke cijfers die een AI niet zelf mag bedenken.

[^okf-spec-v03]: Open Knowledge Format (OKF) v0.3 Specificatie
