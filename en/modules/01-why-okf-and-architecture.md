---
type: Course Module
title: "Lesson 1: Introduction to the Open Knowledge Format (OKF)"
description: Why and how we build an open, reliable knowledge base for people and AI with OKF, including a clear explanation of cat, git clone and every part of an OKF file.
tags: [introduction, basics, english, cat, git-clone, overview]
generated: { by: "antigravity/gemini-4", at: "2026-12-07T19:42:00Z" }
sources:
  - id: okf-spec-v03
    resource: https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md
    title: Open Knowledge Format (OKF) v0.3 Specification
    author: "team:okf-authors"
  - id: coding-kitty-okf-v02
    resource: https://www.youtube.com/watch?v=5IEXF_I-6jw
    title: "Google OKF v0.2: Explained"
    author: "team:coding-kitty"
x-okfcourse-module: "01"
x-okfcourse-duration: "45m"
---

# Lesson 1: Introduction — What are we going to work with, and why?

## Learning objectives

- You can explain what OKF is and which problem it solves.
- You understand what `cat` and `git clone` have to do with open knowledge.
- You recognise the parts of an OKF label.

## Start of the course!

In this course you will learn step by step how to work with the **Open Knowledge Format**, or **OKF** for short.

Before we look at examples or files, first the most important question: **what are we actually doing in this course, and why is this so important right now?**

### What are we going to work with?
We're going to learn how to write down the knowledge within an organisation, team or project—think of working agreements, concepts, table overviews and fixed calculation rules—in one clear, open way. Not in a complicated or expensive system, but in such a way that **both ordinary people and smart AI helpers** (such as ChatGPT, Claude or your own company assistant) can read, trust and jointly maintain that knowledge effortlessly.

### Why are we doing this?
Almost everyone uses some form of AI at work these days. Such an AI can summarise beautifully, write texts and think along, but has one big blind spot: **an AI knows nothing at all about *your* organisation on its own.**

Imagine a recognisable situation on Monday morning. Someone asks:

> *"How many paying customers did we have last month, and what was our revenue?"*

On the company computer there are four files that all look alike:
- `customers`
- `customers_new`
- `customers_old`
- `customers_final`

Which list is the right one? And do people with a free trial month actually count?
An experienced colleague like Sanne from accounting knows that off the top of her head (*"`customers_new` was a little test from 2024, and trial months never count!"*). But if that explanation isn't properly recorded, two things happen:
1. **Is knowledge hidden away in separate programs, intranets or old emails?** Then everyone forgets to update it, your knowledge is locked inside that one program, and an AI helper can't get to it.
2. **Do you put everything in a folder with loose text files and no rules?** That's already much more open, but as soon as both colleagues and AI helpers start adding to and rewriting texts, you can no longer tell from plain text: *who wrote this, has anyone checked it, or is this rule long outdated?*

**The goal of OKF** is to combine the best of both worlds: the simplicity and freedom of ordinary text files in folders, supplemented with a few smart, fixed agreements for reliability.[^okf-spec-v03]

---

## Part 2: The problem behind OKF — from YAML hell to a knowledge graph

