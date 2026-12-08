---
okf_version: "0.3"
title: "Engineering Knowledge for AI Agents: The Open Knowledge Format (OKF) Course"
description: Developer and AI-engineer course on designing, validating, producing, and consuming Open Knowledge Format (OKF) v0.3 bundles, complete with a live fintech showcase.
license: CC-BY-4.0
x-okfcourse-level: intermediate-to-advanced
x-okfcourse-audience: developers-and-ai-engineers
---

# Course Modules

> **Nieuw hier?** Begin met de [introductie](index.html). Daarna vind je in het [cursusoverzicht](references/lessons/course-overview.html) alle lessen, je voortgang en een directe link naar de [Course Studio](references/lessons/course-studio.html).

* [Introductie: De Grote Schoonmaak — Eerst Opruimen, Ontdubbelen en Structureren](modules/00-opruimen-ontdubbelen-en-structureren.md) - Waarom een betrouwbare kennisbank altijd begint met oude ballast schrappen, dubbele documenten samenvoegen en logisch ordenen—en hoe OKF helpt om dat resultaat netjes te houden zonder je brondata aan te raken.
* [Les 1: Introductie tot het Open Knowledge Format (OKF)](modules/01-why-okf-and-architecture.md) - Waarom en hoe we met OKF een open, betrouwbare kennisbank bouwen voor mensen en AI, inclusief heldere uitleg van cat, git clone en elk onderdeel van een OKF-bestand.
* [Les 2: Bundels, concepten en het etiket bovenaan](modules/02-bundles-concepts-and-frontmatter.md) - Hoe je een OKF-map overzichtelijk indeelt, welke bestanden meetellen, wat er bovenaan elk kennisbestand staat en hoe `index.md` en `log.md` je helpen de weg te vinden.
* [Les 3: Je kennis met elkaar verbinden](modules/03-graphs-links-and-path-resolution.md) - Hoe gewone links in je tekst en verwijzingen bovenaan een bestand samen een kennisnetwerk maken, hoe je paden leest en waarom je nooit buiten je eigen map moet kijken.
* [Les 4: Waar komt de kennis vandaan — en is het nog te vertrouwen?](modules/04-provenance-trust-and-lifecycle.md) - Hoe je bronnen vastlegt, wie iets heeft geschreven en nagekeken, wanneer kennis verouderd is en hoe je oude kennis netjes vervangt zonder linkjes te breken.
* [Les 5: Belangrijke cijfers die een AI niet zelf mag bedenken](modules/05-attested-computations.md) - Hoe je een goedgekeurde berekening vastlegt als een soort verzegeld recept, zodat een AI alleen de invoer mag invullen en een controleprogramma achteraf bewijst dat het cijfer klopt.
* [Les 6: Een AI-agent die kennis leest én netjes aanvult](modules/06-ai-agents-producing-and-consuming-okf.md) - Hoe je een AI-agent klein en gericht laat zoeken, wat hij moet doen als twee bronnen elkaar tegenspreken, en hoe hij nieuwe kennis toevoegt zonder feiten te verzinnen.
* [Les 7: Controleren, opschonen en automatisch bewaken](modules/07-validation-tooling-and-knowledge-ci.md) - Hoe je een kennisbundel foutloos houdt met een controlescript, hoe je verouderde kennis opspoort en hoe je een oude bundel veilig overzet naar de nieuwste OKF-versie.

# Reference Guides & Tooling

* [OKF v0.3 Frontmatter & Syntax Cheat Sheet](references/frontmatter-cheatsheet.md) - Quick reference for every OKF v0.3 frontmatter key, RFC 3339 timestamp rule, actor format, and conventional Markdown heading.
* [Validator Codes & Consumer Conformance Reference](references/validator-and-consumer-rules.md) - Reference guide to `validate.py` findings (`E*`, `W*`, `I*`) and normative OKF v0.3 consumer behavior.
* [OKF vs. RAG, MCP & Semantic Layers Decision Guide](references/okf-vs-rag-architecture.md) - Architectural patterns for combining OKF bundles with vector search, Model Context Protocol (MCP) servers, OpenAPI, and dbt/Looker.

# NovaPay Live Showcase

* [NovaPay Showcase Directory](showcase/) - A complete miniature SaaS payments slice embedded in this bundle (`Table`, `Metric`, `Attested Computation`, and `Playbook` concepts across all trust and freshness states).

---

© 2026 [enlightened.services](https://enlightened.services). Licensed under CC-BY-4.0.
