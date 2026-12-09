---
type: Course Module
title: "Les 2: Bundels, concepten en het etiket bovenaan"
description: Hoe je een OKF-map overzichtelijk indeelt, welke bestanden meetellen, wat er bovenaan elk kennisbestand staat en hoe index.md en log.md je helpen de weg te vinden.
tags: [bundelstructuur, frontmatter, index-md, log-md, nederlands]
generated: { by: "opencode/deepseek-flash", at: "2026-12-07T21:05:00Z" }
sources:
  - id: okf-spec-v03
    resource: https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md
    title: Open Knowledge Format (OKF) v0.3 Specificatie
    author: "team:okf-authors"
x-okfcourse-module: "02"
x-okfcourse-duration: "45m"
---

# Les 2: Bundels, concepten en het etiket bovenaan

## Leerdoelen

- Je kunt een kennisbank met mappen, `index.md` en `log.md` opzetten.
- Je herkent welke bestanden concepten zijn en welke niet.
- Je kunt een geldig YAML-etiket schrijven en klassieke fouten vermijden.

## Waar deze les over gaat

In Les 1 zag je hoe een OKF-bestand eruitziet: een gewoon tekstbestand met bovenaan een etiket. Nu kijken we naar de map eromheen.

Na deze les weet je:

1. Welke bestanden in een OKF-map **kennis** zijn en welke niet.
2. Wat er bovenaan een kennisbestand staat, en waarom dat zo belangrijk is.
3. Hoe je met een `index.md` en een `log.md` overzicht houdt, ook als je honderd bestanden hebt.

---

## De mapstructuur

Een bundel is een gewone map met submappen. De hoofdmap is de bundel; de kennisbestanden daarin zijn concepten. De naam `kennisbank/` is maar een voorbeeld—je mag zelf een naam kiezen. Zo kan hij eruitzien:

```text
kennisbank/
├── index.md                          # inhoudsopgave van de hele bundel
├── log.md                            # wijzigingsdagboek
├── tabellen/
│   ├── index.md                      # inhoudsopgave van deze submap
│   └── klantabonnementen.md          # één concept (tabel)
├── metrieken/
│   ├── index.md
│   └── maandelijkse-omzet.md         # één concept (metriek)
└── stappenplannen/
    ├── index.md
    └── nieuwe-klant-aanmelden.md     # één concept (stappenplan)
```

- **De hoofdmap** is de bundel (in dit voorbeeld `kennisbank/`). Alles daarbinnen hoort bij je kennisbank.
- **De submappen** groeperen kennis per onderwerp, bijvoorbeeld `tabellen/`, `metrieken/` en `stappenplannen/`.
- **De kennisbestanden** zijn de `.md`-bestanden met een etiket, zoals `klantabonnementen.md`. Elk kennisbestand is één concept over één onderwerp.
- **Een `index.md`** is de inhoudsopgave van een map. In de hoofdmap is hij sterk aanbevolen; in een submap is hij optioneel. Hij heeft zelf géén etiket.
- **Een `log.md`** is het wijzigingsdagboek van een map: wat er is veranderd en wanneer. Ook dat is niet verplicht.
- **Je kiest zelf de mapnamen.** Er is geen verplichte indeling, maar houd het rustig: drie tot vijf herkenbare hoofdmappen is meestal genoeg.

De structuur is **hiërarchisch**: een submap mag weer eigen submappen hebben. Op elk niveau gelden dezelfde regels—een `index.md` als inhoudsopgave en de kennisbestanden als concepten. Houd het wel behapbaar: twee of drie niveaus is meestal genoeg.

Zo kun je ook dieper gaan:

```text
kennisbank/
├── index.md
├── klanten/
│   ├── index.md
│   ├── particulier/
│   │   ├── index.md
│   │   └── abonnementen.md
│   └── zakelijk/
│       ├── index.md
│       └── contracten.md
└── log.md
```

De regel blijft op elk niveau hetzelfde: een `index.md` als inhoudsopgave, en de `.md`-bestanden met een etiket als concepten.

### Wat staat in welke submap?

De namen hierboven zijn voorbeelden. Je kiest zelf de mappen die bij je onderwerp passen. In deze cursus gebruiken we:

