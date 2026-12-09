---
okf_version: "0.3"
title: "Engineering Knowledge for AI Agents: The Open Knowledge Format (OKF) Course"
description: Developer and AI-engineer course on designing, validating, producing, and consuming Open Knowledge Format (OKF) v0.3 bundles, complete with a live fintech showcase.
license: CC-BY-4.0
x-okfcourse-level: intermediate-to-advanced
x-okfcourse-audience: developers-and-ai-engineers
---

# Course Modules

> **New here?** Start with the [introduction](index.html). Then the [course overview](references/lessons/course-overview.html) shows all lessons, your progress, and a direct link to the [Course Studio](references/lessons/course-studio.html).

* [Introduction: The Great Cleanup — First Tidy Up, Deduplicate and Structure](modules/00-opruimen-ontdubbelen-en-structureren.md) - Why a reliable knowledge base always starts with removing old ballast, merging duplicate documents and ordering things logically—and how OKF helps keep that cleaned-up result tidy without touching your source data.
* [Lesson 1: Introduction to the Open Knowledge Format (OKF)](modules/01-why-okf-and-architecture.md) - Why and how we build an open, reliable knowledge base for people and AI with OKF, including a clear explanation of cat, git clone and every part of an OKF file.
* [Lesson 2: Bundles, concepts and the label at the top](modules/02-bundles-concepts-and-frontmatter.md) - How to organize an OKF folder clearly, which files count, what sits at the top of every knowledge file, and how `index.md` and `log.md` help you find your way.
* [Lesson 3: Connecting your knowledge](modules/03-graphs-links-and-path-resolution.md) - How ordinary links in your text and references at the top of a file together form a knowledge network, how to read paths, and why you should never look outside your own folder.
* [Lesson 4: Where does the knowledge come from — and can it still be trusted?](modules/04-provenance-trust-and-lifecycle.md) - How to record sources, who wrote and reviewed something, when knowledge is outdated, and how to replace old knowledge cleanly without breaking links.
* [Lesson 5: Important figures an AI must not invent](modules/05-attested-computations.md) - How to capture an approved computation as a kind of sealed recipe, so an AI may only fill in the input and a verification program proves afterwards that the figure is correct.
* [Lesson 6: An AI agent that reads knowledge and enriches it carefully](modules/06-ai-agents-producing-and-consuming-okf.md) - How to make an AI agent search narrowly and deliberately, what it should do when two sources contradict each other, and how it adds new knowledge without inventing facts.
* [Lesson 7: Validate, clean up and monitor automatically](modules/07-validation-tooling-and-knowledge-ci.md) - How to keep a knowledge bundle error-free with a validation script, how to track down outdated knowledge, and how to migrate an old bundle safely to the latest OKF version.

# Reference Guides & Tooling

* [OKF v0.3 Frontmatter & Syntax Cheat Sheet](references/frontmatter-cheatsheet.md) - Quick reference for every OKF v0.3 frontmatter key, RFC 3339 timestamp rule, actor format, and conventional Markdown heading.
* [Validator Codes & Consumer Conformance Reference](references/validator-and-consumer-rules.md) - Reference guide to `validate.py` findings (`E*`, `W*`, `I*`) and normative OKF v0.3 consumer behavior.
* [OKF vs. RAG, MCP & Semantic Layers Decision Guide](references/okf-vs-rag-architecture.md) - Architectural patterns for combining OKF bundles with vector search, Model Context Protocol (MCP) servers, OpenAPI, and dbt/Looker.

# NovaPay Live Showcase

* [NovaPay Showcase Directory](showcase/) - A complete miniature SaaS payments slice embedded in this bundle (`Table`, `Metric`, `Attested Computation`, and `Playbook` concepts across all trust and freshness states).

---

© 2026 [enlightened.services](https://enlightened.services). Licensed under CC-BY-4.0.
