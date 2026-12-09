---
type: Course Module
title: "Les 1: Introductie tot het Open Knowledge Format (OKF)"
description: Waarom en hoe we met OKF een open, betrouwbare kennisbank bouwen voor mensen en AI, inclusief heldere uitleg van cat, git clone en elk onderdeel van een OKF-bestand.
tags: [introductie, basis, nederlands, cat, git-clone, overzicht]
generated: { by: "antigravity/gemini-4", at: "2026-12-07T19:42:00Z" }
sources:
  - id: okf-spec-v03
    resource: https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md
    title: Open Knowledge Format (OKF) v0.3 Specificatie
    author: "team:okf-authors"
  - id: coding-kitty-okf-v02
    resource: https://www.youtube.com/watch?v=5IEXF_I-6jw
    title: "Google OKF v0.2: Explained"
    author: "team:coding-kitty"
x-okfcourse-module: "01"
x-okfcourse-duration: "45m"
---

# Les 1: Introductie — Waar gaan we mee aan de slag, en waarom?

## Leerdoelen

- Je kunt uitleggen wat OKF is en welk probleem het oplost.
- Je begrijpt wat `cat` en `git clone` met openbare kennis te maken hebben.
- Je herkent de onderdelen van een OKF-etiket.

## Start van de cursus!

In deze cursus leer je stap voor stap werken met het **Open Knowledge Format**, kortweg **OKF**.

Voordat we naar voorbeeldjes of bestanden kijken, eerst de belangrijkste vraag: **waar zijn we in deze cursus eigenlijk mee bezig, en waarom is dit nu zo belangrijk?**

### Waar gaan we mee aan de slag?
We gaan leren hoe je de kennis binnen een organisatie, team of project—denk aan werkafspraken, begrippen, overzichten van tabellen, en vaste rekenregels—op één heldere, open manier opschrijft. Niet in een ingewikkeld of duur systeem, maar zó dat **zowel gewone mensen als slimme AI-hulpen** (zoals ChatGPT, Claude of een eigen bedrijfs-assistent) die kennis moeiteloos kunnen lezen, vertrouwen én samen bijhouden.

### Waarom doen we dit?
Bijna iedereen gebruikt tegenwoordig wel een vorm van AI op het werk. Zo'n AI kan prachtig samenvatten, teksten schrijven en meedenken, maar heeft één groot blind punt: **een AI weet uit zichzelf helemaal niets van jóúw organisatie.**

Stel je een herkenbare situatie op maandagochtend voor. Iemand vraagt:

> *"Hoeveel betalende klanten hadden we vorige maand, en wat was onze omzet?"*

Op de bedrijfscomputer staan vier bestanden die allemaal op elkaar lijken:
- `klanten`
- `klanten_nieuw`
- `klanten_oud`
- `klanten_definitief`

Welke lijst is de juiste? En tellen mensen met een gratis proefmaand eigenlijk mee?
Een ervaren collega zoals Sanne van de administratie weet dat uit haar hoofd (*"`klanten_nieuw` was een testje uit 2024, en proefmaanden tellen nooit mee!"*). Maar als die uitleg niet goed is vastgelegd, gebeuren er twee dingen:
1. **Zit kennis verstopt in losse programma's, intranetten of oude mailtjes?** Dan vergeet iedereen het bij te werken, zit je kennis opgesloten in dat ene programma, en kan een AI-hulp er niet bij.
2. **Zet je alles in een map met losse tekstbestandjes zonder spelregels?** Dat is al veel opener, maar zodra zowel collega's als AI-hulpen teksten gaan aanvullen en herschrijven, zie je aan een kale tekst niet meer: *wie heeft dit geschreven, heeft iemand het gecontroleerd, of is deze regel allang achterhaald?*

**Het doel van OKF** is om het beste van twee werelden te combineren: de eenvoud en vrijheid van gewone tekstbestanden in mappen, aangevuld met een paar slimme, vaste afspraken voor betrouwbaarheid.[^okf-spec-v03]

---

## Deel 2: Het probleem achter OKF — van YAML-hell naar een kennisgraaf