> **Video:** watch [Google OKF v0.2: Explained](https://www.youtube.com/watch?v=5IEXF_I-6jw) by Coding Kitty (8 minutes).

Many organisations run into the same problem. Knowledge about systems, metrics and working agreements is scattered across:

- bespoke YAML schemas per tool;
- wikis that were abandoned after three weeks;
- stale code comments;
- the heads of a few senior engineers.

So when an AI agent gets a simple question—*"how do we calculate weekly active users?"*—it first has to piece together a puzzle of loose, incompatible sources. Without fixed agreements, that becomes unreliable.

### Why AI agents can actually do this

Andrej Karpathy pointed out that language models don't get bored, don't forget cross-references, and can touch fifteen files in a single pass. The tedious bookkeeping that makes humans abandon wikis is exactly what an LLM is good at—provided you give it a structured format. OKF formalises this as the **LLM wiki pattern**: an ordinary folder of Markdown files that people and agents can maintain together.

### What OKF changes

- **Plain Markdown + YAML frontmatter.** Readable with `cat`; no SDK, database or vendor required.[^okf-spec-v03]
- **File path = identity.** `sales/tables/orders.md` is the concept; you don't need to invent a separate ID.
- **Normal Markdown links.** Because concepts link to each other, your folder becomes a navigable knowledge graph.
- **Strict conventions.** Fields such as `type`, `title` and `description` let one team's wiki be read by another team's agent without a translation layer.

### The five trust questions

OKF v0.2 introduced five questions answered in the frontmatter. They remain central in v0.3:

| Question | Field or mechanism | Meaning |
| :--- | :--- | :--- |
| **Provenance:** where did this come from? | `sources` | Points to the real source. |
| **Trust:** who checked it? | `generated` / `verified` | AI or human, with timestamp. |
| **Freshness:** is this still true? | `stale_after` | Expiry date. |
| **Lifecycle:** is this the current version? | `status` / `superseded_by` | Active, deprecated or replaced. |
| **Attestation:** was this number actually computed? | `Attested Computation` | Sanctioned recipe plus verification. |

The philosophy shifts from **describing** to **deciding**: an agent reads these signals first and skips untrustworthy or stale concepts before spending expensive tokens on the full text.

### A real-world example

An agent generates `revenue.md` with a revenue figure. The VP of Finance reviews it and adds `verified`. An agent building an executive dashboard filters on human-reviewed concepts—so unreviewed data never reaches the executives. For a dollar figure, `Attested Computation` forces the agent to run the sanctioned query recipe; a deterministic attester checks afterwards that the correct SQL was used and blocks invented tables or joins.[^coding-kitty-okf-v02]

> **Version note:** the video above covers OKF v0.2. This course follows v0.3. The trust signals and the LLM wiki pattern remain; always check the v0.3 specification for exact field names.[^okf-spec-v03]

---

## Part 3: Why does OKF say *"If you can `cat` a file..."* and *"If you can `git clone`..."*?

In OKF's official manual, Google Cloud sums up the underlying idea in one famous English sentence:[^okf-spec-v03]

> *"If you can `cat` a file, you can read OKF. If you can `git clone` a repository, you can ship it."*

What exactly do those two computer terms mean, and **why** did the makers choose this comparison?

### 1. Why `cat`? *(Your knowledge is never locked in)*
On Linux and Mac computers, `cat` is the simplest basic command to let the raw contents of a file roll directly onto your screen—even simpler than Notepad. `cat` understands no markup codes, no Word documents, no Excel sheets and no databases.
* **Try opening a Word file (`.docx`) or database file with `cat`?** Then you see only unreadable characters and computer code; you absolutely need Microsoft Word or that specific database to read your own text back.
* **Open an OKF file with `cat`?** Then your complete text and all the information at the top of the file appear clearly and readably on your screen!

**The deeper idea behind `cat`:** Because OKF consists 100% of ordinary plain text, your knowledge is **never locked in with a software vendor** (*no vendor lock-in*). Every computer program, every text editor, every person and every AI model—now and twenty years from now—can read it without special tools.

### 2. What does `git clone` mean (and why is it there)? *(Sharing with a smart time machine)*
Many people outside the software world know `cat` or ordinary text files, but rightly wonder: **what exactly is `git clone`?**

* **What is Git?** Think of **Git** as a smart, shared project folder (a bit like Dropbox or Google Drive, widely used through sites like GitHub or GitLab) with one superpower: **a built-in time machine and logbook**. Every time someone—a colleague or an AI helper—changes a sentence in a file, Git remembers exactly *which line* changed, *who* did it and *when*. If something goes wrong? You roll it back with one click, and colleagues can calmly review each other's changes before they become final.
* **What does `git clone` do?** The word *clone* literally means *cloning* or *copying*. With the `git clone` command you tell your computer: *"Fetch a complete copy of that whole shared folder onto my own computer."*

**Why does OKF say *"If you can `git clone`, you can ship it"* (*then you can deliver it*)?**
In classic knowledge systems (such as a large corporate wiki or data catalogue), all knowledge is fixed in a central database on a server. If another department or an AI assistant wants to use that knowledge, you have to set up servers, connect passwords and build special connections.
With OKF none of that is needed: **the folder of text files *is* the complete knowledge base.** As soon as you copy that folder—via `git clone`, or just as easily by packing the folder into a **`.zip` file** or putting it on a USB stick!—you have the complete, working knowledge base right in your hands.

> **Honest nuance:** With `cat` and a copy of the folder you can always *open and distribute* any OKF file. To also automatically check whether a text is still fresh or has been approved by a human, you read the **label** at the top of the file with clear rules (or a small check script). That label is exactly what we're looking at now!

---

## Part 4: The label at the top of every knowledge file (every part explained)

First, let's clear up a misunderstanding: **OKF is not a program and not a database.** It is an agreement about how you build ordinary text files and their labels. So you don't need new software; your existing folders, text editor and Git keep working as usual. Only the fixed agreements make your knowledge findable and reliable.

The label may be written by a human, a script or an AI helper. But it is **not a seal of approval**: it records who made the text, where the information comes from and who checked it. So an AI may fill in the label, but never pretend that a human approved the text.

How does OKF ensure that both people and AI systems know whether a text file is trustworthy?

Compare it to a **jar of strawberry jam in the supermarket**. Without a label you only see red jam in glass, but you don't know who made it, what ingredients are in it or when it expires.

That's why every topic in OKF starts with a small **label** between two lines of three dashes (`---`). The label carries fixed English field names (just like on the care label in clothing, so every program worldwide recognises the same words), followed by your information:[^okf-spec-v03]

```yaml
---
type: Concept
title: Monthly Revenue
description: How we calculate our fixed monthly subscription revenue, without free trial months.
status: stable
generated: { by: "ai-helper/version-4", at: "2026-12-01T09:00:00Z" }
verified:  { by: "human:sanne",      at: "2026-12-02T14:30:00Z" }
stale_after: "2027-06-30"
sources:
  - id: admin-handbook
    resource: https://intranet.example.com/administration/revenue-rules
    title: Administration Handbook 2026
---
```

Let's go through **each part of this label** calmly:

### 1. What kind of file is this? (`type`, `title` and `description`)
* **`type` *(the only required field!)*:** Tells in one or two words what kind of knowledge this file contains. Is it a `Concept`, a `Table`, a `Playbook`, or an `Attested Computation`? That way a reader or AI immediately knows what they're looking at.
* **`title` and `description`:** The readable title and one short summary sentence. That one sentence is worth gold: with it a table of contents or AI can see in a flash what the file is about, without having to open ten pages of text first.

### 2. Where does this information come from? (`sources`)
* Under **`sources`** you list which real documents, handbooks or overviews this explanation is based on.
* In the body text you can even use a footnote (such as `[^admin-handbook]`) to point out per sentence which source a statement comes from. That way no statement appears without a source.

### 3. Who wrote it, and who checked it? (`generated` versus `verified`)
This is one of the smartest parts of OKF when you work together with AI:
* **`generated` *(made by)*:** Honestly shows who wrote the current text and when (for example last night by an AI helper, or by a colleague).
* **`verified` *(checked by)*:** Shows who then checked that the content is correct (for example `human:sanne` on 2 December).
* **The built-in safety brake:** Suppose Sanne reviews and approves the file on **2 December**. A week later, on **9 December**, an automatic AI helper fills in a new paragraph; the date under `generated` jumps to 9 December. Every reading program compares the two dates and immediately sees: *the text of 9 December is newer than Sanne's check on 2 December!* Sanne's approval tick therefore automatically stops counting until she reviews the new text again.

### 4. Does this text still apply, and is it still fresh? (`status`, `superseded_by` and `stale_after`)
* **`stale_after` *(expiry date)*:** With this you put a date on the label on which someone should briefly check whether the working agreement still holds. Has that date passed? Then the text is not immediately forbidden, but everyone gets a clear warning: *"Careful, time for a new check!"*
* **`status` and `superseded_by` *(signpost for when something becomes outdated)*:** Is an old calculation rule replaced by a new one? Then don't just throw the old file away (otherwise old links die), but set `status: deprecated` (*outdated*) on the label, together with `superseded_by: /new-explanation.md`. Every reader and every AI is then sent straight to the new agreement, as if by a traffic sign!

### 5. Fixed calculation recipes for important numbers (`Attested Computation`)
For important figures—such as monthly revenue or profit—you **never** want an AI assistant to invent a calculation on the fly.
In OKF you record such an approved calculation in a separate file with `type: Attested Computation`. The AI may not change the sum and may only fill in the requested month number; a small check script then verifies afterwards whether the exact approved recipe was actually used.

---

## Part 5: What does a complete OKF folder look like in practice?

Suppose your knowledge base grows to fifty or a hundred files. How do you keep an overview? Just like in a good **travel guide**:[^okf-spec-v03]

```mermaid
flowchart TD
    Root["Root folder of the knowledge bundle"] --> Index["index.md<br/>(The table of contents up front)"]
    Root --> Log["log.md<br/>(The change log by date)"]
    Root --> Map1["Subfolder: concepts/"]
    Root --> Map2["Subfolder: tables/"]
    Root --> Map3["Subfolder: playbooks/"]

    Map1 --> B1["revenue.md (Current, checked by Sanne)"]
    Map1 --> B2["revenue-old.md (Outdated -> points to revenue.md)"]
    Map2 --> T1["customers.md (Which columns does it contain?)"]

    B1 -- "Clickable reference in the text" --> T1
    B2 -- "Signpost in the label" --> B1
```

1. **The table of contents ([index.md](../index.md)):** Sits at the front of the root folder (and in every subfolder). A human or AI first reads this short table of contents and then opens only the two or three files needed for the question.
2. **The change log ([log.md](../log.md)):** A chronological overview so you can see at a glance which topics have recently been added or declared outdated.
3. **Mutual references form a knowledge network:** Because files point to each other with ordinary clickable links (*"We get the monthly revenue from the overview `customers.md`"*), a coherent web of knowledge arises automatically that you can also view visually as a map in [viz.html](../viz.html).

---

## Part 6: Summary & Quick Check

Let's briefly check whether the main ideas of this first lesson are clear:

1. **Why does OKF mention the `cat` command?**
   *Because `cat` can only show unformatted plain text. That proves that OKF files are never locked inside a special computer program and can be read directly by every person and every AI.*
2. **What is meant by `git clone`?**
   *Git is a shared project folder with version history, and `git clone` means: fetch one complete copy of that whole folder onto your own computer (though you can just as easily share an OKF folder as an ordinary `.zip` file).*
3. **Why does Sanne's approval tick automatically lapse when an AI updates the text later?**
   *Because the modification date under `generated` then becomes newer than Sanne's check date under `verified`—so everyone immediately sees that Sanne has not yet reviewed the latest change.*

### What are we going to do in the next lessons?
Now that the big picture and the *why* are clear, in [Module 2](02-bundles-concepts-and-frontmatter.md) we'll take a close look at how to build such a label and such a table of contents (`index.md` and `log.md`) yourself, without errors!


## What you can do now

- You know that OKF is not a program or database, but an agreement about text files.
- You can name the most important label fields.
- You understand why a later AI edit can invalidate a human review.

[^okf-spec-v03]: Open Knowledge Format (OKF) v0.3 Specification
[^coding-kitty-okf-v02]: Coding Kitty, *Google OKF v0.2: Explained*, YouTube, https://www.youtube.com/watch?v=5IEXF_I-6jw.
