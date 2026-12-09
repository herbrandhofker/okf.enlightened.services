---
type: Reference
title: Glossary
description: Consistent definitions of the terms used throughout the OKF course.
tags: [glossary, terminology, reference]
generated: { by: "antigravity/gemini-4", at: "2026-12-09T12:00:00Z" }
sources:
  - id: okf-spec-v03
    resource: https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md
    title: Open Knowledge Format (OKF) v0.3 Specification
    author: "team:okf-authors"
---

# Glossary

This page fixes the meaning of terms that recur throughout the course. That keeps the same word from drifting between lessons.

| Term | Meaning |
| :--- | :--- |
| **Knowledge base** | The folder of knowledge you share with people and AI. In the examples that folder is called `knowledge-base/`. |
| **Bundle** | The technical OKF name for that same folder: one tree with concepts, subfolders, `index.md` and `log.md`. In explanations we usually say “knowledge base”; in specifications and validation we say “bundle”. |
| **Concept** | One Markdown file with a non-empty `type` in its label. One concept covers one topic. |
| **Label** | The block between two lines of three dashes (`---`) at the top of a concept. The technical name is *frontmatter*. In the course we mostly say “label”. |
| **Index** | `index.md`, the table of contents of a folder. Only the root index has a label; an index in a subfolder does not. |
| **Log** | `log.md`, the change log of the folder. It never has a label and uses date headings from newest to oldest. |
| **Reader** | A program or AI that reads a knowledge base. The OKF specification calls this a *consumer*. |
| **AI helper** | An assistant you chat with, such as ChatGPT or Claude. It reads and writes along, but does not act autonomously. |
| **AI agent** | A more autonomous system that takes steps itself: reading, choosing, running a computation and writing back. |
| **Source** | The place the information originally comes from: a document, dashboard, database or email. |
| **Trust tier** | The trust level a reader derives from sources and verifications: `unverified`, `machine-confirmed` or `human-reviewed`. |
| **Tabel / Table** | A description of a table or dataset: columns, types and origin. The Dutch lessons use “tabel”; the showcase uses the type value `Table`. |
| **Metriek / Metric** | A measurable number with a definition and computation. The Dutch lessons use “metriek”; the showcase uses `Metric`. |
| **Stappenplan / Playbook** | A fixed procedure for a recurring task. The Dutch lessons use “stappenplan”; the showcase uses `Playbook`. |
| **Rekenrecept / Attested Computation** | An approved computation that an AI may not invent itself. The fixed OKF type value is `Attested Computation`. |

Found a term that is missing or used differently? Mention it and we will keep this list current.