> **Video:** bekijk [Google OKF v0.2: Explained](https://www.youtube.com/watch?v=5IEXF_I-6jw) van Coding Kitty (8 minuten).

Veel organisaties lopen tegen hetzelfde probleem aan. De kennis over systemen, metrieken en werkafspraken zit verspreid over:

- eigen YAML-schema's per tool;
- wiki's die na drie weken zijn vergeten;
- verouderde codecomments;
- de hoofden van een paar senior engineers.

Daardoor moet een AI-agent bij een simpele vraag—*"hoe berekenen we de wekelijkse actieve gebruikers?"*—eerst een puzzel van losse, incompatibele bronnen leggen. Zonder vaste afspraken wordt dat onbetrouwbaar.

### Waarom AI-agenten dit wél kunnen

Andrej Karpathy merkte op dat taalmodellen zich niet vervelen, geen kruisverwijzingen vergeten en in één pass vijftien bestanden kunnen aanpassen. Het saaie boekhoudwerk waar mensen wiki's door laten verstoffen, is juist waar een LLM goed in is—mits je het een gestructureerd format geeft. OKF formaliseert dat als het **LLM-wiki-pattern**: een gewone map met Markdown-bestanden die mensen én agents samen kunnen onderhouden.

### Wat OKF daaraan verandert

- **Gewone Markdown + YAML-frontmatter.** Leesbaar met `cat`, geen SDK, database of leverancier nodig.[^okf-spec-v03]
- **Bestandspad = identiteit.** `sales/tables/orders.md` is het concept; je hoeft geen apart ID te verzinnen.
- **Gewone Markdown-links.** Doordat concepten naar elkaar linken, wordt je map een navigeerbare kennisgraaf.
- **Strikte conventies.** Velden als `type`, `title` en `description` zorgen dat een wiki van het ene team zonder vertaalslag door een agent van een ander team te lezen is.

### De vijf trust-vragen

OKF v0.2 introduceerde vijf vragen die je in de frontmatter beantwoordt. Ze zijn ook in v0.3 de kern:

| Vraag | Veld of mechanisme | Uitleg |
| :--- | :--- | :--- |
| **Herkomst:** waar komt dit vandaan? | `sources` | Verwijst naar de echte bron. |
| **Vertrouwen:** wie heeft het nagekeken? | `generated` / `verified` | AI of mens, met datum. |
| **Versheid:** is dit nog waar? | `stale_after` | Houdbaarheidsdatum. |
| **Levensloop:** is dit de huidige versie? | `status` / `superseded_by` | Actief, verouderd of vervangen. |
| **Attestatie:** is dit cijfer echt berekend? | `Attested Computation` | Goedgekeurd recept plus controle. |

De filosofie verschuift van **beschrijven** naar **beslissen**: een agent leest eerst deze signalen en slaat onbetrouwbare of verouderde concepten over voordat hij dure tokens aan de volledige tekst besteedt.

### Voorbeeld uit de praktijk

Een agent genereert `revenue.md` met een omzetcijfer. De VP Finance controleert het en zet `verified`. Een agent die een directiedashboard bouwt, filtert op menselijk gecontroleerde concepten—zodat ongecontroleerde data de directie nooit bereikt. Gaat het om een dollarbedrag, dan dwingt `Attested Computation` af dat de agent het goedgekeurde queryrecept uitvoert; een deterministische attester controleert achteraf of de juiste SQL is gebruikt en blokkeert verzonnen tabellen of joins.[^coding-kitty-okf-v02]

> **Versienoot:** de video hierboven behandelt OKF v0.2. Deze cursus volgt v0.3. De trust-signalen en het LLM-wiki-pattern zijn gebleven; controleer voor exacte veldnamen altijd de v0.3-specificatie.[^okf-spec-v03]

---

## Deel 3: Waarom zegt OKF *"If you can `cat` a file..."* en *"If you can `git clone`..."*?

In de officiële handleiding van OKF vat Google Cloud de achterliggende gedachte samen in één beroemde Engelse zin:[^okf-spec-v03]

> *"If you can `cat` a file, you can read OKF. If you can `git clone` a repository, you can ship it."*

Wat betekenen die twee computertermen precies, en **waarom** kiezen de makers juist voor deze vergelijking?

### 1. Waarom `cat`? *(Jouw kennis zit nooit opgesloten)*
Op Linux- en Mac-computers is `cat` het allereenvoudigste basiscommando om de ruwe inhoud van een bestand direct op je scherm te laten rollen—nog simpeler dan Kladblok. `cat` begrijpt géén opmaakcodes, geen Word-documenten, geen Excel-tabbladen en geen databases.
* **Probeer je een Word-bestand (`.docx`) of databasebestand te openen met `cat`?** Dan zie je alleen onleesbare tekens en computercode; je hebt per se Microsoft Word of die specifieke database nodig om je eigen tekst terug te lezen.
* **Open je een OKF-bestand met `cat`?** Dan staat jouw complete tekst én alle informatie bovenaan het bestand gewoon helder en leesbaar op je scherm!

**De diepere gedachte achter `cat`:** Omdat OKF voor 100% uit gewone, platte tekst bestaat, zit je kennis **nooit opgesloten bij een softwareleverancier** (*geen vendor lock-in*). Elk computerprogramma, elke tekstverwerker, elk mens én elk AI-model—nu én over twintig jaar—kan het zonder speciale hulpprogramma's lezen.

### 2. Wat betekent `git clone` (en waarom staat dat er)? *(Delen met een slimme tijdmachine)*
Veel mensen buiten de softwarewereld kennen `cat` of gewone tekstbestanden wel, maar vragen zich terecht af: **wat is `git clone` precies?**

* **Wat is Git?** Zie **Git** als een slimme, gedeelde projectmap (een beetje vergelijkbaar met Dropbox of Google Drive, veel gebruikt via websites als GitHub of GitLab) met één superkracht: **een ingebouwde tijdmachine en logboek**. Elke keer als iemand—een collega óf een AI-hulp—een zin in een bestand aanpast, onthoudt Git exact *welke regel* veranderde, *wie* dat deed en *wanneer*. Gaat er iets mis? Dan draai je het met één druk op de knop terug, en collega's kunnen elkaars wijzigingen eerst rustig nakijken voordat ze definitief worden.
* **Wat doet `git clone`?** Het woord *clone* betekent letterlijk *klonen* of *kopiëren*. Met het commando `git clone` zeg je tegen je computer: *"Haal een complete kopie van die hele gedeelde map binnen op mijn eigen computer."*

**Waarom zegt OKF *"If you can `git clone`, you can ship it"* (*dan kun je het uitleveren*)?**
Bij klassieke kennissystemen (zoals een grote bedrijfswiki of data-catalogus) staat alle kennis vast in een centrale database op een server. Wil een andere afdeling of een AI-assistent die kennis gebruiken, dan moet je servers inrichten, wachtwoorden koppelen en speciale verbindingen bouwen.
Bij OKF hoeft dat allemaal niet: **de map met tekstbestanden ís zelf de complete kennisbank.** Zodra je die map kopieert—via `git clone`, of trouwens net zo makkelijk door de map in te pakken als een **`.zip`-bestandje** of op een USB-stick te zetten!—heb je de volledige, werkende kennisbank direct in handen.

> **Eerlijke nuance:** Met `cat` en een kopie van de map kun je elk OKF-bestand altijd *openen en verspreiden*. Om daarnaast automatisch te controleren of een tekst nog vers is of door een mens is goedgekeurd, lees je het **etiket** bovenaan het bestand met duidelijke spelregels (of een klein controlescriptje). Precies dat etiket bekijken we nu!

---

## Deel 4: Het etiket bovenaan elk kennisbestand (elk onderdeel uitgelegd)

Eerst een misverstand uit de weg: **OKF is geen programma en geen database.** Het is een afspraak over hoe je gewone tekstbestanden en hun etiketten opbouwt. Je hebt dus geen nieuwe software nodig; je bestaande mappen, teksteditor en Git blijven gewoon werken. Alleen de vaste afspraken maken je kennis vindbaar en betrouwbaar.

Het etiket mag door een mens, een script of een AI-hulp worden geschreven. Maar het is **geen keurmerk**: het legt vast wie de tekst maakte, waar de informatie vandaan komt en wie hem controleerde. Een AI mag het etiket dus invullen, maar nooit doen alsof een mens de tekst heeft goedgekeurd.

Hoe zorgt OKF ervoor dat zowel mensen als AI-systemen weten of een tekstbestand te vertrouwen is?

Vergelijk het met een **pot aardbeienjam in de supermarkt**. Zonder etiket zie je alleen rode jam in glas, maar weet je niet wie hem gemaakt heeft, welke ingrediënten erin zitten of wanneer hij over de datum gaat.

Daarom begint elk onderwerp in OKF met een klein **etiket** tussen twee lijntjes van drie streepjes (`---`). Op dat etiket staan vaste Engelse veldnamen (net als op het waslabel in kleding, zodat elk programma wereldwijd dezelfde woorden herkent), met daarachter jouw informatie:[^okf-spec-v03]

```yaml
---
type: Begrip
title: Maandelijkse Omzet
description: Hoe wij onze vaste maandelijkse abonnementsomzet berekenen, zonder gratis proefmaanden.
status: stable
generated: { by: "ai-hulp/versie-4", at: "2026-12-01T09:00:00Z" }
verified:  { by: "human:sanne",      at: "2026-12-02T14:30:00Z" }
stale_after: "2027-06-30"
sources:
  - id: handboek-admin
    resource: https://intranet.voorbeeld.nl/administratie/omzetregels
    title: Handboek Administratie 2026
---
```

Laten we **elk onderdeel van dit etiket** rustig langsgaan:

### 1. Wat is dit voor bestand? (`type`, `title` en `description`)
* **`type` *(het enige verplichte veld!)*:** Vertelt in één of twee woorden wat voor soort kennis dit bestand bevat. Is het een `Begrip`, een `Tabel`, een `Stappenplan` (*Playbook*), of een `Rekenrecept` (*Attested Computation*)? Zo weet een lezer of AI direct waar hij naar kijkt.
* **`title` en `description`:** De leesbare titel en één korte samenvattende zin. Die ene zin is goud waard: daarmee kan een inhoudsopgave of AI razendsnel zien waar het bestand over gaat, zonder eerst tien pagina's tekst te hoeven openen.

### 2. Waar komt deze informatie vandaan? (`sources` = bronnen)
* Onder **`sources`** vermeld je op welke echte documenten, handboeken of overzichten deze uitleg gebaseerd is.
* In de lopende tekst kun je met een voetnoot (zoals `[^handboek-admin]`) zelfs per zin aanwijzen uit welke bron een uitspraak komt. Zo komt geen enkele regel zomaar uit de lucht vallen.

### 3. Wie schreef het, en wie keek het na? (`generated` versus `verified`)
Dit is een van de slimste onderdelen van OKF wanneer je samenwerkt met AI:
* **`generated` *(gemaakt door)*:** Laat eerlijk zien wie de huidige tekst heeft geschreven én wanneer (bijvoorbeeld vannacht door een AI-hulp, of door een collega).
* **`verified` *(nagekeken door)*:** Laat zien wie daarna heeft gecontroleerd dat de inhoud écht klopt (bijvoorbeeld `human:sanne` op 2 december).
* **De ingebouwde veiligheidsrem:** Stel dat Sanne het bestand op **2 december** nakijkt en goedkeurt. Een week later, op **9 december**, vult een automatische AI-hulp een nieuwe alinea in; de datum bij `generated` springt naar 9 december. Elk leesprogramma vergelijkt die twee datums en ziet meteen: *de tekst van 9 december is nieuwer dan de controle van Sanne op 2 december!* Het goedkeuringsvinkje van Sanne telt daardoor automatisch niet meer mee tot zij de nieuwe tekst opnieuw bekijkt.

### 4. Geldt deze tekst nog, en is hij nog vers? (`status`, `superseded_by` en `stale_after`)
* **`stale_after` *(houdbaarheidsdatum)*:** Hiermee zet je een datum op het etiket waarop iemand even moet controleren of de werkafspraak nog steeds klopt. Is die datum voorbij? Dan is de tekst niet meteen verboden, maar krijgt iedereen een duidelijke waarschuwing: *"Let op, tijd voor een nieuwe controle!"*
* **`status` en `superseded_by` *(wegwijzer bij veroudering)*:** Wordt een oude rekenregel vervangen door een nieuwe? Gooi het oude bestand dan niet zomaar weg (anders lopen oude linkjes dood), maar zet `status: deprecated` (*verouderd*) op het etiket, samen met `superseded_by: /nieuwe-uitleg.md`. Elke lezer en elke AI wordt dan als door een verkeersbord direct doorgestuurd naar de nieuwe afspraak!

### 5. Vaste rekenrecepten voor belangrijke getallen (`Attested Computation`)
Bij belangrijke cijfers—zoals maandelijkse omzet of winst—wil je **nooit** dat een AI-assistent op goed geluk zelf een rekensom bedenkt.
In OKF leg je zo'n goedgekeurde rekensom vast in een apart bestand met `type: Attested Computation`. De AI mag de som niet aanpassen en mag alléén het gevraagde maandnummer invullen; een klein controlescriptje controleert achteraf of echt exact het goedgekeurde recept is gebruikt.

---

## Deel 5: Hoe ziet een complete OKF-map eruit in de praktijk?

Stel dat jullie kennisbank groeit naar vijftig of honderd bestanden. Hoe houd je daar overzicht in? Precies zoals in een goede **reisgids**:[^okf-spec-v03]

```mermaid
flowchart TD
    Root["Hoofdmap van de Kennisbundel"] --> Index["index.md<br/>(De Inhoudsopgave voorin)"]
    Root --> Log["log.md<br/>(Het Wijzigingsdagboek op datum)"]
    Root --> Map1["Submap: begrippen/"]
    Root --> Map2["Submap: tabellen/"]
    Root --> Map3["Submap: stappenplannen/"]

    Map1 --> B1["omzet.md (Actueel, nagekeken door Sanne)"]
    Map1 --> B2["omzet-oud.md (Verouderd -> wijst naar omzet.md)"]
    Map2 --> T1["klanten.md (Welke kolommen staan erin?)"]

    B1 -- "Klikbare verwijzing in de tekst" --> T1
    B2 -- "Wegwijzer op het etiket" --> B1
```

1. **De inhoudsopgave ([index.md](../index.md)):** Ligt voorin de hoofdmap (en in elke submap). Een mens of AI leest eerst deze korte inhoudsopgave en slaat daarna alléén de twee of drie bestanden open die voor de vraag nodig zijn.
2. **Het wijzigingsdagboek ([log.md](../log.md)):** Een chronologisch overzicht zodat je in één oogopslag ziet welke onderwerpen er recent bij zijn gekomen of verouderd zijn verklaard.
3. **Onderlinge verwijzingen vormen een kennisnetwerk:** Omdat bestanden met gewone klikbare links naar elkaar verwijzen (*"De maandelijkse omzet halen we uit het overzicht `klanten.md`"*), ontstaat vanzelf een samenhangend web van kennis dat je ook visueel als kaart kunt bekijken in [viz.html](../viz.html).

---

## Deel 6: Samenvatting & Korte Check

Laten we kort controleren of de hoofdgedachten van deze eerste les helder zijn:

1. **Waarom noemt OKF het commando `cat`?**
   *Omdat `cat` alleen onopgemaakte platte tekst kan tonen. Dat bewijst dat OKF-bestanden nooit opgesloten zitten in een speciaal computerprogramma en door ieder mens én elke AI direct te lezen zijn.*
2. **Wat wordt er bedoeld met `git clone`?**
   *Git is een gedeelde projectmap met versiegeschiedenis, en `git clone` betekent simpelweg: één complete kopie van die hele map binnenhalen naar je eigen computer (al kun je een OKF-map net zo goed delen als een gewoon `.zip`-bestand).*
3. **Waarom vervalt het goedkeuringsvinkje van Sanne automatisch als een AI de tekst later bijwerkt?**
   *Omdat de wijzigingsdatum bij `generated` dan nieuwer wordt dan de controledatum van Sanne bij `verified`—iedereen ziet daardoor meteen dat Sanne de nieuwste wijziging nog niet heeft beoordeeld.*

### Wat gaan we in de volgende lessen doen?
Nu het totaalplaatje en het *waarom* duidelijk zijn, gaan we in [Module 2](02-bundles-concepts-and-frontmatter.md) van dichtbij bekijken hoe je zo'n etiket en zo'n inhoudsopgave (`index.md` en `log.md`) zelf foutloos opbouwt!


## Wat je nu kunt

- Je weet dat OKF geen programma of database is, maar een afspraak over tekstbestanden.
- Je kunt de belangrijkste etiketvelden benoemen.
- Je snapt waarom een latere AI-wijziging een menselijke controle kan laten vervallen.

[^okf-spec-v03]: Open Knowledge Format (OKF) v0.3 Specificatie
[^coding-kitty-okf-v02]: Coding Kitty, *Google OKF v0.2: Explained*, YouTube, https://www.youtube.com/watch?v=5IEXF_I-6jw.
