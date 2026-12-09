---
type: Course Module
title: "Les 7: Controleren, opschonen en automatisch bewaken"
description: Hoe je een kennisbundel foutloos houdt met een controlescript, hoe je verouderde kennis opspoort en hoe je een oude bundel veilig overzet naar de nieuwste OKF-versie.
tags: [controle, opschonen, migratie, automatisering, nederlands]
generated: { by: "opencode/deepseek-flash", at: "2026-12-07T21:30:00Z" }
sources:
  - id: okf-spec-v03
    resource: https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md
    title: Open Knowledge Format (OKF) v0.3 Specificatie
    author: "team:okf-authors"
  - id: okf-repo
    resource: https://github.com/open-knowledge-format/open-knowledge-format
    title: Open Knowledge Format Reference Repository
    author: "team:okf-authors"
x-okfcourse-module: "07"
x-okfcourse-duration: "40m"
---

# Les 7: Controleren, opschonen en automatisch bewaken

## Leerdoelen

- Je kunt een kennisbundel valideren en scannen.
- Je kunt verouderde of onbevestigde kennis opsporen.
- Je begrijpt hoe je validatie in CI automatiseert.

## Waar deze les over gaat

Een kennisbank is nooit "af". Mensen voegen kennis toe, AI-hulpen vullen aan, en ondertussen raakt informatie verouderd. Zonder controle groeit er vanzelf rommel.

Gelukkig hoef je dat niet met de hand te doen. In deze les leer je drie eenvoudige hulpmiddelen:

1. Een **controleprogramma** dat fouten in je bestanden opspoort.
2. Een **scanner** die snel laat zien welke kennis verouderd of onbevestigd is.
3. Een **kaart** van je kennisbank, zodat je met eigen ogen ziet hoe alles samenhangt.

Daarna zetten we een automatische controle op, zodat nieuwe fouten niet stilletjes binnenkomen.

---

## Deel 1: Eerst controleren, dan pas delen

OKF-lezers zijn bewust tolerant: ze slaan een kapot bestand liever over dan dat ze de hele bundel weigeren. Dat is fijn voor gebruikers, maar gevaarlijk voor makers. Een typefout valt dan namelijk niet op.

Daarom is er een apart controleprogramma: **`validate.py`**. Dat kijkt streng naar je bundel voordat je hem deelt.

```bash
# Gewone controle
python3 references/scripts/validate.py .

# Strenge controle: ook waarschuwingen tellen als fout
python3 references/scripts/validate.py . --strict
```

Je krijgt drie soorten meldingen:

| Soort | Wat het betekent | Voorbeeld |
| :--- | :--- | :--- |
| **Fout (`E`)** | De bundel voldoet niet. Dit moet je oplossen. | Een `index.md` in een submap heeft toch een etiket. |
| **Waarschuwing (`W`)** | Het werkt, maar het is slordig of riskant. | Een link naar een bestand dat niet bestaat. |
| **Info (`I`)** | Een nuttige observatie, geen fout. | Deze kennis is over de houdbaarheidsdatum. |

De volledige lijst met codes en uitleg vind je in de [naslag over validatorcodes](../references/validator-and-consumer-rules.md). Je hoeft ze niet uit je hoofd te leren; het programma zegt precies waar je moet kijken.

---

## Deel 2: Snel zien hoe gezond je kennisbank is

Het controleprogramma kijkt vooral naar vormfouten. Met **`scan.py`** stel je andere vragen: welke kennis is verouderd? Wat is nog niet nagekeken? Welke onderwerpen heb ik eigenlijk?

```bash
# Alles opsommen
python3 references/scripts/scan.py .

# Alleen verouderde kennis
python3 references/scripts/scan.py . --stale

# Alleen kennis die (nog) niet is nagekeken
python3 references/scripts/scan.py . --unverified

# Filteren op soort en trefwoord
python3 references/scripts/scan.py . --type "Attested Computation" --tag finance
```

Omdat de scanner alleen de etiketten bovenaan leest, is hij razendsnel—ook bij duizenden bestanden.

---

## Deel 3: Je kennisbank als kaart bekijken

Mensen begrijpen een netwerk sneller als ze het zien. Daarom kun je van elke bundel een interactieve kaart maken:

```bash
python3 references/scripts/visualize_bundle.py . --out viz.html
```

Open `viz.html` daarna in je browser. Je ziet dan:

- onderwerpen als gekleurde punten, gegroepeerd per soort;
- pijltjes tussen onderwerpen die naar elkaar verwijzen;
- in één oogopslag welke kennis verouderd of onbevestigd is;
- een zoekvak en een voorbeeld van elk concept.

Dit is vooral handig bij het nakijken van wijzigingen. Je ziet meteen of een nieuwe link ergens anders een gat slaat.

---

## Deel 4: Een oude bundel overzetten

Misschien heb je al een kennisbank in een oudere OKF-versie. Die hoef je niet weg te gooien. Met een paar gerichte aanpassingen werk je hem bij:

| Oude situatie | Wat je doet |
| :--- | :--- |
| Bovenaan staat alleen een datum, zonder te vermelden wie het schreef. | Vervang door `generated` met een eerlijke naam en datum. |
| Bronnen staan als lijstje onderaan de tekst. | Zet ze bovenaan bij `sources`, met een vaste `id`, en verwijs in de tekst met `[^id]`. |
| Paden beginnen zonder `/`. | Zet een `/` voor paden die vanaf de hoofdmap van de bundel tellen. |
| Datums zijn onvolledig of hebben geen tijdzone. | Schrijf volledige datums met tijd, bijvoorbeeld `2026-06-20T14:00:00Z`. |
| Oude goedkeuringen gelden nog steeds. | Laat ze opnieuw controleren; na een wijziging telt een oude controle niet meer. |
| De hoofdmap heeft geen beschrijving. | Voeg `okf_version`, `title`, `description` en `license` toe aan de `index.md`. |

Na de overzetting laat je `validate.py` nog eens lopen. Zo zie je meteen wat je bent vergeten.

---

## Deel 5: Automatisch bewaken

De beste controle is een controle die vanzelf gaat. Koppel je kennisbank daarom aan je codeplatform (bijvoorbeeld GitHub). Bij elke voorgestelde wijziging—een *pull request*—draait dan automatisch:

1. **De controle.** Zijn er fouten of ongewenste waarschuwingen? Dan gaat de wijziging niet door.
2. **De samenvatting.** De scanner toont welke kennis verouderd of onbevestigd is, zodat de beoordelaar dat meteen ziet.
3. **De wekelijkse veeg.** Ook zonder wijzigingen draait er een controle, want tijd gaat door. Zo weet je precies wanneer een `stale_after`-datum verstrijkt.

Eén uitzondering is gebruikelijk: een gewoon `README.md` zonder etiket mag die ene waarschuwing houden. Alle echte kennisbestanden moeten foutloos zijn.

---

## Klaar met de theorie!

Je hebt nu alle zeven lessen gehad. De quizzen in de lessen laten zien of je de stof beheerst. Daarmee is de cursus compleet.


## Wat je nu kunt

- Je kunt `validate.py` en `scan.py` inzetten.
- Je weet hoe je een oude bundel migreert.
- Je kunt een PR-gate en wekelijkse controle opzetten.

[^okf-spec-v03]: Open Knowledge Format (OKF) v0.3 Specificatie
[^okf-repo]: Open Knowledge Format Reference Repository
