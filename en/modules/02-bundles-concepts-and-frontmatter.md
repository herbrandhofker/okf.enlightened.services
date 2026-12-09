---
type: Course Module
title: "Lesson 2: Bundles, concepts and the label at the top"
description: How to organise an OKF folder clearly, which files count, what sits at the top of every knowledge file, and how index.md and log.md help you find your way.
tags: [bundle-structure, frontmatter, index-md, log-md, english]
generated: { by: "opencode/deepseek-flash", at: "2026-12-07T21:05:00Z" }
sources:
  - id: okf-spec-v03
    resource: https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md
    title: Open Knowledge Format (OKF) v0.3 Specification
    author: "team:okf-authors"
x-okfcourse-module: "02"
x-okfcourse-duration: "45m"
---

# Lesson 2: Bundles, concepts and the label at the top

## Learning objectives

- You can set up a knowledge base with folders, `index.md` and `log.md`.
- You recognise which files are concepts and which are not.
- You can write a valid YAML label and avoid classic mistakes.

## What this lesson is about

In Lesson 1 you saw what an OKF file looks like: an ordinary text file with a label at the top. Now we look at the folder around it.

After this lesson you will know:

1. Which files in an OKF folder are **knowledge** and which are not.
2. What sits at the top of a knowledge file, and why that matters so much.
3. How an `index.md` and a `log.md` keep things clear, even when you have a hundred files.

---

## The folder structure

A bundle is an ordinary folder with subfolders. The root folder is the bundle; the knowledge files inside it are concepts. The name `knowledge-base/` is just an example—you can pick your own. It might look like this:

```text
knowledge-base/
├── index.md                          # table of contents for the whole bundle
├── log.md                            # change log
├── tables/
│   ├── index.md                      # table of contents for this subfolder
│   └── customer-subscriptions.md     # one concept (table)
├── metrics/
│   ├── index.md
│   └── monthly-revenue.md            # one concept (metric)
└── playbooks/
    ├── index.md
    └── new-customer-signup.md        # one concept (playbook)
```

- **The root folder** is the bundle (in this example `knowledge-base/`). Everything inside it belongs to your knowledge base.
- **The subfolders** group knowledge by topic, for example `tables/`, `metrics/` and `playbooks/`.
- **The knowledge files** are the `.md` files with a label, such as `customer-subscriptions.md`. Each knowledge file is one concept about one topic.
- **An `index.md`** is the table of contents for a folder. In the root folder it is strongly recommended; in a subfolder it is optional. It has no label of its own.
- **A `log.md`** is the change log of a folder: what changed and when. That is not required either.
- **You choose the folder names yourself.** There is no mandatory layout, but keep it calm: three to five recognisable top-level folders is usually enough.

The structure is **hierarchical**: a subfolder may have subfolders of its own. The same rules apply at every level—an `index.md` as the table of contents and the knowledge files as concepts. Keep it manageable though: two or three levels is usually enough.

You can also go deeper:

```text
knowledge-base/
├── index.md
├── customers/
│   ├── index.md
│   ├── consumer/
│   │   ├── index.md
│   │   └── subscriptions.md
│   └── business/
│       ├── index.md
│       └── contracts.md
└── log.md
```

The rule stays the same at every level: an `index.md` as the table of contents, and the `.md` files with a label as concepts.

### What goes in which subfolder?

The names above are examples. You choose the folders that fit your topic. In this course we use:

| Subfolder | Example `type` | What goes in it? | Example |
| :--- | :--- | :--- | :--- |
| `tables/` | `Table` | Definitions of tables and datasets: which columns, which type, where the data comes from. | `customer-subscriptions.md` |
| `metrics/` | `Metric` | Definitions and computations of KPIs (key performance indicators): what does the measure mean, how do you calculate it? | `monthly-revenue.md` |
| `playbooks/` | `Playbook` | Fixed procedures or processes: step by step what you do for a recurring task. | `new-customer-signup.md` |

A **process** is the whole of the steps; a **playbook** is the described route through it. In OKF the `type` is free: you can use `Playbook`, `Process` or `Procedure`. Pick one term and keep it consistent.

