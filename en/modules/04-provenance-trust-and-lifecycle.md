---
type: Course Module
title: "Lesson 4: Where does the knowledge come from — and can it still be trusted?"
description: How you record sources, who wrote and reviewed something, when knowledge is outdated, and how you replace old knowledge cleanly without breaking links.
tags: [sources, reliability, lifecycle, outdated, english]
generated: { by: "opencode/deepseek-flash", at: "2026-12-07T21:15:00Z" }
sources:
  - id: okf-spec-v03
    resource: https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md
    title: Open Knowledge Format (OKF) v0.3 Specification
    author: "team:okf-authors"
x-okfcourse-module: "04"
x-okfcourse-duration: "45m"
---

# Lesson 4: Where does the knowledge come from — and can it still be trusted?

## Learning objectives

- You can record sources, verifications and trust tiers.
- You understand how a later AI edit invalidates a human review.
- You can mark and replace outdated knowledge.

In short, this lesson is about **trust**: where does the information come from, who wrote and checked it, how much confidence can you have in it, and is it still up to date?

## What this lesson covers

A knowledge base only becomes valuable when you can see:

- **Where** a statement comes from.
- **Who** wrote the text.
- **Whether** someone reviewed the text.
- **Whether** the text might be outdated.

That sounds like a lot of work, but OKF actually makes it easy: you record it once at the top of the file, and any program can check it afterwards.

A **statement** is a sentence that asserts something, for example: *"Revenue was € 14,850."* Not every statement is automatically a fact; that's why you record where it comes from.

---

## Part 1: Recording sources

Ask yourself: if an AI summarises a table tomorrow, where did it get that information? Without sources, there's no way to tell.

A **source** is the place where the information originally comes from: a policy document, a dashboard, a database or an email. It is not the OKF file itself—that only points to the source.

That's why you put a list of **sources** at the top of the file:

```yaml
sources:
  - id: revenue-policy
    resource: https://wiki.novapay.example/finance/revenue-rules
    title: NovaPay Revenue Policy v4
    author: "team:finance"
  - id: mrr-dashboard
    resource: https://bi.novapay.example/dashboards/mrr
    title: Executive dashboard MRR
    author: "team:revops"
    usage_count: 4200
```

Each source has a short **`id`** (a name you choose yourself), a **`resource`** (where the source lives) and a **`title`** (what the source is called). Sometimes you add **`author`**, how often the source has been used (**`usage_count`**) or when it was last modified (**`last_modified`**).

Why those extra details? Because they let you see whether a source is still current. A dashboard that is viewed thousands of times a month is probably more current than a spreadsheet nobody opens anymore.

> **Important:** OKF never stores a number like "reliability: 87%". Such a number means nothing and goes out of date immediately. Instead, OKF stores **facts**: who created the source, how often it is used and when it changed.

### Which sentence comes from which source?

You can even indicate per sentence where the information comes from:

```markdown
The normalized MRR excludes one-off onboarding costs and VAT,[^revenue-policy] and matches the figure on the management dashboard.[^mrr-dashboard]


## What you can do now

- You can explain why provenance and verification determine trust.
- You know how `generated`, `verified` and dates work together.
- You can apply `status`, `superseded_by` and `stale_after`.

[^revenue-policy]: NovaPay Revenue Policy v4
[^mrr-dashboard]: Executive dashboard MRR
```

Use the **`id`** of the source for this, not a number like `[^1]`. Why? Because an AI regularly rewrites texts and moves sources around. A number then suddenly points to the wrong source; a fixed name keeps working.

---

## Part 2: Who wrote it, and who reviewed it?

This is the heart of trust in OKF. A file keeps two things separate:

- **`generated`** — who created the current text, and when.
- **`verified`** — who afterwards checked that the text is correct.

```yaml
generated: { by: "ai-helper/version-4", at: "2026-11-20T14:00:00Z" }
verified:
  - { by: "process:nightly-check", at: "2026-11-21T02:00:00Z" }
  - { by: "human:alice", at: "2026-11-22T09:30:00Z" }
```

Behind `by` you always state **who** did it, in a fixed form:

| Form | Meaning | Example |
| :--- | :--- | :--- |
| `human:name` | A real person | `human:alice` |
| `team:name` | A team | `team:finance` |
| `process:name` | An automatic check | `process:nightly-check` |
| `tool/version` | An AI helper or script | `ai-helper/version-4` |

Only `human:` counts as a **human** check. A team name or an automatic script is useful, but it is not a person who read the text.

`human:`, `team:` and `process:` are **fixed actor forms**. The name before the slash—such as `ai-helper` in `ai-helper/version-4`—is free: that is simply the name of your tool or model.

### The smart safety brake

Suppose Alice approves the text on 22 November. On 1 December an AI helper adds a new paragraph. Then the date at `generated` jumps to 1 December.

Every program now sees immediately: **the text is newer than Alice's check.** So her tick no longer applies to the new text. That is exactly the intention.

This is how OKF knows three levels of trust:

1. **`unverified`** — nobody has checked the current text.
2. **`machine-confirmed`** — a team, script or AI has looked, but no human.
3. **`human-reviewed`** — a real person has reviewed the current text.

And the most important rule: **an AI must never invent an approval itself.** No `verified` line on behalf of a human, not even because the name happens to be in the computer.

---

## Part 3: Replacing old knowledge cleanly

Knowledge changes. An old calculation rule is replaced, a metric gets a new name, a playbook falls out of use.

You could then throw such a file away, but that breaks old links. Better is to leave it in place and mark it:

```yaml
status: deprecated
superseded_by: /showcase/metrics/mrr.md
```

- **`status: stable`** — normal to use. This is the default when you fill in nothing.
- **`status: draft`** — still being written.
- **`status: deprecated`** — outdated, but kept so that old links keep working.

With **`superseded_by`** you point to the new file. A reader who looks up the old file is, as it were, forwarded to the successor.

Take a look at [mrr-legacy.md](../showcase/metrics/mrr-legacy.md) in the showcase and see how it links to [mrr.md](../showcase/metrics/mrr.md).

> **Tip when moving a file:** move the content to the new location and leave a short message at the old location with `status: deprecated` and `superseded_by`. That way nobody is left with a dead link.

---

## Part 4: How long does knowledge stay fresh?

Some knowledge has a shelf life. A price agreement from last year may still be true, but deserves a fresh check.

For that you use **`stale_after`**:

```yaml
stale_after: "2027-03-31"
```

If that date has passed, OKF does not say "this knowledge is wrong". It says: **"this knowledge needs to be reviewed again."** The reader gets a warning, but may still use the knowledge.

Two practical agreements:

- **Don't invent a date.** If your knowledge has no fixed review date, simply leave out `stale_after`.
- **An unreadable date is suspicious.** If a program cannot read the date, it treats the knowledge as outdated. Better safe than silently "fresh".

---

## Practice a little

Run:

```bash
python3 references/scripts/scan.py . --grep "MRR"
```

You will then see both `mrr` (stable and reviewed by a human) and `mrr-legacy` (outdated, with a reference to the new version).

After that we take it a step further in [Lesson 5](05-attested-computations.md): important figures that an AI must not make up itself.

[^okf-spec-v03]: Open Knowledge Format (OKF) v0.3 Specification