| Submap | Voorbeeld-`type` | Wat staat erin? | Voorbeeld |
| :--- | :--- | :--- | :--- |
| `tabellen/` | `Tabel` | Definities van tabellen en datasets: welke kolommen, welk type, waar de data vandaan komt. | `klantabonnementen.md` |
| `metrieken/` | `Metriek` | Definities en berekeningen van KPI's (kritieke prestatie-indicatoren): wat betekent de maat, hoe reken je hem uit? | `maandelijkse-omzet.md` |
| `stappenplannen/` | `Stappenplan` | Vaste procedures of processen: stap voor stap wat je doet bij een terugkerende taak. | `nieuwe-klant-aanmelden.md` |

Een **proces** is het geheel van stappen; een **stappenplan** is de beschreven route erdoorheen. In OKF is de `type` vrij: je kunt `Stappenplan`, `Proces` of `Playbook` gebruiken. Kies één term en houd die consistent.

> **Wat is een KPI?** KPI staat voor *Key Performance Indicator*: een meetbaar cijfer dat laat zien hoe goed je op een doel presteert. Voorbeelden: maandelijkse omzet, uitvalpercentage (churn), klanttevredenheid. Niet elk cijfer is een KPI—alleen de cijfers die je bewust volgt omdat ze belangrijk zijn voor je doel.

> **Zijn `Tabel`, `Metriek` en `Stappenplan` gereserveerde woorden?** Nee. OKF heeft **geen vaste lijst met types**. Je mag `Tabel`, `Table`, `Dataset`, `Metriek`, `Metric`, `KPI`, `Stappenplan`, `Proces`, `Playbook` of iets anders gebruiken. Alleen de bestandsnamen `index.md` en `log.md` zijn gereserveerd—niet de waarde van `type`. Kies wel één set termen en gebruik die overal, anders kan een tool niet betrouwbaar filteren. Zie ook de [begrippenlijst](../references/glossary.md) voor de vaste betekenis van deze termen.
> In de showcase gebruiken we de Engelse namen (`Table`, `Metric`, `Playbook`); in deze Nederlandse lessen de Nederlandse (`Tabel`, `Metriek`, `Stappenplan`).
>
> **Eén uitzondering:** `Attested Computation` is geen vrije naam. Dat type heeft een vaste betekenis in OKF: er horen een `runtime`, `executor` en `attester` bij (zie Les 5).

Andere indelingen mogen ook—denk aan `personen/`, `dossiers/`, `bronnen/` of `beleid/`. Het belangrijkste is dat de namen voorspelbaar zijn en dat je één soort kennis per map houdt.

> **Een bundel in een bundel?** Fysiek kan het, maar OKF ziet het als **één boom**. De `index.md` van de binnenste bundel is dan een submap-index en mag geen etiket hebben (`E004`). Paden die met `/` beginnen, verwijzen naar de **buitenste** bundel. Wil je de binnenste map toch opnemen? Haal dan **alleen het etiket van de binnenste `index.md`** weg—de concepten eronder houden hun etiket. Wil je de binnenste bundel zelfstandig houden, zet hem dan **naast** de andere bundel in plaats van erin.

Een bundel mag de hoofdmap van een eigen project zijn, maar ook in een zipbestand zitten of ergens diep in een groter project staan.

De bundel bevat alleen de kenniskaarten. Je brondata—mails, dossiers, PDF's—blijft daarbuiten staan, precies zoals je in de introductie hebt gezien.

---

## De basis: vier woorden die je steeds terugziet

Nu je de map hebt gezien, zijn vier begrippen handig—van klein naar groot:

- **Markdown (`.md`)** — Gewone platte tekst met eenvoudige opmaak. Een hekje `#` maakt een kop, een streepje `-` maakt een lijstje, en `[tekst](link)` maakt een link. Je hebt geen Word of PDF nodig; elke editor en elke AI kan het lezen. **Waarom Markdown?** Omdat het overal werkt, geen duur programma of licentie nodig heeft, en je precies kunt zien welke regel veranderde.
- **Concept** — Eén kennisbestand over één onderwerp, met bovenaan een etiket. Bijvoorbeeld een tabel, een metriek, een persoon of een stappenplan. Meerdere concepten samen vormen de bundel.
- **Bundel** — Alle concepten samen in één map, met submappen, `index.md` en `log.md`. Je kunt die map kopiëren, als zip versturen of op een gedeelde schijf zetten. De naam komt van het Engelse *bundle*: een pakket dat je als geheel kopieert of deelt.
- **Het etiket (YAML / frontmatter)** — Het etiket bovenaan een concept, tussen twee regels met drie streepjes (`---`). Het bestaat uit regels zoals `type: Tabel` en `title: Klantabonnementen`. De gewone tekst daaronder is de inhoud. De technische naam voor dit etiket is **frontmatter**; in deze cursus zeggen we vooral gewoon "etiket".