> **What is a KPI?** KPI stands for *Key Performance Indicator*: a measurable number that shows how well you are doing against a goal. Examples: monthly revenue, churn rate, customer satisfaction. Not every number is a KPI—only the numbers you deliberately track because they matter to your goal.

> **Are `Table`, `Metric` and `Playbook` reserved words?** No. OKF has **no fixed list of types**. You may use `Table`, `Dataset`, `Metric`, `KPI`, `Playbook`, `Process` or something else. Only the file names `index.md` and `log.md` are reserved—not the value of `type`. Do pick one set of terms and use it everywhere, otherwise a tool cannot filter reliably. See also the [glossary](../references/glossary.md) for the fixed meaning of these terms.
> The showcase uses the English names (`Table`, `Metric`, `Playbook`); the Dutch edition of these lessons uses the Dutch ones (`Tabel`, `Metriek`, `Stappenplan`).

> **One exception:** `Attested Computation` is not a free name. That type has a fixed meaning in OKF: it comes with a `runtime`, `executor` and `attester` (see Lesson 5).

Other layouts are allowed too—think of `people/`, `dossiers/`, `sources/` or `policy/`. The most important thing is that the names are predictable and that you keep one kind of knowledge per folder.

> **A bundle inside a bundle?** Physically it is possible, but OKF sees it as **one tree**. The `index.md` of the inner bundle is then a subfolder index and may not have a label (`E004`). Paths that start with `/` refer to the **outer** bundle. Still want to include the inner folder? Then remove **only the label from the inner `index.md`**—the concepts below it keep their label. Want to keep the inner bundle standalone? Put it **next to** the other bundle instead of inside it.

A bundle may be the root folder of a project of its own, but it can also live inside a zip file or deep inside a larger project.

The bundle contains only the knowledge cards. Your source data—emails, dossiers, PDFs—stays outside it, exactly as you saw in the introduction.

---

## The basics: four words you keep coming across

Now that you have seen the folder, four terms are useful—from small to large:

- **Markdown (`.md`)** — Ordinary plain text with simple formatting. A hash `#` makes a heading, a dash `-` makes a list, and `[text](link)` makes a link. You do not need Word or PDF; every editor and every AI can read it. **Why Markdown?** Because it works everywhere, needs no expensive program or license, and lets you see exactly which line changed.
- **Concept** — One knowledge file about one topic, with a label at the top. For example a table, a metric, a person or a playbook. Several concepts together make up the bundle.
- **Bundle** — All concepts together in one folder, with subfolders, `index.md` and `log.md`. You can copy that folder, send it as a zip or put it on a shared drive. The name says it all: a package that you copy or share as a whole.
- **The label (YAML / frontmatter)** — The label at the top of a concept, between two lines of three dashes (`---`). It consists of lines such as `type: Table` and `title: Customer subscriptions`. The ordinary text below it is the content. The technical name for this label is **frontmatter**; in this course we mostly just say "label".

**Why a label?** Without a label you have to read the whole text to know what a file is, where it came from and whether it is still correct. With the label, a human or a program sees that at a glance. Tools can also filter on it quickly—without opening the text. That way you find all tables, all outdated topics or all knowledge that a human has checked in seconds.

A small example makes it concrete:

```markdown
---
type: Table
title: Customer subscriptions
description: One row per subscription of a customer.
---

# Schema
This is where the explanation of the columns goes.
```

The block between the dashes is the **label**. The text below it is the **content**. This file is one **concept** in the **bundle** `knowledge-base/`.

## Three simple examples

**Example 1 — a table:**

```markdown
---
type: Table
title: Customer subscriptions
description: One row per subscription of a customer.
---

# Schema

| Column | Meaning |
| :--- | :--- |
| customer_id | Unique customer |
| amount | Monthly amount in euros |
```

**Example 2 — a metric:**

```markdown
---
type: Metric
title: Monthly revenue
description: The revenue of all active subscriptions in one month.
---

# Definition

The monthly revenue is the total of the monthly amounts
of all active subscriptions.

# Computation

Add up the monthly amounts. Free trial months do not count.
```

**Example 3 — a playbook:**

```markdown
---
type: Playbook
title: Register a new customer
description: The fixed steps for entering a new customer.
---

# Steps

1. Check the customer's details.
2. Create the customer in the system.
3. Send the welcome email.
```

