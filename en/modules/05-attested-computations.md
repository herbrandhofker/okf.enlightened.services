---
type: Course Module
title: "Lesson 5: Important figures that an AI must not make up itself"
description: How you record a sanctioned computation as a kind of sealed recipe, so that an AI may only fill in the input and a check program afterwards proves that the figure is correct.
tags: [computations, figures, validation, sql, english]
generated: { by: "opencode/deepseek-flash", at: "2026-12-07T21:20:00Z" }
sources:
  - id: okf-spec-v03
    resource: https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md
    title: Open Knowledge Format (OKF) v0.3 Specification
    author: "team:okf-authors"
x-okfcourse-module: "05"
x-okfcourse-duration: "45m"
---

# Lesson 5: Important figures that an AI must not make up itself

## Learning objectives

- You know why important figures need an approved computation.
- You can distinguish an `Attested Computation`, executor and attester.
- You recognise when a computation or figure must be blocked.

In short, this lesson is about **reliable figures**: the AI must not invent the computation itself—it may only fill in the input.

## What this lesson covers

Ask an AI: *"What was our revenue last month?"* And you often get a beautiful, convincing answer. But is it correct?

A language model is good at language, not at arithmetic. It may easily forget a filter, pick the wrong month or round a number that must not be rounded. For important figures that is unacceptable.

OKF solves this with an **Attested Computation**: a sanctioned computation that is fixed like a sealed recipe. The AI may only fill in the ingredients—the month, for example. It must not touch the computation itself. A check program verifies afterwards that exactly the sanctioned recipe was used.

---

## Part 1: The problem with "just write a query"

Suppose an AI writes its own SQL query for monthly revenue every time. Then this happens:

- On Tuesday it writes `status = 'active'`, but forgets to exclude trial subscriptions.
- On Wednesday it divides annual subscriptions by 12, but rounds halfway through.
- On Thursday it misreads the outcome and mentions a different number in its answer.

Every time the answer looks convincing. And every time it can be just slightly different.

The solution is simple: **record the computation once, approve it, and let the AI only point to it afterwards.**

> **The golden rule:** the AI may only fill in values for the input fields that were agreed in advance. It may not modify the computation, add filters or invent a different query. A check program—without AI—verifies that the correct computation was executed and that the displayed figure matches the outcome.

Note: OKF does not execute any code itself. OKF only records the agreement between the computation, the program that executes it and the program that checks it.

---

## Part 2: One computation, one file of its own

You don't stuff five SQL queries into one metric file. Instead you get:

- A **metric file** that explains what revenue is and why it matters.
- A **separate computation file** containing the sanctioned recipe.

That has three advantages:

1. **Clarity.** One computation belongs to one execution environment (for example SQLite or BigQuery) and one list of input fields. No confusion.
2. **Reuse.** Multiple reports and metrics can point to the same computation. So you only have to maintain the SQL in one place.
3. **Its own lifecycle.** The revenue computation may have been reviewed by a human, while another computation may be outdated. Every concept has its own status.

### Where does that file live?

An Attested Computation is an ordinary `.md` file in your bundle, usually in a folder `computations/`:

```text
knowledge-base/
├── index.md
├── computations/                      ← knowledge: the sanctioned computation
│   ├── index.md
│   └── monthly-recurring-revenue.md
├── metrics/                           ← knowledge: the business definition
│   └── mrr.md                         ← links to the computation
└── references/                        ← tools: scripts
    ├── executors/run_sqlite.py        ← executes the computation
    └── attesters/sqlite_sql_attester.py ← checks the execution
```

The **computation** is the knowledge: a text file with a label that describes the sanctioned recipe. The **executor** and **attester** are **tools**: scripts that execute and check the computation. That's why they live separately under `references/`. One executor or attester can be used by multiple computations. The computation itself is and remains a knowledge file with a label.

---

## Part 3: What does such a computation look like?

A simplified example:

```markdown
---
type: Attested Computation
title: Normalized MRR for a billing month
runtime: sqlite
parameters:
  - { name: billing_month, type: string, required: true }
executor:
  resource: /references/executors/run_sqlite.py
attester:
  resource: /references/attesters/sqlite_sql_attester.py
---

# Computation

SELECT ROUND(SUM(
  CASE billing_interval
    WHEN 'annual' THEN amount_cents / 12.0 / 100.0
    WHEN 'monthly' THEN amount_cents / 100.0
  END
), 2) AS mrr
FROM subscriptions
WHERE status = 'active'
  AND is_trial = 0
  AND active_month = :billing_month
```

The most important parts:

- **`runtime`** — where the computation runs, for example `sqlite`, `bigquery` or `python`.
- **`parameters`** — which input the AI may fill in. Here: only the month.
- **`executor`** — the program that **executes** the computation and produces a receipt. It reads the code from the `# Computation` block (or the file behind `computation:`), fills in the parameters and runs the code in the chosen `runtime`.
- **`attester`** — the **checker**: the program that afterwards verifies whether the correct code was executed and whether the displayed figure is correct.

The computation itself sits under the heading **`# Computation`**. For long queries you may also point to a separate file, for example `computation: /references/sql/mrr.sql`.

### Who does what?

| Role | What does it do? | Comparison |
| :--- | :--- | :--- |
| **Executor** | Executes the computation. | The cook. |
| **Attester** | Checks whether the recipe and the result are correct. | The inspector. |
| **AI** | Only fills in the input. | The waiter who passes on the order. |
| **Metric** | Describes the figure and links to the computation. | The menu. |

The **attester is therefore the checker**, not the executor. It calculates nothing itself; it checks the evidence that the executor has produced.

Note: `attester` is a **fixed key** in the frontmatter of an Attested Computation, not a reserved file name. You may name the script it points to yourself, for example `check_mrr.py`.

---

## Part 4: How it works in practice

When a user asks about November's revenue, this happens:

1. **Search.** The AI looks for the right computation file.
2. **Load.** It reads the sanctioned recipe.
3. **Fill in.** It fills in only the agreed input: `{ "billing_month": "2026-11" }`.
4. **Execute.** The execution program reads the sanctioned code from `# Computation` (or the file behind `computation:`), fills in the input and runs the code in the chosen runtime. Then it creates a receipt with the code used and the outcome.
5. **Check.** The check program compares the executed code with the sanctioned recipe and compares the outcome with the number the AI wants to show.
6. **Show or block.** Is the check good? Then the figure may be shown, with a note that it has been checked. Is the check not good? Then the figure must **not** appear anywhere—not even in an apology sentence.

And if something is missing? Then the following applies:

- No `runtime` or no `attester`? Then the result must never be called "checked".
- No access to the database? Then the AI does **not** invent a replacement query. It honestly says that the computation was not executed.
- Is the knowledge outdated? Then it shows the figure only with a clear warning.

---

## Part 5: Sanctioned recipe versus well-executed meal

People often confuse two kinds of checking with each other. The difference is as follows:

| Question | `verified` (approval) | Check after execution (attestation) |
| :--- | :--- | :--- |
| **What is checked?** | Does the written recipe match company policy? | Was *this* computation, by *this* question, really executed with that recipe? |
| **When?** | Occasionally, for example during a review. | Every time someone requests a figure. |
| **Where stored?** | In the file itself. | Only in the temporary receipt. |

So a recipe can be sanctioned and still need to be checked again every time. Otherwise a clever question could still tempt the AI to secretly change a filter.

---

## Try it yourself

The showcase contains a working executor and attester. Take a look at the [example computation](../showcase/computations/monthly-recurring-revenue.md) and optionally run it locally with `references/executors/run_sqlite.py`.

After that, in [Lesson 6](06-ai-agents-producing-and-consuming-okf.md) we'll look at how to let an AI agent use knowledge like this properly—and add to it.


## What you can do now

- You know that the AI may only supply parameters, not change the computation.
- You can explain what the executor and attester do.
- You recognise the three failure scenarios: altered SQL, wrong result and invented figure.

[^okf-spec-v03]: Open Knowledge Format (OKF) v0.3 Specification
