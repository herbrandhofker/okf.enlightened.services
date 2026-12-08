---
type: Hands-On Lab
title: "Lab 4: Building a Trust-Aware Consumer & Conflict Resolver"
description: Write a Python consumer tool for an AI agent that resolves competing concepts using OKF v0.3 status, trust-tier, freshness, and recency rules.
tags: [lab, ai-agents, consumer, conflict-resolution, python, hands-on]
generated: { by: "antigravity/gemini-4", at: "2026-12-07T15:45:00Z" }
sources:
  - id: okf-spec-v03
    resource: https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md
    title: Open Knowledge Format (OKF) v0.3 Specification
    author: "team:okf-authors"
  - id: okf-consume-skill
    resource: https://github.com/open-knowledge-format/open-knowledge-format/blob/main/skills/okf-consume/SKILL.md
    title: Official OKF Consume Agent Skill
    author: "team:okf-authors"
x-okfcourse-lab: "04"
x-okfcourse-duration: "50m"
---

# Lab 4: Building a Trust-Aware Consumer & Conflict Resolver

**Prerequisites:** [Module 6: Engineering AI Agents that Produce & Consume OKF](../modules/06-ai-agents-producing-and-consuming-okf.md).

## Scenario & Goal

Suppose a user asks your AI analytics agent: *"How does NovaPay define Monthly Recurring Revenue (MRR)?"*
A naive grep or vector search over `showcase/metrics/` returns **two** concepts matching `"MRR"`:
- `showcase/metrics/mrr` ([mrr.md](../showcase/metrics/mrr.md))
- `showcase/metrics/mrr-legacy` ([mrr-legacy.md](../showcase/metrics/mrr-legacy.md))

In larger federated repositories, you may even encounter two *non-deprecated* concepts with different trust tiers or freshness states! Your task is to write a Python consumer helper `.lab-workspace/resolve_topic.py` that wraps `scan.py --json` and ranks candidate concepts using the **4-level OKF Conflict Resolution Hierarchy**.[^okf-consume-skill]

---

## Requirements Specification

Write `.lab-workspace/resolve_topic.py` accepting `<bundle_root>` and `<topic_query>` so that it:

1. Calls `python3 references/scripts/scan.py <bundle_root> --grep <topic_query> --json` (or parses frontmatter directly using §11.2 permissive rules).[^okf-spec-v03]
2. Sorts matching concepts according to the **4-Level Conflict Hierarchy** (`okf-consume` §5):
   1. **Current Lifecycle Status:** `status in ("stable", "draft")` beats `deprecated` (or any custom unknown status).
   2. **Trust Tier:** `human-reviewed` > `machine-confirmed` > `unverified`.
   3. **Freshness:** `not stale` beats `stale`.
   4. **Recency:** Later `generated_at` timestamp beats older/absent `generated_at`.
3. Checks whether any losing deprecated concept has `superseded_by` pointing to the winner.
4. Prints a structured agent context block containing:
   - The **Winning Concept ID**, its Trust Tier, Status, and Freshness,
   - Any **Conflicting / Superseded Concepts** found and the exact tie-breaker reason they lost.

---

## Reference Implementation & Test

Create `.lab-workspace/resolve_topic.py` and test it against our course bundle:

<details>
<summary><strong>Complete Reference Solution (`.lab-workspace/resolve_topic.py`)</strong></summary>

```python
#!/usr/bin/env python3
import json
import subprocess
import sys
from pathlib import Path

TRUST_RANK = {"human-reviewed": 3, "machine-confirmed": 2, "unverified": 1}

def rank_key(c: dict) -> tuple:
    is_current = 1 if c.get("status") in ("stable", "draft") else 0
    trust = TRUST_RANK.get(c.get("trust_tier", "unverified"), 0)
    is_fresh = 0 if c.get("stale", False) else 1
    gen_at = c.get("generated_at") or ""
    return (is_current, trust, is_fresh, gen_at)

def main() -> int:
    if len(sys.argv) != 3:
        print("Usage: resolve_topic.py <bundle_root> <query>", file=sys.stderr)
        return 2
    bundle, query = sys.argv[1], sys.argv[2]
    proc = subprocess.run(
        [sys.executable, "references/scripts/scan.py", bundle, "--grep", query, "--json"],
        capture_output=True, text=True, check=True,
    )
    data = json.loads(proc.stdout)
    concepts = data.get("concepts", data) if isinstance(data, dict) else data
    if not concepts:
        print(f"No concepts matched {query!r}.")
        return 0

    ranked = sorted(concepts, key=rank_key, reverse=True)
    winner = ranked[0]
    print(f"WINNER: {winner['id']} ({winner['trust_tier']}, status={winner['status']}, stale={winner.get('stale')})")
    for other in ranked[1:]:
        print(
            f"  OUTRANKED: {other['id']} "
            f"(status={other['status']}, tier={other['trust_tier']}, stale={other.get('stale')}, "
            f"superseded_by={other.get('superseded_by')})"
        )
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
```

</details>

Run your script on `"Monthly Recurring Revenue"`:

```bash
python3 .lab-workspace/resolve_topic.py . "Monthly Recurring Revenue"
```

**Verify:** `showcase/metrics/mrr` wins cleanly over `showcase/metrics/mrr-legacy`, while keeping full audit visibility of the deprecated concept!

Continue next to [Lab 5: Auditing, Migrating & CI-Gating a Legacy v0.2 Bundle](lab-05-audit-migrate-and-ci-gate.md).

[^okf-spec-v03]: Open Knowledge Format (OKF) v0.3 Specification
[^okf-consume-skill]: Official OKF Consume Agent Skill
