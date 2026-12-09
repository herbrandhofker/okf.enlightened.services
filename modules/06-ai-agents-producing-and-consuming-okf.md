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
  - id: alex-okf-agent-memory
    resource: https://www.youtube.com/watch?v=COSjctPGZ_E
    title: "okf-agent-memory MCP Server: Git-Native Memory for Claude Code"
    author: "team:alex-to-go-eng"
  - id: skip-ai-business
    resource: https://www.youtube.com/watch?v=dHHP56ywZFA
    title: "Your AI Doesn't Know Your Business. Here's the Fix."
    author: "team:skip-on-ai"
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

## Deel 5: Agentgeheugen in twee lagen

De video [okf-agent-memory MCP Server: Git-Native Memory for Claude Code](https://www.youtube.com/watch?v=COSjctPGZ_E) van Alex To Go Eng laat een patroon zien dat goed past bij OKF: geef een agent een klein, stabiel geheugen voor gedrag en een groot, doorzoekbaar geheugen voor kennis.[^alex-okf-agent-memory]

### Het prompt-monoliet probleem

Veel teams stoppen alle projectregels, schema's en feiten in één groot `AGENTS.md`- of `CLAUDE.md`-bestand. Dat werkt even, maar naarmate het groeit:

- raakt de agent de draad kwijt (*attention drift*);
- verdwijnen belangrijke veiligheidsregels onder algemene tekst;
- betaal je elke prompt opnieuw voor verouderde context.

### Push- en pull-laag

| Laag | Inhoud | Tokenkosten |
| :--- | :--- | :--- |
| **Push** (normatief) | 100–150 tokens gedragsregels en triggers in `AGENTS.md` | Altijd. |
| **Pull** (semantisch) | OKF-bundels op schijf | Nul in de basisprompt; pas bij een trigger. |

De push-laag is klein en deterministisch. De pull-laag staat vol kennis, maar de agent opent die pas als een trigger daarom vraagt. Dat is precies de progressieve openbaarmaking uit Deel 1, maar dan als architectuur.

### Hoe een verzoek loopt

1. De agent laadt de compacte push-laag met gedragsregels en triggers (in de video: Agent Action Grammar).
2. De gebruiker stelt een vraag; een trigger vuurt.
3. Een MCP-server haalt alleen de relevante OKF-bundel op.
4. De agent combineert de gedragsregels met de opgehaalde kennis.

### Voorbeeld: productie versus lokaal

In productie mag je nooit kolommen droppen; lokaal mag `make db-reset` juist wel. Zulke regels horen niet in de basisprompt. Een trigger als "database schema wijzigen" laat de agent eerst de OKF-bundel `database-strategies` ophalen. Pas daarna schrijft hij een achterwaarts compatibele migratie. Dat is **search before write**.

### Wat de benchmark wel en niet zegt

De video noemt voor de `okf-agent-memory`-tool: zoeken in minder dan 300 microseconden via lokale BM25, graph-validatie in ongeveer 4 ms, geen API-kosten en tot 80% minder prompttokens. Dat zijn **claims van deze tool**, geen eigenschappen die elke OKF-bundel automatisch heeft.

De keerzijde: BM25 is lexicaal. Het is sterk voor exacte termen en reviewbare projectregels, maar niet voor vage semantische herinneringen. Voor brede, fuzzy vragen blijft een hybride aanpak met vectorzoeken nodig; zie de [OKF vs. RAG-gids](../references/okf-vs-rag-architecture.md).

> **Versienoot:** de video behandelt OKF v0.2 en de genoemde tool. Deze cursus volgt v0.3; controleer de specificatie voor exacte veldnamen.

---

## Deel 6: Wat schrijf je wel en niet op?

De video [Your AI Doesn't Know Your Business. Here's the Fix.](https://www.youtube.com/watch?v=dHHP56ywZFA) van Skip on AI geeft een eenvoudige vuistregel voor wat je in je kennisbank opneemt.[^skip-ai-business]

### Twee soorten geheugen

| Soort | Wat | Wel of niet opschrijven |
| :--- | :--- | :--- |
| **Vast geheugen** | Regels, werkwijzen en definities die lang stabiel blijven. | Ja. |
| **Adaptief geheugen** | Dingen die per week of per situatie veranderen. | Nee. |

De test: **moet iedereen in het bedrijf dit delen, en blijft het een tijd hetzelfde?** Dan is het een kandidaat. Alles met veel variatie of een korte houdbaarheid laat je buiten de kennisbank.

### De kennisbank is de canon

Spreek één regel af: de kennisbank is de bron die eerst gecontroleerd wordt. Als twee instructies elkaar tegenspreken, mag een model niet zelf kiezen; het moet terugvallen op de canon of om een beslissing vragen. Anthropic's documentatie zegt expliciet dat Claude bij tegenstrijdige instructies soms willekeurig één optie kiest—precies waarom één canon belangrijk is.

### Zo begin je deze week

1. Schrijf de basisregels op die iedereen deelt en die niet vaak veranderen.
2. Verzamel de documenten die je al hebt.
3. Laat de AI ze lezen, tegenstrijdigheden vinden en jou interviewen over wat waar is.
4. Laat de AI concepten maken; jij beslist wat de waarheid is.
5. Wijs per bestand een eigenaar en een controletermijn aan.

### Onderhoud

Een kennisbank is nooit af. Een plugin of agent mag wijzigingen voorstellen, maar niet zelfstandig de waarheid veranderen. De eigenaar beslist; de agent voert de edit uit. In een team is het moeilijkste niet het opschrijven, maar het eens worden over één versie—en iemand moet die versie bezitten.

> **Vroege standaard:** de video noemt OKF expliciet *very early* en waarschuwt dat updates vóór versie 1 dingen kunnen breken. Deze cursus volgt v0.3; houd daar rekening mee.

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
[^alex-okf-agent-memory]: Alex To Go Eng, *okf-agent-memory MCP Server: Git-Native Memory for Claude Code*, YouTube, https://www.youtube.com/watch?v=COSjctPGZ_E.
[^skip-ai-business]: Skip on AI, *Your AI Doesn't Know Your Business. Here's the Fix.*, YouTube, https://www.youtube.com/watch?v=dHHP56ywZFA.
