---
type: Course Module
title: "Lesson 7: Checking, cleaning up and automated monitoring"
description: How to keep a knowledge bundle error-free with a validation script, how to track down outdated knowledge and how to safely migrate an old bundle to the latest OKF version.
tags: [validation, cleanup, migration, automation, english]
generated: { by: "opencode/deepseek-flash", at: "2026-12-07T21:30:00Z" }
sources:
  - id: okf-spec-v03
    resource: https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md
    title: Open Knowledge Format (OKF) v0.3 Specification
    author: "team:okf-authors"
  - id: okf-repo
    resource: https://github.com/open-knowledge-format/open-knowledge-format
    title: Open Knowledge Format Reference Repository
    author: "team:okf-authors"
x-okfcourse-module: "07"
x-okfcourse-duration: "40m"
---

# Lesson 7: Checking, cleaning up and automated monitoring

## Learning objectives

- You can validate and scan a knowledge bundle.
- You can find outdated or unverified knowledge.
- You understand how to automate validation in CI.

## What this lesson is about

A knowledge base is never "finished". People add knowledge, AI helpers fill in gaps, and meanwhile information goes out of date. Without validation, clutter builds up on its own.

Fortunately, you don't have to do that by hand. In this lesson you'll learn three simple tools:

1. A **validation program** that tracks down errors in your files.
2. A **scanner** that quickly shows which knowledge is outdated or unconfirmed.
3. A **map** of your knowledge base, so you can see with your own eyes how everything fits together.

After that, we'll set up automated validation so that new errors don't quietly slip in.

---

## Part 1: Check first, share later

OKF readers are deliberately tolerant: they'd rather skip a broken file than reject the whole bundle. That's great for users, but dangerous for authors. A typo goes unnoticed that way.

That's why there's a separate validation program: **`validate.py`**. It takes a strict look at your bundle before you share it.

```bash
# Normal validation
python3 references/scripts/validate.py .

# Strict validation: warnings count as errors too
python3 references/scripts/validate.py . --strict
```

You get three kinds of messages:

| Kind | What it means | Example |
| :--- | :--- | :--- |
| **Error (`E`)** | The bundle doesn't comply. You have to fix this. | An `index.md` in a subfolder still has a label. |
| **Warning (`W`)** | It works, but it's sloppy or risky. | A link to a file that doesn't exist. |
| **Info (`I`)** | A useful observation, not an error. | This knowledge is past its expiry date. |

You can find the full list of codes and explanations in the [reference on validator codes](../references/validator-and-consumer-rules.md). You don't have to memorise them; the program tells you exactly where to look.

---

## Part 2: Quickly see how healthy your knowledge base is

The validation program mainly looks at structural errors. With **`scan.py`** you ask different questions: which knowledge is outdated? What hasn't been reviewed yet? Which topics do I actually have?

```bash
# List everything
python3 references/scripts/scan.py .

# Only outdated knowledge
python3 references/scripts/scan.py . --stale

# Only knowledge that hasn't been reviewed (yet)
python3 references/scripts/scan.py . --unverified

# Filter by type and keyword
python3 references/scripts/scan.py . --type "Attested Computation" --tag finance
```

Because the scanner only reads the labels at the top, it's lightning fast—even with thousands of files.

---

## Part 3: Viewing your knowledge base as a map

People understand a network faster when they can see it. That's why you can turn any bundle into an interactive map:

```bash
python3 references/scripts/visualize_bundle.py . --out viz.html
```

Then open `viz.html` in your browser. You'll see:

- topics as coloured dots, grouped by type;
- arrows between topics that reference each other;
- at a glance which knowledge is outdated or unconfirmed;
- a search box and a preview of each concept.

This is especially handy when reviewing changes. You immediately see whether a new link leaves a gap somewhere else.

---

## Part 4: Migrating an old bundle

Maybe you already have a knowledge base in an older OKF version. You don't have to throw it away. With a few targeted adjustments you can bring it up to date:

| Old situation | What you do |
| :--- | :--- |
| At the top there's only a date, without saying who wrote it. | Replace it with `generated` with an honest name and date. |
| Sources are listed at the bottom of the text. | Move them to the top under `sources`, with a fixed `id`, and reference them in the text with `[^id]`. |
| Paths start without `/`. | Put a `/` in front of paths that count from the root folder of the bundle. |
| Dates are incomplete or have no timezone. | Write complete dates with time, for example `2026-06-20T14:00:00Z`. |
| Old approvals still apply. | Have them reviewed again; after a change, an old check no longer counts. |
| The root folder has no description. | Add `okf_version`, `title`, `description` and `license` to the `index.md`. |

After the migration, run `validate.py` once more. That way you immediately see what you forgot.

---

## Part 5: Automated monitoring

The best validation is one that happens by itself. So connect your knowledge base to your code platform (for example GitHub). On every proposed change—a *pull request*—the following then runs automatically:

1. **The validation.** Are there errors or unwanted warnings? Then the change doesn't go through.
2. **The summary.** The scanner shows which knowledge is outdated or unconfirmed, so the reviewer sees that right away.
3. **The weekly sweep.** Even without changes, a validation run happens, because time moves on. That way you know exactly when a `stale_after` date passes.

One exception is common: an ordinary `README.md` without a label may keep that one warning. All real knowledge files must be error-free.

---

## Done with the theory!

You've now had all seven lessons. The quizzes in the lessons show whether you've mastered the material. That completes the course.


## What you can do now

- You can use `validate.py` and `scan.py`.
- You know how to migrate an old bundle.
- You can set up a PR gate and a weekly check.

[^okf-spec-v03]: Open Knowledge Format (OKF) v0.3 Specification
[^okf-repo]: Open Knowledge Format Reference Repository
