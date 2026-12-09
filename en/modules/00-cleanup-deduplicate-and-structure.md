---
type: Course Module
title: "Introduction: The Great Cleanup — First Tidy Up, Deduplicate and Structure"
description: Why a reliable knowledge base always starts with ditching old baggage, merging duplicate documents and organising them logically—and how OKF helps you keep that cleaned-up result tidy without touching your source data.
tags: [preparation, cleanup, deduplication, structuring, lesson-0, practice]
generated: { by: "antigravity/gemini-4", at: "2026-12-07T19:44:00Z" }
sources:
  - id: okf-spec-v03
    resource: https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md
    title: Open Knowledge Format (OKF) v0.3 Specification
    author: "team:okf-authors"
x-okfcourse-module: "00"
x-okfcourse-duration: "35m"
---

# Introduction: The Great Cleanup — First Tidy Up, Deduplicate and Structure

## Learning objectives

- You recognise old baggage, duplicate versions and messy file names.
- You can inventory, clean up and structure a shared folder.
- You know why your source data stays put and how OKF helps preserve the clean result.

## Why we start with the introduction (BEFORE we look at OKF!)

Anyone who sets up a knowledge base for people and AI in practice discovers one golden truth on the very first afternoon:

> **If you stick neat labels on a messy pile of old and duplicate files, you still have a mess—just with a neat label on it now.**

Before you put even a single file into the **Open Knowledge Format (OKF)**, there is an essential preparatory step: **the great cleanup of your existing information**.

In this **introduction** we walk through exactly that practical process in four clear steps:
1. **Take inventory** *(what is lying around)*
2. **Get rid of old baggage** *(what is truly outdated or dead, you leave behind)*
3. **Deduplicate** *(from several nearly identical versions to one clear truth)*
4. **Structure it well** *(build a calm folder and naming structure)*

---

## Step 1: Take inventory (What is actually floating around?)

In almost every team, information grows organically into a maze over the years. Think of a shared network drive, Google Drive or SharePoint folder full of files like:

```text
Shared-Drive/
├── Customer_list_2022_OLD.xlsx
├── Revenue_explanation_v2.docx
├── Revenue_explanation_v2_FINAL.docx
├── Revenue_explanation_Sanne_newest(1).docx
├── Copy of Invoice_work_instructions.pdf
├── Meeting_notes_March_2021.txt
└── Misc_loose_notes/
```

If you set a new colleague—or an AI helper such as ChatGPT—loose on this folder, it will go wrong, guaranteed. The AI does not know that `FINAL` is older than `Sanne_newest(1)`, and treats an outdated meeting report from 2021 as if it were still policy today.

Just like when you're cleaning out an overfull pantry, you therefore start by **first taking inventory of what you have**.

---

## Step 2: Get rid of old data and outdated baggage

Many teams never dare throw anything away, for fear someone might need it someday. The result is that 60% of a knowledge base consists of information about systems, products or working agreements that no longer exist and haven't for years.

Make a large backup before you start, if needed.

At the **start** of your new knowledge base, you therefore draw a sharp distinction:

| Type of old information | What do you do with it in the introduction? | Why? |
| :--- | :--- | :--- |
| **Truly dead & outdated** *(e.g. a manual for software that was switched off in 2022, old drafts, expired temporary promotions)* | **Leave it out of your new knowledge base!** *(At most, put it out of sight in a separate historical archive folder, never among your active knowledge.)* | What isn't in there can never accidentally be mistaken for current truth by a colleague or an AI. |
| **A recently replaced concept that people still search for** *(e.g. an old department name or calculation method that changed last month)* | **Keep a short reference note** *(later in OKF with a signpost to the new page).* | Only keep it if people or old links still search for the old term; otherwise just delete it! |

**Rule of thumb:** If you doubt whether something will still be relevant in six months, and nobody uses it now, do **not** take it into your clean knowledge base. Fewer high-quality files always beat hundreds of doubtful cases.

---

## Step 3: Deduplicate — From several versions to one source of truth

After throwing away old junk, you run into the second big problem: **duplicate and almost-identical information**.

Often the same topic is described in three or four places:
* A Word document from two years ago says the monthly revenue is *inclusive* of onboarding costs.
* In an email from last autumn, Sanne writes that onboarding costs *no longer* count.
* A wiki page contains half of both stories.

### How do you deduplicate properly?
1. **Group by topic, not by file:** Put all the loose pieces about *"Monthly Revenue"* side by side.
2. **Resolve contradictions now, with people:** An AI cannot decide for you whether the Word document or Sanne's email is right. Ask the owner (Sanne!) once, establish what the one correct agreement is today, and write it down clearly.
3. **Apply the rule: one topic = one place (*Single Source of Truth*):**
   Never write the same explanation again on three different pages. If three work processes all use the same customer list, you create **one page** about that customer list, and link to that one page from the three work processes with a clickable link.[^okf-spec-v03] Does the customer list change later? Then you only need to update it in one place!

---

## Step 4: Structure it well — Building a calm filing cabinet

Now that you only have current and deduplicated topics left, you give them a logical, predictable structure. Think of a well-organised filing cabinet: each drawer holds one kind of information, and every folder has a clear name.

```mermaid
flowchart LR
    Chaos["Chaos before the introduction:<br/>• Revenue_v2_FINAL.docx<br/>• Copy revenue(1).txt<br/>• Old_system_2021.pdf<br/>• Customers_newest.xlsx"] --> Clean["Introduction: cleanup:<br/>1. Old baggage gone<br/>2. Duplicate versions merged<br/>3. One file per topic"]
    Clean --> Neat["Clean Structure (Ready for Lesson 1!):<br/>knowledge-base/<br/>├── concepts/monthly-revenue.md<br/>├── tables/customers.md<br/>└── playbooks/new-customer.md"]
```