**Waarom een etiket?** Zonder etiket moet je de hele tekst lezen om te weten wát een bestand is, waar het vandaan komt en of het nog klopt. Met het etiket ziet een mens of programma dat in één oogopslag. Tools kunnen er bovendien snel op filteren—zonder de tekst te openen. Zo vind je in seconden alle tabellen, alle verouderde onderwerpen of alle kennis die door een mens is nagekeken.

Een klein voorbeeld maakt het concreet:

```markdown
---
type: Tabel
title: Klantabonnementen
description: Eén rij per abonnement van een klant.
---

# Schema
Hier komt de uitleg over de kolommen.
```

Het blok tussen de streepjes is het **etiket**. De tekst daaronder is de **inhoud**. Dit bestand is één **concept** in de **bundel** `kennisbank/`.

## Drie eenvoudige voorbeelden

**Voorbeeld 1 — een tabel:**

```markdown
---
type: Tabel
title: Klantabonnementen
description: Eén rij per abonnement van een klant.
---

# Schema

| Kolom | Betekenis |
| :--- | :--- |
| klant_id | Unieke klant |
| bedrag | Maandbedrag in euro |
```

**Voorbeeld 2 — een metriek:**

```markdown
---
type: Metriek
title: Maandelijkse omzet
description: De omzet van alle actieve abonnementen in één maand.
---

# Definitie

De maandelijkse omzet is het totaal van de maandbedragen
van alle actieve abonnementen.

# Berekening

Tel de maandbedragen op. Gratis proefmaanden tellen niet mee.
```

**Voorbeeld 3 — een stappenplan:**

```markdown
---
type: Stappenplan
title: Nieuwe klant aanmelden
description: De vaste stappen om een nieuwe klant in te voeren.
---

# Stappen

1. Controleer de gegevens van de klant.
2. Maak de klant aan in het systeem.
3. Stuur de welkomstmail.
```

In alle drie de bestanden geldt:

- **Tussen de streepjes** staat het etiket: `type`, `title` en `description`.
- **Daaronder** staat de inhoud: de tabel, de metriek of het stappenplan.
- Het bestand is gewoon **Markdown** (`.md`); het etiket is een **YAML-blok** binnen dat bestand.

## Wat is YAML?

YAML is een eenvoudige manier om gegevens op te schrijven. Je schrijft steeds `sleutel: waarde`:

```yaml
type: Tabel
title: Klantabonnementen
description: Eén rij per abonnement van een klant.
```

- Links van de dubbele punt staat de **sleutel** (`type`), rechts de **waarde** (`Tabel`).
- Met streepjes maak je een lijstje:

```yaml
tags:
  - facturatie
  - abonnementen
```

- Met inspringing (twee spaties) geef je aan wat bij elkaar hoort:

```yaml
sources:
  - id: handboek
    title: Handboek Administratie
```

YAML is maar een **opschrijfwijze**. Het weet zelf niet wat `type` of `title` betekent; OKF spreekt af welke sleutels meetellen. Je hoeft YAML niet te leren als programmeertaal—je hoeft alleen het patroon `sleutel: waarde` te herkennen.

> **Let op:** YAML is geen bestandsextensie. Het is de **schrijfwijze** van het etiket. Dat etiket zit ín het `.md`-bestand, tussen de streepjes. Je hebt dus geen los `.yaml`-bestand nodig.

Je kunt het op drie niveaus uit elkaar houden:

| Vraag | Antwoord |
| :--- | :--- |
| **Wat is het bestand?** | Een Markdown-bestand: bijvoorbeeld `klantabonnementen.md`. |
| **Wat is het blok bovenaan?** | Het etiket (technisch: frontmatter) met `type`, `title` en `description`. |
| **In welke taal is dat blok geschreven?** | YAML: de regels met `sleutel: waarde`. |
| **Moet de extensie dan `.yaml` zijn?** | Nee. De extensie geldt voor het hele bestand. Alleen een klein blokje bovenaan is YAML; de rest is Markdown. |

Vergelijk het met een brief in een envelop: de envelop is het bestand (`.md`), het adres op de envelop is het etiket (frontmatter), en de brief zelf is de inhoud (Markdown). Je noemt de envelop toch ook geen "adresbestand"?

## Welk bestand telt mee?

