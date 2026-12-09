# Directory Update Log

## 2026-12-09
* **Taal**: De homepage volgt voortaan de browsertaal (Engels → `/en/`), maar alleen op `/`; deep links en crawlers worden niet omgeleid. Een handmatige taalkeuze wordt in `localStorage` onthouden en wint daarna van de browsertaal.
* **Toegankelijkheid**: De axe-audit loopt nu over alle pagina’s uit de sitemap, inclusief beide 404-pagina’s. Contrast- en linkproblemen op de privacypagina en zoekpagina zijn opgelost.
* **Zoeken**: Volledige tekstzoekfunctie voor beide edities, met een gegenereerde zoekindex, zoeklinks in de kop- en voetteksten en resultaten met context.
* **CSP**: Inline style-attributen en Mermaid-stijlen zijn vervangen door klassen en externe CSS. `style-src` bevat geen `unsafe-inline` meer, behalve op de interactieve kennisgraaf, waar Cytoscape zijn canvas via de CSSOM opmaakt.
* **Caching**: Stabiele CSS/JS-bestanden krijgen een contenthash in de URL, zodat Cloudflare na een deploy niet de oude versie blijft serveren.
* **Quiz & lessen**: Foutfeedback met het juiste antwoord, een knop “Quiz opnieuw doen”, en per les leerdoelen, duur en een “Wat je nu kunt”-samenvatting.
* **Deploy**: Zero-downtime deploy met een tijdelijke candidate-container, healthcheck vóór de oude container stopt, rollback als de candidate niet gezond wordt en een publieke HTTPS-controle.
* **Begrippen & showcase**: Een begrippenlijst toegevoegd met vaste termen (waarbij `kennisbank/` in de voorbeelden blijft staan). De NovaPay-showcase is naar het Nederlands vertaald; de Engelstalige referentiegidsen hebben nu een Nederlandse samenvatting en duidelijke taalmarkering. De Engelse modules zijn redactioneel aangescherpt.
* **Landing**: De “Start de cursus”-knoppen van de introductiepagina verwijderd; die pagina is zelf onderdeel van de cursus en de navigatie bovenaan blijft beschikbaar.
* **Uitlegteksten**: De per-dia uitleg in de Course Studio is geredigeerd: spraaknotatie zoals “index punt M D” is vervangen door gewone notatie (`index.md`, `E004`, `0.3`) en typo's, dubbele spaties en Nederlands-Engelse wendingen zijn opgeschoond.
* **Performance & toegankelijkheid**: Mermaid-diagrammen worden nu bij de build naar SVG gerenderd en gecachet; de browser laadt geen Mermaid meer. Axe-core controleert alle kernpagina’s in CI op WCAG 2.1 AA; de audit staat op 0 overtredingen.
* **Course Studio & certificaat**: Quizscore per les, een knop naar de volgende onvoltooide les, sneltoetshints en een certificaat-/voortgangspagina met export en import van de lokale voortgang.
* **Redactie**: De Nederlandse landing gebruikt nu consequent je/jouw, in lijn met de cursus. De Engelse editie is naar Brits Engels en natuurlijker idioom gebracht; de privacy-datum is bijgewerkt naar 9 december 2026.
* **Sitemap & tests**: De sitemap gebruikt nu per pagina de laatste git-datum en er is één gecombineerde sitemap. Playwright-smoketests controleren in CI de diagrammen, kennisgraaf, Course Studio, changelog en 404-pagina.
* **CSP**: Inline JavaScript en CSS zijn verplaatst naar `assets/inline/`; `script-src` gebruikt geen `unsafe-inline` meer en inline event handlers zijn vervangen door event listeners.
* **Security & performance**: Een beperkte CSP en `X-Frame-Options` toegevoegd. Mermaid, Cytoscape en Marked worden nu lokaal geserveerd vanuit `assets/vendor/`, zodat de cursus geen runtime-CDN-afhankelijkheid meer heeft.
* **Changelog**: Publieke changelogpagina’s gegenereerd uit `log.md` en `en/log.md`; de versiebadge in de footer linkt er nu naar. De referentie-index noemt ook `build_all.py`, `check_site.py`, `build_changelog.py`, `Makefile` en `VERSION`.
* **404 & toegankelijkheid**: Eigen 404-pagina’s voor NL en EN met navigatie en footer; quizfeedback en dia-voortgang zijn nu `aria-live`-regio’s en de focus gaat bij diawissel naar de nieuwe kop. De deploy voert eerst `validate.py` en `check_site.py` uit.
* **Footer & versie**: De sitefooter heeft nu duidelijke navigatie, een taalwissel, een “naar boven”-link en een versiebadge. De versie staat centraal in `VERSION` (nu **0.2**) en wordt door `build_all.py` automatisch in alle footers bijgewerkt.
* **Bouw & controle**: `build_all.py` bouwt beide edities, beide kennisgrafen en de gecombineerde sitemap; `check_site.py` controleert links, manifests, versies en sitemaps. De Nederlandse builder genereert nu ook de `hreflang`-links en taalschakelaar.
* **Voice verwijderd**: De Voice Studio, opnamepagina, TTS-generator en Playwright-presentator zijn verwijderd. De uitleg per dia blijft als tekst beschikbaar in de Course Studio; de `voice`-velden in de manifests heten nu `explanation`.
* **Engelse editie**: De resterende Nederlandse voorbeelden en identifiers vertaald in Les 0, 1, 3 en 4, de Course Studio en `lessons-manifest.json`: map- en bestandsnamen, actor-ID's, bron-ID's, URL's, SQL-kolomnamen en voorbeeldbestanden.
* **Engelse editie**: De Engelstalige introductie heeft nu een eigen slug (`00-cleanup-deduplicate-and-structure`); interne links, sitemap, `hreflang` en de taalwissel zijn bijgewerkt en de oude URL's verwijzen via nginx met een 301 door.
* **Conformiteit**: Het YAML-etiket van `en/index.md` verwijderd. Een `index.md` onder de bundelroot is een submap-index en mag geen frontmatter hebben (`E004`); de Engelse editie is nu een vertaalde tak van dezelfde bundel. Daardoor verwijzen `/`-paden naar de gedeelde tooling en geeft `validate.py .` weer 0 fouten.
* **Naslag**: De Engelse referentie-index verwijst voor de lesbouwer nu naar `build_html_en.py` in plaats van naar de Nederlandse `build_html.py`.
* **Linkfix**: De verwijzing naar de verwijderde introductiepagina in dit logboek rechtgezet.
* **Engelse editie**: Volledige Engelstalige versie toegevoegd onder `/en/`: landingspagina, privacy, alle acht lessen, referentiegidsen, NovaPay-showcase, Course Studio, cursusoverzicht, kennisgraaf, stemstudio en taalschakelaars tussen beide edities.
* **SEO**: `hreflang`-alternatieven toegevoegd aan de Nederlandse en Engelse pagina's; de sitemap bevat nu beide talen.
* **Naslag**: Engelse `llms.txt` toegevoegd en de Nederlandse `llms.txt` verwijst naar de Engelse editie.

