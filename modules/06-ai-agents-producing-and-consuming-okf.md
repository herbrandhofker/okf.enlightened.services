---
type: Course Module
title: "Les 6: Een AI-agent die kennis leest én netjes aanvult"
description: Hoe je een AI-agent klein en gericht laat zoeken, wat hij moet doen als twee bronnen elkaar tegenspreken, en hoe hij nieuwe kennis toevoegt zonder feiten te verzinnen.
tags: [ai-agents, zoeken, conflicten, kennis-aanvullen, mcp, nederlands]
generated: { by: "opencode/deepseek-flash", at: "2026-12-07T21:25:00Z" }
sources:
  - id: okf-spec-v03
    resource: https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md
    title: Open Knowledge Format (OKF) v0.3 Specificatie
    author: "team:okf-authors"
  - id: okf-skills
    resource: https://github.com/open-knowledge-format/open-knowledge-format/tree/main/skills
    title: Officiële OKF Agent Skills (okf-generate en okf-consume)
    author: "team:okf-authors"
x-okfcourse-module: "06"
x-okfcourse-duration: "50m"
---

# Les 6: Een AI-agent die kennis leest én netjes aanvult

## Leerdoelen

- Je kunt een AI-agent gericht laten lezen.
- Je weet hoe je een agent stuurt met instructies, tools en validatie.
- Je kunt conflicten oplossen en kennis zorgvuldig aanvullen.

Kort gezegd: een agent moet **zuinig lezen, eerlijk antwoorden en zorgvuldig aanvullen**.

## Waar deze les over gaat

Een kennisbank is pas nuttig als een AI-agent er verstandig mee omgaat. Dat betekent drie dingen:

1. **Zuinig lezen.** Niet alle driehonderd bestanden in één keer in de prompt proppen, maar gericht zoeken.
2. **Eerlijk antwoorden.** Zeggen wat hij weet, waar het vandaan komt, en wat hij níet weet.
3. **Zorgvuldig schrijven.** Kennis toevoegen zonder feiten te verzinnen of andermans werk te overschrijven.

Deze les laat zien hoe je dat aanpakt. De technische details staan in de spec; hier draait het om de gewoonten die het verschil maken.

---

## Deel 1: Lees nooit alles tegelijk

Stel je voor dat je aan een nieuwe collega vraagt: *"Wat is onze omzet?"* En hij krijgt meteen alle 300 mappen en bestanden van het bedrijf op zijn bureau. Hij verdwaalt. Een AI doet dat ook.

Daarom werkt een goede agent in drie stappen:

1. **Kies de juiste bundel.** Lees de korte beschrijving bovenaan de `index.md` van elke kandidaat. Eén zin is genoeg om te weten of dit de goede kennisbank is.
2. **Verklein de zoekruimte.** Blader door de inhoudsopgave of laat een scanprogramma alleen de etiketten lezen—dus niet de hele tekst. Zoek breed genoeg, zodat je ook verouderde of concurrerende definities vindt.
3. **Open alleen wat nodig is.** Lees de twee of drie relevante bestanden, volg hun links naar tabellen of berekeningen, en bouw daarna het antwoord.

Dat heet **progressieve openbaarmaking**: je opent steeds een laagje meer, pas als het nodig is. Het scheelt tokens, maar belangrijker: de AI raakt niet afgeleid door irrelevante informatie.

### Wat een goed antwoord vermeldt

Een agent die zijn werk serieus neemt, vertelt erbij:

- **Welke kennis hij gebruikte**, met de status: is het stabiel of verouderd, door een mens nagekeken of niet, en is een berekening gecontroleerd?
- **Waar de beweringen vandaan komen**, met de titel en link van elke bron.
- **Wat hij niet weet**, als de vraag deels buiten de kennisbank valt. Dan zegt hij dat eerlijk, in plaats van iets te verzinnen.

---

## Deel 2: Wat als twee bronnen elkaar tegenspreken?

In een grote organisatie komt het voor: de ene afdeling noemt de omzet zus, de andere zo. Welke definitie wint?

Een goede agent kiest niet op gevoel, maar volgens vier vaste stappen. De eerste stap waarin de twee verschillen, beslist:

| Stap | Waar hij naar kijkt | Wint | Verliest |
| :---: | :--- | :--- | :--- |
| **1** | Is de kennis nog in gebruik? | `stable` of `draft` | `deprecated` of een andere verouderde status |
| **2** | Hoe goed is het nagekeken? | `human-reviewed` > `machine-confirmed` > `unverified` | Lager vertrouwensniveau |
| **3** | Is de kennis nog vers? | Niet verouderd | Voorbij `stale_after` |
| **4** | Wat is recenter? | Nieuwere `generated.at` | Oudere of ontbrekende datum |