### Four practical agreements for a tight structure
1. **Split into a few recognisable main folders:** Don't make it too deep or complicated. Three to five clear folders by type—such as `concepts/`, `tables/`, `playbooks/` and `calculation-rules/`—are almost always enough.
2. **One topic per text file:** Don't cram twenty loose topics into one endless forty-page collection document. Small, well-scoped files about one topic are much easier to maintain and much more precise for an AI to read.[^okf-spec-v03]
3. **Clean, timeless file names:**
   * Use lowercase and hyphens: `monthly-revenue.md` instead of `Monthly Revenue (Final v3)!!.md`.
   * **Do not put version numbers or words like `new` or `final`** in a file name—because `customers-new.md` will be old by itself in two years!
4. **Choose plain text (Markdown `.md`) right away:** By converting Word and PDF silos into simple readable text with headings and lists, you lay a solid foundation for OKF.

---

## Let AI help

After the first inventory, you can ask AI to do the same work again systematically. That is no replacement for your own review, but a quick second round. For example, use these four prompts:

1. **Take inventory:** *"Go through all the files in this folder and make an overview of topic, type, last modification and possible duplicates."*
2. **Clean up old, unused data:** *"Point out files that are demonstrably outdated or no longer used, and suggest which ones not to take to the new knowledge base."*
3. **Deduplicate:** *"Point out duplicate or near-duplicate documents and propose one definitive version per topic."*
4. **Improve file names:** *"Suggest timeless file names without 'new', 'definitive' or version numbers."*

> **Tip:** ask the AI to make a backup first, or to delete nothing without your approval.

---

## How OKF helps you with this cleanup

You might think: OKF is only the last step—the label you stick on a tidy folder. But OKF also helps to **preserve the result of the cleanup**.

- **One table of contents (`index.md`).** A new colleague or AI helper immediately sees which topics exist and opens only what is needed. That way your cleaned-up folder stays clear even after a hundred files.
- **One change log (`log.md`).** At a glance you see what is new, what has changed and what has been declared outdated. Cleanup thus becomes not a one-off action, but something you maintain.
- **One topic per file, with ordinary links.** A case file points to the right person, a person to the right email archive, and a metric to the table it comes from. You never write anything twice.
- **You don't have to copy sources.** From a knowledge card you can point to an email archive, a case file or an original PDF document. OKF records where the information comes from and whether someone has already checked it.
- **You can connect email, case files and people.** An archive with tens of thousands of emails need not be duplicated in your knowledge base. There is one card that explains where the archive is, how to search it and which case files and people belong to it. The emails stay where they are; OKF records the connection and the provenance.

> **Practical example:** Suppose you want to unlock all your business email. You don't make a copy of every email. You make a card about the email archive, point to the search index and link the most important case files and people. An AI can then search in a targeted way, while you can see exactly where every answer comes from.

Important: OKF does not take over the human decision. **You** determine what is outdated and what the correct working agreement is. OKF ensures that decision remains visible, so a colleague or AI can find and check it later.

**Important:** After the initial cleanup, AI can help you manage the data well.

### Your source data stays where it is

OKF is not a new storage location for your files. It is a **knowledge layer on top of your source data**. In short: **OKF stays out of your source data.**

- Your email archive, case files, spreadsheets and PDFs stay exactly where they are.
- OKF does not move, rename or delete anything.
- You add new files or remove old ones in your own programs, just as you're used to.
- OKF only records **what knowledge** those sources contain, where to find it and how reliable it is—and makes that knowledge easily accessible for AI.

Think of it as a catalogue in a library: the books stay on the shelf, but the catalogue tells you which book you need and where it is. If a book's content changes, you update the catalogue—you don't need to move the book.

That's why you can keep working the way you're used to. Add a new case file? You make a knowledge card and put it in the table of contents. Remove a source? You mark the card as outdated or remove it. The source data itself stays untouched.

---

## The bridge to Lesson 1: Cleaned up—and how do you *keep* it clean now?

If you've completed these four steps of the **introduction** (exactly as you'd do first in practice!), you already have 50% of the win: the old junk is gone, duplicates are resolved and everything is neatly organised by topic.

But then comes the next challenge: **how do you prevent this clean folder from becoming a cluttered mess again in six months—especially when colleagues and AI assistants write in and read from it every day?**

That's exactly where [Lesson 1: Introduction to the Open Knowledge Format (OKF)](01-why-okf-and-architecture.md) takes over: by sticking a smart, fixed **OKF label** on each of your cleaned-up files!

---

## Quick self-check of the introduction

1. **Why is there no point in sticking OKF labels straight onto an uncleaned drive full of old documents?**
   *Because contradictory and outdated information with a neat label on it still produces confusing and wrong answers—for both people and AI.*
2. **You find three documents that all explain what an 'Active Customer' is in a slightly different way. What do you do in the introduction?**
   *You agree with the content owner what the one correct definition is today, merge it into one file (`active-customer.md`), and throw away the duplicate versions.*
3. **Why is `revenue-final-v3.md` an awkward file name?**
   *Because version numbers and words like 'definitive' in file names become outdated and lead to new copies (`v4`, `v5`); instead, use one stable topic name such as `monthly-revenue.md`.*
4. **You want to ask AI to clean up old, unused files. What do you do first?**
   *You first make a large backup, so you can always go back. Then you let AI take inventory, point out old data, deduplicate and suggest better file names.*


## What you can do now

- You turned a messy folder into a clean knowledge base.
- You left out old data, merged duplicates and named folders clearly.
- You know that OKF preserves the cleanup without moving your source data.

[^okf-spec-v03]: Open Knowledge Format (OKF) v0.3 Specification