> **Wat is een OKF-lezer?** Een programma of AI-hulp dat een bundel leest—bijvoorbeeld een zoekassistent, een dashboard of een validatieprogramma. In de OKF-specificatie heet zo'n lezer een *consumer*. Hij schrijft niets; hij leest en gebruikt de kennis.

Het mooie is: je hoeft een bestaand project niet eerst helemaal leeg te ruimen. Tussen je kennisbestanden mogen gewoon een `README.md`, een `CONTRIBUTING.md` of een `AGENTS.md` staan. Die hebben geen etiket bovenaan, en dus slaat OKF ze netjes over. Ze storen niet.

Je kunt het vergelijken met een verhuisdoos waarop je hebt geschreven wat erin zit. Niet alles in de doos is hetzelfde: sommige dingen zijn spullen, sommige zijn een inventarislijst, en sommige zijn alleen verpakkingsmateriaal.

Zo kijkt OKF naar een map:

| Soort bestand | Telt het mee als kennis? | Voorbeeld |
| :--- | :--- | :--- |
| **Concept** | Ja | Een bestand met bovenaan een `type`, zoals een tabel, metriek of stappenplan. |
| **Vast bestand** | Nee, het heeft een eigen rol | `index.md` (inhoudsopgave) en `log.md` (wijzigingsdagboek). |
| **Gewoon Markdown** | Nee, wordt overgeslagen | `README.md` zonder etiket. |
| **Hulpbestand** | Nee, maar je kunt er wel naar linken | Een script, een SQL-bestand of een plaatje. |
| **Verborgen map** | Nee | Een systeemmap of een tijdelijke werkmap. |

Eén regel is dus allesbepalend: **staat er bovenaan een geldig etiket met een `type`?** Zo ja, dan is het een concept. Zo nee, dan is het iets anders—en dat is prima.

> **Voor de techneut:** een validator meldt een etiketloos Markdown-bestand als waarschuwing `W120`. Dat is geen fout; het is een geheugensteuntje.

---

## Het etiket: de schrijfregels

Herinner je je de pot jam uit Les 1? Bovenaan elk kennisbestand staat zo'n etiket. In OKF noemen we dat het **etiket** (technisch: frontmatter): een klein blokje tussen twee lijntjes met drie streepjes.

```markdown
---
type: Tabel
title: Klantabonnementen
description: Eén rij per abonnement van een klant, met abonnementstype en maandbedrag.
tags: [facturatie, abonnementen]
---

# Schema
Hier komt de uitleg over de kolommen.
```

Tussen de streepjes staan dus een paar vaste afspraken. De belangrijkste zijn:

- **`type`** — Wat voor soort kennis is dit? Een `Tabel`, een `Metriek`, een `Stappenplan`? Dit is het enige verplichte veld.
- **`title`** — De titel die mensen te zien krijgen.
- **`description`** — Eén korte zin die samenvat waar het over gaat. Hier leunt elke inhoudsopgave en elk zoeksysteem op.
- **`tags`** — Een paar trefwoorden, zodat je kennis ook over mappen heen kunt groeperen.

### Een paar eenvoudige schrijfregels

Je hoeft geen YAML-expert te zijn. Onthoud deze vier dingen:

1. **Begin op regel 1 met `---`** en sluit het blok met nog een regel `---`.
2. **Gebruik `sleutel: waarde`**, niet allerlei exotische tekens.
3. **Zet twijfelachtige waarden tussen aanhalingstekens.** Bijvoorbeeld `okf_version: "0.3"` of een titel met een dubbele punt: `title: "Storing: webhooks lopen achter"`.
4. **Zet `tags` tussen vierkante haken:** `tags: [facturatie, mrr]`. Niet als losse tekst met komma's.

Meer heb je voor normaal gebruik niet nodig. De volledige regels staan in het [spiekbriefje](../references/frontmatter-cheatsheet.md).

> **Voor de techneut:** dubbele sleutels en een verkeerd getypeerde `tags` geven respectievelijk `E007` en `W110` in `validate.py`.

### Extra velden voor je eigen organisatie

Soms wil je iets kwijt dat alleen voor jullie geldt, zoals een kostenplaats of een interne servicenaam. Dat mag. Zet er wel altijd `x-` voor, bijvoorbeeld:

```yaml
x-novapay-afdeling: finance
x-okfcourse-duur: "45m"
```

Die `x-` zorgt ervoor dat je nooit botst met een toekomstige officiële afspraak.

---

## De tekst onder het etiket

Onder de streepjes schrijf je gewone Markdown: koppen, lijstjes, tabellen, links en codeblokken. Niets bijzonders dus.