In all three files:

- **Between the dashes** is the label: `type`, `title` and `description`.
- **Below it** is the content: the table, the metric or the playbook.
- The file is just **Markdown** (`.md`); the label is a **YAML block** inside that file.

## What is YAML?

YAML is a simple way to write down data. You always write `key: value`:

```yaml
type: Table
title: Customer subscriptions
description: One row per subscription of a customer.
```

- Left of the colon is the **key** (`type`), right is the **value** (`Table`).
- With dashes you make a list:

```yaml
tags:
  - invoicing
  - subscriptions
```

- With indentation (two spaces) you indicate what belongs together:

```yaml
sources:
  - id: handbook
    title: Administration Handbook
```

YAML is just a **way of writing things down**. It does not know what `type` or `title` means; OKF agrees which keys count. You do not have to learn YAML as a programming language—you only need to recognise the `key: value` pattern.

> **Note:** YAML is not a file extension. It is the **notation** of the label. That label sits inside the `.md` file, between the dashes. So you do not need a separate `.yaml` file.

You can keep the three levels apart:

| Question | Answer |
| :--- | :--- |
| **What is the file?** | A Markdown file: for example `customer-subscriptions.md`. |
| **What is the block at the top?** | The label (technically: frontmatter) with `type`, `title` and `description`. |
| **In which language is that block written?** | YAML: the lines with `key: value`. |
| **So should the extension be `.yaml`?** | No. The extension applies to the whole file. Only a small block at the top is YAML; the rest is Markdown. |

Compare it to a letter in an envelope: the envelope is the file (`.md`), the address on the envelope is the label (frontmatter), and the letter itself is the content (Markdown). You would not call the envelope an "address file" either, would you?

## Which file counts?

> **What is an OKF reader?** A program or AI assistant that reads a bundle—for example a search assistant, a dashboard or a validation program. In the OKF specification such a reader is called a *consumer*. It writes nothing; it reads and uses the knowledge.

The nice thing is: you do not have to clear out an existing project first. Between your knowledge files you may simply have a `README.md`, a `CONTRIBUTING.md` or an `AGENTS.md`. They have no label at the top, so OKF neatly skips them. They do not get in the way.

You can compare it to a moving box on which you have written what is inside. Not everything in the box is the same: some things are items, some are an inventory list, and some are just packing material.

This is how OKF looks at a folder:

| Kind of file | Does it count as knowledge? | Example |
| :--- | :--- | :--- |
| **Concept** | Yes | A file with a `type` at the top, such as a table, metric or playbook. |
| **Fixed file** | No, it has a role of its own | `index.md` (table of contents) and `log.md` (change log). |
| **Plain Markdown** | No, it is skipped | A `README.md` without a label. |
| **Helper file** | No, but you can link to it | A script, a SQL file or an image. |
| **Hidden folder** | No | A system folder or a temporary working folder. |

So one rule decides everything: **is there a valid label with a `type` at the top?** If yes, it is a concept. If no, it is something else—and that is fine.

> **For the technical reader:** a validator reports a Markdown file without a label as warning `W120`. That is not an error; it is a reminder.

---

## The label: the writing rules

Do you remember the jar of jam from Lesson 1? At the top of every knowledge file there is such a label. In OKF we call that the **label** (technically: frontmatter): a small block between two lines of three dashes.

```markdown
---
type: Table
title: Customer subscriptions
description: One row per subscription of a customer, with subscription type and monthly amount.
tags: [invoicing, subscriptions]
---

# Schema
This is where the explanation of the columns goes.
```

So between the dashes there are a few fixed agreements. The most important are:

- **`type`** — What kind of knowledge is this? A `Table`, a `Metric`, a `Playbook`? This is the only required field.
- **`title`** — The title that people get to see.
- **`description`** — One short sentence that sums up what it is about. Every table of contents and every search system relies on this.
- **`tags`** — A few keywords, so you can also group knowledge across folders.

### A few simple writing rules

You do not have to be a YAML expert. Remember these four things:

1. **Start on line 1 with `---`** and close the block with another line of `---`.
2. **Use `key: value`**, not all kinds of exotic characters.
3. **Put doubtful values in quotes.** For example `okf_version: "0.3"` or a title with a colon: `title: "Outage: webhooks are falling behind"`.
4. **Put `tags` between square brackets:** `tags: [invoicing, mrr]`. Not as loose text with commas.