## 2026-12-08
* **Creation**: Added a Dutch introductie en installatie page (later merged into [index.html](index.html)) based on [okf.md](https://okf.md), covering the three OKF rules, the official agent skill and `validate.sh`, what you need, the learning path, and an FAQ.
* **Verwijderd**: De sectie "Zo start je" is verwijderd en de CTA's zijn hernoemd naar "Naar de cursus" / "Verder met de cursus", omdat de cursus al vanuit de Course Studio draait.
* **Navigation**: Linked the introduction from the landing page, the Course Overview, the Course Studio topbar, the course index, and the README.
* **Intro**: Kept only Google's motivation for OKF, the AI prompt under "U heeft AI in de terminal? Mogen we aannemen dat AI dan al het werk doet? Om te beginnen, doe dit commando:" split into two `ai>` steps with "Nu weet de AI wat OKF is en nu:" in between, the resulting folder tree, and the contents of the three generated files.
* **Positionering**: Intro opent nu met: "Het is heel simpel en deze cursus is feitelijk overbodig."
* **Correctie**: De onjuiste zin "Elk bestand heeft bovenaan een etiket..." verwijderd; `index.md` en `log.md` zijn gereserveerd en niet elk bestand is een concept.
* **UX**: Intro page redesigned: single centered column, genummerde stappen, terminalvensters met kopieerknoppen (alleen de twee `ai>`-commando's, zonder prefix), responsive bestandskaarten en mobiele regelafbreking.
* **UX**: Achtergrondkaart verwijderd; de twee OKF-paragrafen staan nu direct onder de kop, gevolgd door de "feitelijk overbodig"-regel.
* **Simplificatie**: Intro teruggebracht tot één rustige kolom met platte tekst, twee commando's, resultaat en bestandsinhoud; decoratieve kaarten, stappen, chips en terminalvensters verwijderd.
* **Wording**: "Laat de AI het werk doen; deze pagina..." vervangen door "AI doet al het werk, deze cursus geeft alleen achtergrondinformatie."
* **Wording**: Startinstructie directer gemaakt: "AI in de terminal? Voer dit uit:"
* **UX**: Kopieerlinks vervangen door een kleine kopieerknop in de codeblokken.
* **UX**: "AI in de terminal? Dan voer dit uit" voorzien van een accentstreep, duidelijker hiërarchie en op twee regels gezet.
* **Structuur**: De introductie staat nu op [index.html](index.html); de aparte introductiepagina is verwijderd en alle links zijn bijgewerkt.
* **UX**: "AI doet al het werk, deze cursus geeft alleen achtergrondinformatie" prominent gemaakt als statement-blok met accentrand.
* **UX**: "Naar Les 1"-knop boven "Aan de slag" verwijderd; de nadruk ligt nu op "Aan de slag".
* **Navigatie**: Onderaan een prominente knop "Start cursus" toegevoegd; de "Naar Les 1"-knop is verwijderd.
* **Navigatie**: "← Terug"-knop toegevoegd aan de kennisgraaf (`viz.html`) en aan de generator `visualize_bundle.py`.
* **Navigatie**: Topnavigatie vereenvoudigd: "Cursusoverzicht" → "Naar cursus"; de dubbele "Start cursus"-link is verwijderd (de knop onderaan blijft).
* **Les 0**: "Maak eventueel een grote backup voor je begint." toegevoegd aan de kaart, stap 2 en de geschreven les.
* **Les 0**: "Vier bijna-dezelfde versies" veralgemeend naar "Meerdere bijna-dezelfde versies" (kaart, HUD en geschreven les).
* **Les 0**: "Belangrijk: Na de initiële schoonmaak kan AI je helpen om de data goed te beheren." toegevoegd aan de geschreven les en de OKF-hulp-slide.
* **Les 0**: "Op tafel leggen" hernoemd naar "Inventariseren"; nieuwe sectie en studio-slide "Laat AI helpen" met inventariseren, oude data opruimen, ontdubbelen en filenamen verbeteren.
* **Les 0**: De vier AI-prompts staan nu direct op de kaarten zelf (en in de detailweergave).
* **Course Studio**: Elke AI-kaart heeft een "Prompt"-knop die de prompt in een popup toont.
* **Course Studio**: Ook de vier stappen van het 4-stappenplan (Les 0.2) hebben nu een "Prompt"-knop met popup.
* **Course Studio**: Elke dia heeft nu een "Prompt"-knop; Les 0 heeft concrete prompts per dia, andere lessen een algemene prompt.
* **Course Studio**: Alle kaarten in alle lessen hebben nu een "Prompt"-knop; specifieke prompts waar beschikbaar, anders een algemene prompt op basis van titel en samenvatting.
* **Les 0.7**: Quiz uitgebreid met een vierde vraag over backup maken voordat AI oude data opruimt; intro, prompt en HUD bijgewerkt.
* **Les 1**: Kaart "Tekstbestanden + Een Vast Etiket" bevat alleen uitleg; de prompt-knop daar is verwijderd.
* **Prompts**: Alle AI-prompts in Les 0 aangescherpt; generieke fallback verwijderd—de Prompt-knop verschijnt alleen bij een specifieke, duidelijke prompt.
* **Index**: Dezelfde belangrijke zin toegevoegd aan de introductietekst op `index.html`.
* **Course Studio**: Transcript gepresenteerd als "📖 Uitleg bij deze dia"; voice-knoppen blijven voorlopig staan.
* **CLI**: Added an optional section with the correct `okf-schema` commands (`init <naam>`, `validate --path <bundel>`), the v0.2 caveat, and the canonical repo's `skills/` and `samples/` locations.
* **Installatie**: Documented the venv + symlink route for systems where `pip install --user` is blocked, including the `okf-schema: command not found` PATH troubleshooting.
* **Labs**: De vijf hands-on labs zijn uit de actieve cursus verwijderd; de quizzen zijn nu de praktijkoefening. De labbestanden en lablessen zijn uit de repo verwijderd.
* **Naamgeving**: Les 0 heet nu "Introductie"; badges, links, README en verwijzingen zijn bijgewerkt.
* **Voortgang**: De voortgangsopslag is naar v2 gegaan; oude v1-data wordt verwijderd en dia-bezoeken worden opgeschoond.
* **SEO**: robots.txt, sitemap.xml, llms.txt, OG-afbeelding, favicon, JSON-LD, canonical-URL's en statische HTML-versies van alle lessen toegevoegd. Raw Markdown krijgt `X-Robots-Tag: noindex`.
* **Tooling**: `build_html.py` genereert de statische lespagina's; Mermaid-diagrammen renderen in de HTML-lessen.
* **Analytics & privacy**: Cloudflare Web Analytics toegevoegd aan alle publieke pagina's; een privacypagina en footerlinks toegevoegd.

## 2026-12-07
* **Leerervaring**: Added local progress tracking, a "Markeer als voltooid" toggle, checkmarks in the lesson switcher, resume support, next-lesson navigation, and a new [Course Overview](references/lessons/course-overview.html) page.
* **Consistentie**: Standardised terms in the studio lessons (`etiket`, `lezer`, `hoofdmap`, `schrijvende agent`) and removed most remaining `§`/`consumer`/`frontmatter` jargon.
* **Branding**: Added © 2026 enlightened.services to the course README/index, Course Studio footer, knowledge graph, and Voice Studio.
* **Update**: Reworked the Les 7 final quiz (7.4) with four questions covering validation, weekly scanning, migration, and CI.
* **Clarification**: Simplified Les 7.3 into two maintenance tasks: validate every change and scan weekly for stale/unverified knowledge.
* **Clarification**: Simplified Les 7.2 migration into a clear before/after with plain-language error explanations.
* **Clarification**: Made Les 7.1 more concrete with action-oriented card titles and example outputs.
* **Expansion**: Added an overview slide to Les 7 covering validation, scanning, visualization, and CI before the migration section.
* **Update**: Reworked the Les 6 quiz (6.5) with four questions covering reading, steering, conflicts, and honest enrichment.
* **Clarification**: Added a concrete source-enrichment example to Les 6.4 and simplified the producer workflow.
* **Clarification**: Added concrete examples to Les 6.3 showing when status wins and when trust wins in a conflict.
* **Restructure**: Moved "Hoe stuur je een agent?" to Les 6.2, shifting conflicts and producer sections down.
* **Expansion**: Added Les 6.4 "Hoe stuur je een agent?" covering system prompts/Agent Skills, MCP tools, and validation/attester controls.
* **Clarification**: Simplified Les 6.1 with Dutch names, less jargon, concrete examples per card, and updated narration.
* **Restructure**: Split Les 6's combined "Conflicten en Aanvullen" slide into "Conflicten oplossen" (reader) and "Kennis Aanvullen" (writer), keeping the lesson count.
* **Clarification**: Added a clear purpose statement to Les 6: agents must read sparingly, answer honestly, and enrich carefully.
* **Clarification**: Clarified that `attester` is a standard frontmatter key (not a reserved filename) and that the verification script's name is free.
* **Clarification**: Rewrote Les 5.2 as three plain-language scenarios (correct, altered SQL, hallucinated value) without CLI/JSON noise, and updated narration.
* **Clarification**: Explained that "uitvoeren" means running the approved code from `# Computation` (or the `computation:` file), not navigating to a folder.
* **Clarification**: Clarified that the attester is the controller/inspector (not the executor) in Les 5, with a "who does what" table and updated narration.
* **Clarification**: Clarified the difference between `computations/` (knowledge), `executors/` (runs it), and `attesters/` (checks it) in Les 5, including annotated trees.
* **Clarification**: Added a bundle tree showing where an Attested Computation lives, plus a clickable popup in Les 5.1.
* **Clarification**: Added a clear purpose statement to Les 5: trustworthy numbers—the AI may not invent the calculation, only fill in the inputs.
* **Update**: Rebuilt Les 4.3 with lifecycle/freshness cards and examples (`status`, `superseded_by`, `stale_after`) plus a matching three-question quiz.
* **UX**: Added concrete frontmatter examples to the Dag 1, Dag 2, and Dag 5 cards in 4.2.
* **UX**: Enlarged the popups to 600px and made examples wrap, removing scrollbars for normal content.
* **UX**: Made the word "metriek" in 4.2 clickable with a popup showing a complete metric example.
* **Wording**: Changed the Les 4.2 heading to "Hoe een lezer het vertrouwen vaststelt".
* **UX**: Simplified 4.1.2 to one source and one footnote, and added clickable `id`, `resource`, `title`, and `[^id]` popups with examples.
* **Clarification**: Rewrote Les 4.2 as a three-day story (AI writes, Alice reviews, AI edits) with plain-language trust outcomes and updated narration.
* **UX**: Added clickable actor-form chips to 4.1 with popups explaining `human:`, `team:`, `process:`, and `tool/version`.
* **Clarification**: Clarified that `human:`, `team:`, and `process:` are fixed actor forms, while the tool name in `tool/version` (e.g., `ai-hulp`) is free.
* **UX**: Reordered the 4.1 tabs so "Wie is wie?" comes first, followed by "Bronnen en voetnoten"; updated the narration accordingly.
* **Clarification**: Defined what a source is in Les 4.1 (the underlying document, dashboard, database, or mail—not the OKF file itself) and explained the two example sources.
* **Clarification**: Expanded the 4.1 examples with step-by-step explanations for sources/footnotes and the four actor forms.
* **Clarification**: Added a clear overview of Les 4: trustworthiness via four questions (origin, authorship/verification, trust level, freshness).
* **Clarification**: Replaced "bewering" with the lighter "uitspraak" in Les 4, clarified the term, and updated the heading and narration.
* **Update**: Reworked the Les 3 quiz (3.3) with five questions covering knowledge networks, OKF links, path rules, broken links, and the security boundary; updated narration.
* **Clarification**: Rewrote Les 3.2 into four clear path examples (external, root-relative, relative, security boundary) with a building analogy.
* **UX**: Added concrete link examples to the 3.1 cards (body links, label path fields, and wikilink ambiguity).
* **Clarification**: Added a plain definition of an "OKF-link" (just a standard Markdown link to another bundle file) to Les 3 and updated the narration.
* **UX**: Added concrete examples to the `index.md` and `log.md` popups in the Les 2 map tree.
* **Clarification**: Added the "shared memory / brain of the company" metaphor to Les 3, with the nuance that OKF stores and connects knowledge while people and AI do the thinking.
* **Clarification**: Added a plain-language definition of a knowledge network to Les 3, simplified the first slide's cards, and updated the narration for steps 1–6.
* **Naming**: Updated Les 3–7 titles, kickers, slide navs, headings, and intros to plain Dutch, matching the written modules.
* **Update**: Reworked the Les 2 quiz (2.8) with five questions covering bundles/concepts, file classification, subdirectory `index.md`, optional indexes, and YAML tags; updated narration.
* **UX**: Added concrete file examples to the Les 2 "Welk Bestand Telt Mee?" cards; clicking a card now shows the example inline.
* **Clarification**: Replaced "OKF-consumer" with "OKF-lezer (consumer)" in Les 2, added a plain-language definition, and updated the quiz wording.
* **Restructure**: Moved the three examples to Les 2.3 and "Wat is YAML?" to 2.4 in both the studio and the written lesson; swapped the corresponding narration.
* **Expansion**: Added a metrics example to the Les 2 examples slide and written lesson, so it now shows a table, a metric, and a step-by-step plan.
* **UX**: Added a prominent "Bekijk de twee voorbeelden" button on the Les 2 basics slide that jumps directly to the examples slide.
* **UX**: Moved the two full examples off the "De Basis" slide onto their own "Twee Voorbeelden" slide, so clicking a concept card no longer shows an unrelated example below; added narration and shifted the remaining steps.
* **Clarification**: Clarified that `Stappenplan` is not a reserved word: OKF has no fixed type list, only `index.md`/`log.md` filenames are reserved; the course recommends one consistent `type` value per kind of knowledge.
* **Restructure**: Made Les 2.1 and 2.2 more logical: the map structure now explains root → subfolders → concepts → index/log, and the basics go file → concept → bundle → label; the YAML extension explanation moved to 2.3.
* **Clarification**: Clarified that nesting a bundle means removing the label only from the inner `index.md`; the concepts underneath keep their labels. To preserve a bundle's own metadata, keep it as a sibling root instead.
* **Clarification**: Clarified that a bundle can physically sit inside another folder, but OKF treats it as one tree: a nested bundle's `index.md` cannot carry frontmatter (`E004`) and `/` paths resolve to the outer bundle root.
* **Clarification**: Added a plain-language explanation of what an OKF bundle is and why it is called a bundle (a package or collection shared as one unit).
* **Clarification**: Clarified the relationship between a process and a stappenplan/playbook, and that the OKF `type` name is free as long as it is used consistently.
* **Expansion**: Added explanations for the example subfolders (`tabellen/`, `metrieken/`, `stappenplannen/`) in Les 2, including a "Wat staat waar?" button in the map slide and updated narration.
* **Clarification**: Clarified that `index.md` is not required in every folder: the bundle-root `index.md` is strongly recommended (validator warning `W125` if missing), subdirectory indexes are optional but useful, and any subdirectory `index.md` must have no frontmatter.
* **UX**: Highlighted `index.md` and `log.md` in the map tree and added clickable popups explaining their reserved meaning.
* **Clarification**: Clarified that `kennisbank/` is only an example root folder name and that bundle directories are recursive/hierarchical, with the same `index.md` + concept rules at each level; added a nested example and narration.
* **Restructure**: Les 2 now starts with the folder structure, followed by the four concepts, YAML, examples, and the remaining rules; the studio transcript is collapsed by default to reduce visual clutter.
* **UX**: Added a persistent previous/next footer, slide progress counter, arrow-key navigation, and a dismissible "how it works" hint to the Course Studio.
* **Restructure**: Reordered the written [Les 2](modules/02-bundles-concepts-and-frontmatter.md) to match the studio: basis → map structure → YAML → examples → file classification → label rules → body → index/log → common YAML mistakes → exercise.
* **Restructure**: Reordered [Les 2](modules/02-bundles-concepts-and-frontmatter.md) into a clearer learning path: De Basis → De Mapstructuur → Wat is YAML? → Welk Bestand Telt Mee? → index.md & log.md → Veelgemaakte YAML-fouten → Quiz; regenerated all lesson audio.
* **Expansion**: Added a "De Mapstructuur" section and slide to [Les 2](modules/02-bundles-concepts-and-frontmatter.md) with a complete bundle tree (root `index.md`/`log.md`, topic subfolders, per-folder `index.md`, and one concept per file); added narration and shifted the remaining slides/steps.
* **Expansion**: Added a dedicated "Wat is YAML?" intermediate slide and section to [Les 2](modules/02-bundles-concepts-and-frontmatter.md), explaining key/value lines, lists, and indentation before presenting frontmatter; added matching narration and shifted the remaining slides/steps.
* **Expansion**: Added a foundational "De Basis" slide and section to [Les 2](modules/02-bundles-concepts-and-frontmatter.md) explaining Markdown, bundles, concepts, and YAML/frontmatter before the file-classification rules; added matching narration and shifted the remaining slides/steps.
* **Clarification**: Simplified the Les 2 file-classification slide and its first three narration steps: a project folder contains many file types, but only `.md` files with a non-empty `type` are OKF concepts.
* **Clarification**: Removed all Git references from Les 2 and its narration; OKF is explained as working in any folder, with no version-control tool required.
* **Clarification**: Made explicit in [Les 1](modules/01-why-okf-and-architecture.md) that OKF is not a program or database but an agreement about plain-text files and labels; updated the matching studio narration and audio.
* **Enhancement**: Added a voice selector and per-step play buttons to `course-studio.html`, so the Pim, Nathalie, or custom narration can be played directly while reading the transcript.
* **Expansion**: Added a "Je brondata blijven waar ze zijn" section to [Les 0](modules/00-opruimen-ontdubbelen-en-structureren.md) and a matching "Brondata Blijft Staan" studio slide/step: OKF never moves, renames, or deletes source files; it only adds a knowledge layer that makes the knowledge reachable for AI.
* **Expansion**: Added a "Waar OKF je bij deze schoonmaak mee helpt" section to [Les 0](modules/00-opruimen-ontdubbelen-en-structureren.md)—covering `index.md`, `log.md`, source linking, and connecting mail archives, dossiers, and people—plus a matching fourth studio slide and step with new Dutch voice-overs.
* **Enhancement**: Added a per-slide "Gesproken tekst" transcript panel to `course-studio.html`, so learners can read and edit the exact voice-over script while browsing any lesson. Edits save through the Voice Studio server (`voice_studio.mjs --studio`), and `generate_voiceovers.py --lesson <id> --force` regenerates that lesson's AI voice.
* **Update**: Rewrote [Les 2](modules/02-bundles-concepts-and-frontmatter.md) through [Les 7](modules/07-validation-tooling-and-knowledge-ci.md) in plain Dutch, with fewer technical details and more everyday explanations, while keeping every normative rule, example, link, and lab reference intact.
* **Enhancement**: Added interactive slides, choreography, and Dutch neural voice-overs (`pim` and `nathalie`) for [Les 0: De Grote Schoonmaak](modules/00-opruimen-ontdubbelen-en-structureren.md) across `lessons-manifest.json`, `course-studio.html`, `voice-recorder.html`, and `play_lesson.mjs`, and regenerated `viz.html`.
* **Creation**: Added [Les 0: De Grote Schoonmaak](modules/00-opruimen-ontdubbelen-en-structureren.md) covering practical data cleanup, deduplication, and folder structuring prior to OKF adoption, and expanded [Les 1](modules/01-why-okf-and-architecture.md) in plain Dutch.
* **Initialization**: Created the OKF v0.3 developer course bundle root ([index.md](index.md)) and student quickstart (`README.md`).
* **Creation**: Added seven core modules under [modules/](modules/) covering OKF architecture, YAML 1.2 frontmatter, graph linking, provenance/trust tiers, attested computations, AI agent patterns, and CI/CD tooling.
* **Creation**: Added five hands-on engineering labs under `labs/` (since removed; the quizzes are now the practical exercises) and three technical quick-reference guides under [references/](references/).
* **Creation**: Embedded the [NovaPay Showcase](showcase/) domain concepts (`Table`, `Metric`, `Attested Computation`, and `Playbook`) together with working local SQLite executor and attester scripts in `references/`.