En dan de belangrijkste regel: **verzwijg het conflict niet.** De agent antwoordt met de winnende definitie, maar vertelt ook dat er een andere versie bestond en waarom die niet won. Zo kan de gebruiker altijd zelf beoordelen of het antwoord klopt.

---

## Deel 3: Nieuwe kennis toevoegen zonder te verzinnen

Stel: je hebt een datawarehouse met tweehonderd tabellen. Je wilt niet dat iemand tweehonderd beschrijvingen met de hand schrijft. Een agent kan helpen—maar alleen met duidelijke regels.

De bewezen aanpak is **twee rondes**:

1. **Ronde 1: de feiten.** De agent leest de technische bron: welke kolommen heeft een tabel, welk type hebben ze, waar staat de tabel? Hij maakt een eerste, kale beschrijving. Geen mooie verhalen, alleen wat vaststaat.
2. **Ronde 2: de uitleg.** De agent leest een beperkte lijst goedgekeurde documenten—niet het hele internet. Waar hij iets nuttigs vindt, vult hij de beschrijving aan en legt hij vast uit welke bron het komt. Wat niet relevant is, slaat hij over.

Daarna controleert hij de bundel en werkt hij de inhoudsopgave en het wijzigingsdagboek bij.

### Zes regels waar elke schrijvende agent zich aan moet houden

1. **Verzin niets.** Schrijf alleen wat een aanwijsbare bron ondersteunt. Geen verzonnen kolommen, eigenaren, links of controledata.
2. **Noem je bron.** Elke bewering die uit een document komt, krijgt een bron en een voetnoot.
3. **Wees eerlijk over wie schreef.** Zet je eigen naam en tijdstip in `generated`. Werk die datum alleen bij als de betekenis verandert—niet bij een spatie of een linkfix.
4. **Verzin nooit een goedkeuring.** Een agent voegt nooit zelf een `verified`-regel toe, en leidt nooit een mensennaam af uit de computerinstellingen.
5. **Verzin nooit een berekening.** Neem goedgekeurde SQL letterlijk over uit een gecontroleerd bestand. Is een query nog niet nagekeken? Bewaar hem dan als gewone referentie met `status: draft`, niet als `Attested Computation`.
6. **Laat andermans werk staan.** Bestaande `x-`-velden, oude goedkeuringen, de frontmatter van de hoofd-`index.md` en door mensen geschreven tekst blijven onaangeroerd.

Deze regels zijn geen formaliteit. Ze voorkomen dat een kennisbank langzaam volloopt met overtuigend klinkende onwaarheden.

---

## Deel 4: Kennis beschikbaar maken voor andere tools

Soms kan een AI-agent niet bij je Git-map. Dan kun je de kennisbank als het ware achter een klein loket zetten: een **MCP-server** (Model Context Protocol). Die geeft andere tools precies drie mogelijkheden:

- **Zoeken** in de etiketten, bijvoorbeeld op type, tag of trefwoord.
- **Eén concept lezen**, veilig binnen de bundel, met de status en versheid erbij.
- **Een berekening uitvoeren** met de afgesproken invoer, waarna de controle verplicht is.

Meer heeft een agent niet nodig. En omdat het loket alleen-lezen is, kan een verkeerde vraag nooit je hele kennisbank verpesten.

Veel programmeeromgevingen kunnen de officiële OKF-hulpjes ook direct installeren. Dat scheelt werk, maar de gewoonten hierboven blijven belangrijker dan de tool.

---

## Verder lezen

- Wil je de architecturen naast elkaar zien? Lees de [gids over OKF, RAG en MCP](../references/okf-vs-rag-architecture.md).
- Klaar voor het laatste deel? Ga naar [Les 7: controleren, opschonen en automatisch bewaken](07-validation-tooling-and-knowledge-ci.md).


## Wat je nu kunt

- Je kunt uitleggen waarom een agent zuinig moet lezen.
- Je kent de vier stappen voor conflictoplossing.
- Je weet dat een schrijvende agent alleen goedgekeurde bronnen mag gebruiken.

[^okf-spec-v03]: Open Knowledge Format (OKF) v0.3 Specificatie
[^okf-skills]: Officiële OKF Agent Skills (okf-generate en okf-consume)