Drie koppen hebben binnen OKF wel een vaste betekenis. Je bent ze niet verplicht, maar ze helpen een lezer wel:

- **`# Schema`** — welke kolommen of velden heeft deze tabel of dataset?
- **`# Examples`** — een paar concrete voorbeelden.
- **`# Computation`** — de code van een goedgekeurde berekening (daar gaat Les 5 over).

Vermijd verder zelfgemaakte HTML-blokjes of speciale invoegtoepassingen van één programma. Gewone Markdown werkt overal; bijzondere trucjes werken vaak maar op één plek.

---

## De twee vaste bestanden: index.md en log.md

In elke map mogen twee speciale bestanden staan. Ze zijn geen kennis, maar ze helpen je wel enorm bij het overzicht. De `index.md` in de hoofdmap is sterk aanbevolen—de validator waarschuwt `W125` als hij ontbreekt. In submappen is een `index.md` optioneel.

### `index.md`: de inhoudsopgave

Stel je voor dat je een AI alle vijfhonderd bestanden van je kennisbank in één keer geeft. Dat is veel te veel. Daarom werkt OKF met een inhoudsopgave:

1. De AI leest eerst de `index.md` van de hoofdmap.
2. Daarin ziet hij welke submappen er zijn.
3. Hij opent alleen de submap die bij de vraag past.
4. En daar leest hij uiteindelijk de twee of drie kennisbestanden die echt nodig zijn.

Zo blijft het overzichtelijk, ook als je kennisbank groeit.

De `index.md` in de **hoofdmap** mag bovenaan wat informatie over de hele bundel hebben:

```markdown
---
okf_version: "0.3"
title: NovaPay Analytics Kennisbundel
description: Tabellen, omzetmetrieken en goedgekeurde berekeningen voor NovaPay.
license: CC-BY-4.0
---

# Tabellen

* [Klantabonnementen](tables/subscriptions.md) - Eén rij per abonnement van een klant.
```

De `index.md` in een **submap** heeft géén etiket bovenaan. Anders denkt OKF dat het een kennisbestand is, en dat is het niet. Vergelijk de [index.md](../index.md) in de hoofdmap maar eens met [modules/index.md](index.md).

### `log.md`: het wijzigingsdagboek

Een `log.md` vertelt in gewone taal wat er is veranderd: welke kennis nieuw is, wat verouderd is, en wanneer.

```markdown
# Wijzigingsdagboek

## 2026-12-07
* **Verouderd**: Oude bruto-MRR vervangen door Genormaliseerde MRR.
* **Nieuw**: Documentatie over betalingswebhooks toegevoegd.

## 2026-11-20
* **Start**: De kennisbundel is opgezet.
```

Drie simpele afspraken:

1. Geen etiket bovenaan.
2. Datums schrijf je als `2026-12-07`.
3. De nieuwste datum staat bovenaan.

> **Voor de techneut:** een etiket in `log.md` geeft `E006`, een verkeerde datum `E005`, en datums door elkaar `W118`.

---

## Veelgemaakte YAML-fouten (voor als je dieper wilt)

Deze fouten kom je vooral tegen als je YAML met de hand schrijft:

1. **Een versienummer als getal.** `okf_version: 0.3` wordt als getal gelezen. Schrijf `okf_version: "0.3"`.
2. **Tags als één tekst.** `tags: facturatie, abonnementen` is één tag met een komma. Schrijf `tags: [facturatie, abonnementen]`.
3. **Dezelfde sleutel twee keer.** YAML pakt dan stil de laatste waarde. Gebruik elke sleutel maar één keer.

---

## Kleine oefening

1. Open het [spiekbriefje](../references/frontmatter-cheatsheet.md) en kijk welke velden je allemaal kunt gebruiken.
2. Voer `python3 references/scripts/scan.py . --type "Course Module"` uit. Zie je dat de titel en beschrijving uit het etiket komen, zonder dat de hele tekst gelezen hoeft te worden?
3. Klaar met oefenen? Ga verder naar [Les 3: je kennis met elkaar verbinden](03-graphs-links-and-path-resolution.md).


## Wat je nu kunt

- Je kunt de anatomie van een bundel uitleggen.
- Je weet dat alleen een `.md`-bestand met een niet-lege `type` een concept is.
- Je kunt `index.md`, `log.md` en veelgemaakte YAML-fouten herkennen.

[^okf-spec-v03]: Open Knowledge Format (OKF) v0.3 Specificatie
