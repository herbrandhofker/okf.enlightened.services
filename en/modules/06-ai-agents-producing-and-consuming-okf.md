---
type: Course Module
title: "Lesson 6: An AI agent that reads knowledge and adds to it properly"
description: How to get an AI agent to search narrowly and purposefully, what it should do when two sources contradict each other, and how it adds new knowledge without inventing facts.
tags: [ai-agents, search, conflicts, adding-knowledge, mcp, english]
generated: { by: "opencode/deepseek-flash", at: "2026-12-07T21:25:00Z" }
sources:
  - id: okf-spec-v03
    resource: https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md
    title: Open Knowledge Format (OKF) v0.3 Specification
    author: "team:okf-authors"
  - id: okf-skills
    resource: https://github.com/open-knowledge-format/open-knowledge-format/tree/main/skills
    title: Official OKF Agent Skills (okf-generate and okf-consume)
    author: "team:okf-authors"
x-okfcourse-module: "06"
x-okfcourse-duration: "50m"
---

# Lesson 6: An AI agent that reads knowledge and adds to it properly

## Learning objectives

- You can make an AI agent read with focus.
- You know how to steer an agent with instructions, tools and validation.
- You can resolve conflicts and enrich knowledge carefully.

In short: an agent must **read sparingly, answer honestly and add knowledge carefully**.

## What this lesson is about

A knowledge base only becomes useful once an AI agent handles it sensibly. That means three things:

1. **Read sparingly.** Don't cram all three hundred files into the prompt at once; search with focus instead.
2. **Answer honestly.** Say what it knows, where that came from, and what it does *not* know.
3. **Write carefully.** Add knowledge without inventing facts or overwriting someone else's work.

This lesson shows you how to do that. The technical details are in the spec; here it's all about the habits that make the difference.

---

## Part 1: Never read everything at once

Imagine asking a new colleague: *"What's our revenue?"* And he immediately gets all 300 of the company's folders and files dumped on his desk. He gets lost. An AI does the same.

That's why a good agent works in three steps:

1. **Pick the right bundle.** Read the short description at the top of the `index.md` of each candidate. One sentence is enough to know whether this is the right knowledge base.
2. **Narrow the search space.** Browse the table of contents, or have a scanning tool read only the labels—not the full text. Search wide enough that you also find outdated or competing definitions.
3. **Open only what you need.** Read the two or three relevant files, follow their links to tables or computations, and then build the answer.

That's called **progressive disclosure**: you open one more layer at a time, only when it's needed. It saves tokens, but more importantly, the AI doesn't get distracted by irrelevant information.

### What a good answer includes

An agent that takes its work seriously also mentions:

- **Which knowledge it used**, along with the status: is it stable or outdated, has a human reviewed it or not, and has a computation been checked?
- **Where the claims come from**, with the title and link of each source.
- **What it doesn't know**, when the question partly falls outside the knowledge base. Then it says so honestly instead of making something up.

---

## Part 2: What if two sources contradict each other?

In a large organisation it happens: one department states the revenue one way, the other another way. Which definition wins?

A good agent doesn't choose on gut feeling, but follows four fixed steps. The first step where the two differ decides:

| Step | What it looks at | Wins | Loses |
| :---: | :--- | :--- | :--- |
| **1** | Is the knowledge still in use? | `stable` or `draft` | `deprecated` or another outdated status |
| **2** | How well has it been reviewed? | `human-reviewed` > `machine-confirmed` > `unverified` | Lower trust level |
| **3** | Is the knowledge still fresh? | Not outdated | Past `stale_after` |
| **4** | Which is more recent? | Newer `generated.at` | Older or missing date |

And then the most important rule: **don't hide the conflict.** The agent answers with the winning definition, but also mentions that another version existed and why it didn't win. That way the user can always judge for themselves whether the answer is right.

---

## Part 3: Adding new knowledge without inventing anything

Suppose you have a data warehouse with two hundred tables. You don't want someone writing two hundred descriptions by hand. An agent can help—but only with clear rules.

The proven approach is **two rounds**:

1. **Round 1: the facts.** The agent reads the technical source: which columns does a table have, what type are they, where does the table live? It produces a first, bare description. No fancy stories, only what's certain.
2. **Round 2: the explanation.** The agent reads a limited list of approved documents—not the whole internet. Where it finds something useful, it expands the description and records which source it came from. Anything irrelevant, it skips.

After that it validates the bundle and updates the table of contents and the change log.

### Six rules every writing agent must follow

1. **Invent nothing.** Write only what a traceable source supports. No made-up columns, owners, links or check dates.
2. **Name your source.** Every claim that comes from a document gets a source and a footnote.
3. **Be honest about who wrote it.** Put your own name and timestamp in `generated`. Only update that date when the meaning changes—not for a space or a link fix.
4. **Never invent an approval.** An agent never adds a `verified` line itself, and never infers a person's name from the computer settings.
5. **Never invent a computation.** Copy approved SQL verbatim from a checked file. Is a query not reviewed yet? Then store it as an ordinary reference with `status: draft`, not as an `Attested Computation`.
6. **Leave other people's work alone.** Existing `x-` fields, old approvals, the frontmatter of the main `index.md` and human-written text stay untouched.

These rules are not a formality. They keep a knowledge base from slowly filling up with convincingly worded untruths.

---

## Part 4: Making knowledge available to other tools

Sometimes an AI agent can't reach your Git folder. Then you can put the knowledge base behind a small counter, as it were: an **MCP server** (Model Context Protocol). It gives other tools exactly three capabilities:

- **Search** the labels, for example by type, tag or keyword.
- **Read one concept**, safely within the bundle, with its status and freshness included.
- **Run a computation** with the agreed input, after which validation is mandatory.

An agent doesn't need more than that. And because the counter is read-only, a wrong question can never ruin your entire knowledge base.

Many programming environments can also install the official OKF helpers directly. That saves work, but the habits above remain more important than the tool.

---

## Further reading

- Want to see the architectures side by side? Read the [guide to OKF, RAG and MCP](../references/okf-vs-rag-architecture.md).
- Ready for the final part? Go to [Lesson 7: checking, cleaning up and automated monitoring](07-validation-tooling-and-knowledge-ci.md).


## What you can do now

- You can explain why an agent must read sparingly.
- You know the four steps for resolving conflicts.
- You know that a writing agent may only use approved sources.

[^okf-spec-v03]: Open Knowledge Format (OKF) v0.3 Specification
[^okf-skills]: Official OKF Agent Skills (okf-generate and okf-consume)
