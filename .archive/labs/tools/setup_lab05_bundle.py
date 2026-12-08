#!/usr/bin/env python3
"""Generate an intentionally flawed legacy OKF v0.2 bundle inside .lab-workspace/legacy-bundle.

Because .lab-workspace starts with a dot ('.'), OKF v0.3 §3.2 excludes it from
the parent course bundle automatically—keeping the main course bundle 100% clean
while giving the archived Lab 5 a realistic broken bundle to diagnose and migrate!

Usage:
    python3 .archive/labs/tools/setup_lab05_bundle.py
"""

from __future__ import annotations

import shutil
from pathlib import Path


def main() -> int:
    course_root = Path(__file__).resolve().parents[3]
    target = course_root / ".lab-workspace" / "legacy-bundle"
    if target.exists():
        shutil.rmtree(target)
    (target / "tables").mkdir(parents=True)
    (target / "metrics").mkdir(parents=True)
    (target / "references" / "attesters").mkdir(parents=True)

    # Defect 1 (W117): unquoted numeric okf_version: 0.2 instead of "0.3"
    (target / "index.md").write_text(
        """---
okf_version: 0.2
title: Legacy ShopStream Analytics
description: Legacy v0.2 e-commerce tables and gross margin metrics requiring migration to OKF v0.3.
license: Apache-2.0
---

# Tables

* [Orders](tables/orders.md) - E-commerce customer orders.

# Metrics

* [Gross Margin](metrics/gross-margin.md) - Gross margin calculation.
""",
        encoding="utf-8",
    )

    # Defect 2 (E004): subdirectory index.md illegally carries YAML frontmatter!
    (target / "tables" / "index.md").write_text(
        """---
title: Tables Index
---

# Tables

* [Orders](orders.md) - E-commerce customer orders.
""",
        encoding="utf-8",
    )

    # Defect 3 (E006, E005, W118): log.md has frontmatter, non-ISO date heading, and oldest-first ordering!
    (target / "log.md").write_text(
        """---
title: Changelog
---

# Directory Update Log

## 2026-04-01
* **Initialization**: Created initial bundle.

## May 15, 2026
* **Update**: Added gross margin metric.

## 2026-05-20
* **Update**: Updated orders table.
""",
        encoding="utf-8",
    )

    # Defect 4 (E007 duplicate key 'tags', W110 comma-separated tags, W103 invalid actor 'alice', W101 non-RFC3339 timestamp)
    (target / "tables" / "orders.md").write_text(
        """---
type: BigQuery Table
title: Orders
description: Completed e-commerce customer orders.
tags: ecommerce, orders
tags: core
generated:
  by: alice
  at: "2026/05/20 14:00:00"
---

# Schema

| Column | Type | Description |
| :--- | :--- | :--- |
| `order_id` | `STRING` | Primary key. |
| `margin_usd` | `NUMERIC` | Order gross margin. |
""",
        encoding="utf-8",
    )

    # Defect 5 (W119/W116 bare v0.2 path field without '/', W108 footnote [^margin-doc] missing from sources, W109 usage_count without usage_window)
    (target / "metrics" / "gross-margin.md").write_text(
        """---
type: Attested Computation
title: Gross Margin
description: Total gross margin across completed orders.
runtime: bigquery
attester:
  resource: references/attesters/check_sql.py
generated: { by: "reference_agent/gemini-2.5-pro", at: "2026-05-15T10:00:00Z" }
sources:
  - id: bi-dash
    resource: https://bi.shopstream.example/margin
    title: Margin Dashboard
    usage_count: 1200
---

# Computation

```sql
SELECT SUM(margin_usd) AS gross_margin FROM shop.orders
```

Follows the official margin policy.[^margin-doc]

[^margin-doc]: Margin Policy Doc
""",
        encoding="utf-8",
    )

    (target / "references" / "attesters" / "check_sql.py").write_text(
        "# Placeholder deterministic SQL attester asset\n",
        encoding="utf-8",
    )

    print(f"Created broken legacy bundle at: {target}")
    print("Run the validator on it to inspect all errors and warnings:")
    print("  python3 references/scripts/validate.py .lab-workspace/legacy-bundle")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
