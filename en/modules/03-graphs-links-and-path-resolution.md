---
type: Course Module
title: "Lesson 3: Connecting your knowledge"
description: How ordinary links in your text and references at the top of a file together make a knowledge network, how to read paths and why you should never look outside your own folder.
tags: [knowledge-graph, links, paths, security, english]
generated: { by: "opencode/deepseek-flash", at: "2026-12-07T21:10:00Z" }
sources:
  - id: okf-spec-v03
    resource: https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md
    title: Open Knowledge Format (OKF) v0.3 Specification
    author: "team:okf-authors"
x-okfcourse-module: "03"
x-okfcourse-duration: "40m"
---

# Lesson 3: Connecting your knowledge

## Learning objectives

- You can connect knowledge with ordinary Markdown links.
- You understand external, absolute and relative paths.
- You recognise the security boundary of the bundle root.

## What this lesson is about

Loose knowledge files are like loose chapters from a book. Only when they refer to each other does a story emerge.

After this lesson you will know:

1. How to make a knowledge network with ordinary links.
2. How to read references that start with `/` or that are relative.
3. Why a link to a file that has not been written yet is not a disaster.
4. Why you should never let an AI read outside your own folder just like that.

---

## Part 1: A folder is not yet a knowledge network

Knowledge rarely fits neatly into one tree structure. A table with subscriptions belongs in the `tables/` folder, but in terms of content it also belongs with customers, with the revenue metric and with the playbook for payment problems.

OKF lets those two things exist side by side:[^okf-spec-v03]

- **The folder tree** says where a file is.
- **The links** say how knowledge hangs together.

So a table can live in `tables/` and at the same time link to a metric in `metrics/` and to a playbook in `playbooks/`. Together all those links form a **knowledge graph**: a map of topics that point at each other.

Metaphorically you could call this the **shared memory of the company**—the "brain" in which the knowledge is stored. Important distinction: people and AI do the thinking; OKF stores and connects the knowledge.

An **OKF link** is nothing special: it is an **ordinary Markdown link** to another file in the bundle, such as `[Customer subscriptions](../tables/subscriptions.md)`. The link text is for humans; the path between the parentheses points to the file. The sentence around it tells why the two topics belong together.

There are two ways to make such a connection:

1. **An ordinary link in the text**, for example: *"We get the revenue from [the subscriptions table](../showcase/tables/subscriptions.md)."*
2. **A reference at the top of the file**, for example in `superseded_by` (which newer file replaces this one) or in `sources` (where the information comes from).

That is all there is to it. No separate link language, no required labels such as "depends on" or "is part of". The sentence around the link tells you what is intended.

### Why not `[[wikilinks]]`?

Programs such as Obsidian use `[[subscriptions]]`. That is short, but it only works well inside that one program.

OKF therefore uses ordinary Markdown links: `[Customer subscriptions](../tables/subscriptions.md)`. Those work on GitHub, in GitLab, in any text editor and in any AI environment. And they stay unambiguous when two departments both have a file called `users.md`.

---

## Part 2: How do you read a reference?

You come across three kinds of references. You only have to look at the beginning:

| Start of the reference | What it means | Example |
| :--- | :--- | :--- |
| `https:`, `s3:`, `bigquery:` | **External.** Somewhere on the internet or in another service. OKF never reads this from your own disk. | `https://wiki.novapay.example/revenue-rules` |
| `/` | **From the root folder of the bundle.** So not from the root folder of your computer. | `/showcase/computations/monthly-recurring-revenue.md` |
| Anything else | **Relative.** From the folder that contains the file with the link. | `../tables/subscriptions.md` |

A handy habit:

- **In body text you use relative links.** Those also work if someone views your bundle on GitHub or places it in a larger project.
- **At the top of a file you are better off with a `/` path.** Then it is immediately clear that you mean from the root folder of the bundle, however deep the file sits.

> **Note:** in older OKF versions (v0.2) a path without `/` was still read from the bundle folder. In v0.3 that has changed: without `/`, the folder of the file itself counts. When migrating old bundles this is a common mistake.

---

## Part 3: Spaces, capitals and broken links

A few small habits prevent a lot of misery:

- **Do not use spaces in file names.** Call a file `sales-metrics.md` instead of `sales metrics.md`. Lowercase and dashes work best everywhere.
- **Watch the capitals.** `Tables/Orders.md` and `tables/orders.md` are two different files. Never create two files that differ only in capitals.
- **A link with a jump is handy.** `[MRR exclusions](../metrics/mrr.md#exclusions)` takes the reader straight to the right heading.

### A link to something that does not exist yet

Suppose: you write in a table that the shipping details are in `shipments.md`, but that file has not been written yet. Is your bundle broken now?

**No.** In a living knowledge base such a link is actually useful: it marks a gap you want to fill later. A reader skips over it; a validator only warns so that you do not overlook a real typo.

---

## Part 4: Never read outside your own folder

AI agents often receive knowledge bundles from other teams or organisations. You cannot trust those blindly.

Suppose that somewhere in a file it says:

```yaml
computation: ../../../../etc/passwd
```

Then that reference points to an important system file outside the bundle. A good OKF reader **refuses** that. It treats such a path as "external" and never reads it from your computer.

The same applies to shortcuts (symbolic links) that point outside the bundle. Those are not followed.

This is not a detail for security experts. As soon as you read in a bundle from someone else, this is the difference between "reading knowledge" and "accidentally opening up your whole disk".

---

## Part 5: Where do you keep scripts and helper files?

Sometimes your knowledge comes with a script, a SQL file or a copy of a policy document. For that OKF uses the agreed folder **`references/`**.

That is not a special folder: a knowledge file in `references/` with a `type` is just a concept, like the [cheat sheet](../references/frontmatter-cheatsheet.md). And a script without `.md`, such as [sqlite_sql_attester.py](/references/attesters/sqlite_sql_attester.py), is a helper file.

By putting everything supportive under `references/`, your domain folders `tables/`, `metrics/` and `playbooks/` stay nicely organised.

---

## Quick check

1. A file is in `bundles/finance/metrics/gross-margin.md`. Which file does `superseded_by: net-margin.md` point to, and which file does `superseded_by: /metrics/net-margin.md` point to?
   *(Answer: both point to `bundles/finance/metrics/net-margin.md`. The first from the folder of the file itself, the second from the root folder of the bundle.)*
2. Why does OKF use ordinary Markdown links instead of `[[wikilinks]]`?
   *(Because ordinary links work everywhere and do not depend on one program or on unique file names.)*
3. Run `python3 references/scripts/visualize_bundle.py . --out viz.html` and look at the map of this course.


## What you can do now

- You know that links and label references together form a knowledge network.
- You can apply the three path rules.
- You know that a reader must never read outside the bundle root.

[^okf-spec-v03]: Open Knowledge Format (OKF) v0.3 Specification