You do not need more for normal use. The full rules are in the [cheat sheet](../references/frontmatter-cheatsheet.md).

> **For the technical reader:** duplicate keys and a wrongly typed `tags` produce `E007` and `W110` respectively in `validate.py`.

### Extra fields for your own organisation

Sometimes you want to record something that applies only to you, such as a cost center or an internal service name. That is allowed. Always put `x-` in front of it, for example:

```yaml
x-novapay-department: finance
x-okfcourse-duration: "45m"
```

That `x-` ensures you never collide with a future official agreement.

---

## The text below the label

Below the dashes you write ordinary Markdown: headings, lists, tables, links and code blocks. Nothing special there.

Three headings do have a fixed meaning within OKF. You are not required to use them, but they do help a reader:

- **`# Schema`** — which columns or fields does this table or dataset have?
- **`# Examples`** — a few concrete examples.
- **`# Computation`** — the code of a sanctioned computation (that is what Lesson 5 is about).

Beyond that, avoid home-made HTML blocks or special add-ons from a single program. Ordinary Markdown works everywhere; special tricks often work in only one place.

---

## The two fixed files: index.md and log.md

Every folder may contain two special files. They are not knowledge, but they help you enormously with keeping an overview. The `index.md` in the root folder is strongly recommended—the validator warns `W125` when it is missing. In subfolders an `index.md` is optional.

### `index.md`: the table of contents

Imagine giving an AI all five hundred files of your knowledge base in one go. That is far too much. That is why OKF works with a table of contents:

1. The AI first reads the `index.md` of the root folder.
2. In it, it sees which subfolders there are.
3. It opens only the subfolder that matches the question.
4. And there it finally reads the two or three knowledge files that are needed.

That keeps things clear, even as your knowledge base grows.

The `index.md` in the **root folder** may have some information about the whole bundle at the top:

```markdown
---
okf_version: "0.3"
title: NovaPay Analytics Knowledge Bundle
description: Tables, revenue metrics and sanctioned computations for NovaPay.
license: CC-BY-4.0
---

# Tables

* [Customer subscriptions](tables/subscriptions.md) - One row per subscription of a customer.
```

The `index.md` in a **subfolder** has no label at the top. Otherwise OKF thinks it is a knowledge file, and it is not. Compare the [index.md](../index.md) in the root folder with [modules/index.md](index.md) for that matter.

### `log.md`: the change log

A `log.md` tells in plain language what has changed: which knowledge is new, what is outdated, and when.

```markdown
# Change log

## 2026-12-07
* **Outdated**: Old gross MRR replaced by Normalized MRR.
* **New**: Documentation about payment webhooks added.

## 2026-11-20
* **Start**: The knowledge bundle has been set up.
```

Three simple agreements:

1. No label at the top.
2. You write dates as `2026-12-07`.
3. The newest date goes at the top.

> **For the technical reader:** a label in `log.md` gives `E006`, a wrong date gives `E005`, and out-of-order dates give `W118`.

---

## Common YAML mistakes (for when you want to go deeper)

You mainly run into these mistakes when you write YAML by hand:

1. **A version number as a number.** `okf_version: 0.3` is read as a number. Write `okf_version: "0.3"`.
2. **Tags as one piece of text.** `tags: invoicing, subscriptions` is one tag with a comma. Write `tags: [invoicing, subscriptions]`.
3. **The same key twice.** YAML then silently takes the last value. Use every key only once.

---

## Small exercise

1. Open the [cheat sheet](../references/frontmatter-cheatsheet.md) and look at which fields you can use.
2. Run `python3 references/scripts/scan.py . --type "Course Module"`. Do you see that the title and description come from the label, without having to read the whole text?
3. Done practising? Continue to [Lesson 3: connecting your knowledge](03-graphs-links-and-path-resolution.md).


## What you can do now

- You can explain the anatomy of a bundle.
- You know that only a `.md` file with a non-empty `type` is a concept.
- You can recognise `index.md`, `log.md` and common YAML mistakes.

[^okf-spec-v03]: Open Knowledge Format (OKF) v0.3 Specification
