#!/usr/bin/env python3
"""Local SQLite Executor for OKF v0.3 Attested Computations.

Seeds a deterministic NovaPay sample database (by default at
.lab-workspace/novapay.db) if it does not yet exist, extracts the sanctioned
SQL computation from an OKF Attested Computation document (or runs an explicit
--sql-override to let Lab 3 students test attester tamper detection!), binds
typed named parameters natively, and writes a JSON receipt matching
executor.receipt.

Usage:
    python3 references/executors/run_sqlite.py \
        --bundle . \
        --concept showcase/computations/monthly-recurring-revenue.md \
        --param billing_month=2026-11 \
        --receipt-out .lab-workspace/mrr-receipt.json
"""

from __future__ import annotations

import argparse
import json
import re
import sqlite3
import sys
import uuid
from pathlib import Path
from typing import Any

import yaml

HEADING_RE = re.compile(r"^(#{1,6})\s+(.*?)\s*#*\s*$")


def split_frontmatter(text: str) -> tuple[dict[str, Any], str]:
    lines = text.splitlines()
    if not lines or lines[0].strip() != "---":
        raise ValueError("Missing YAML frontmatter delimiter '---'")
    for idx in range(1, len(lines)):
        if lines[idx].strip() == "---":
            meta = yaml.safe_load("\n".join(lines[1:idx])) or {}
            body = "\n".join(lines[idx + 1 :])
            return meta, body
    raise ValueError("Unclosed YAML frontmatter block")


def extract_computation_sql(bundle_root: Path, concept_path: Path, meta: dict[str, Any], body: str) -> str:
    """Follow OKF v0.3 section 10.3 locator rules."""
    comp_field = meta.get("computation")
    if comp_field:
        base = bundle_root if str(comp_field).startswith("/") else concept_path.parent
        target = (base / str(comp_field).lstrip("/")).resolve()
        target.relative_to(bundle_root.resolve())
        return target.read_text(encoding="utf-8").strip()

    level = None
    in_fence = None
    buf: list[str] = []
    for line in body.splitlines():
        stripped = line.lstrip()
        if in_fence is not None:
            if stripped.startswith(in_fence):
                return "\n".join(buf).strip()
            buf.append(line)
            continue
        if stripped.startswith(("```", "~~~")):
            if level is not None:
                in_fence = stripped[:3]
            continue
        match = HEADING_RE.match(line)
        if match:
            depth = len(match.group(1))
            if level is not None and depth <= level:
                break
            if level is None and match.group(2).strip().lower() == "computation":
                level = depth
    raise ValueError("No computation file or inline fenced code block under '# Computation'")


def ensure_seed_database(db_path: Path) -> None:
    """Create a deterministic NovaPay SQLite database for reproducible exercises."""
    db_path.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(db_path)
    try:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS subscriptions (
                subscription_id TEXT PRIMARY KEY,
                customer_id TEXT NOT NULL,
                active_month TEXT NOT NULL,
                plan_tier TEXT NOT NULL,
                billing_interval TEXT NOT NULL,
                recurring_cents INTEGER NOT NULL,
                setup_fee_cents INTEGER NOT NULL,
                is_trial INTEGER NOT NULL,
                status TEXT NOT NULL
            );
            DELETE FROM subscriptions;
            INSERT INTO subscriptions VALUES
                -- 2026-11 Active Paid Monthly: $500.00 + $2,000.00 = $2,500.00
                ('sub_101', 'cust_01', '2026-11', 'growth',     'monthly',  50000,  25000, 0, 'active'),
                ('sub_102', 'cust_02', '2026-11', 'enterprise', 'monthly', 200000, 100000, 0, 'active'),
                -- 2026-11 Active Paid Annual: $148,200.00 / 12 = $12,350.00 -> Total Normalized MRR = $14,850.00
                ('sub_103', 'cust_03', '2026-11', 'enterprise', 'annual', 14820000,     0, 0, 'active'),
                -- 2026-11 Active Trial (MUST be excluded! Has $999.00 preview price)
                ('sub_104', 'cust_04', '2026-11', 'growth',     'monthly',  99900,      0, 1, 'active'),
                -- 2026-11 Canceled Paid (MUST be excluded from MRR; counts as churned in churn computation -> 1 of 4 paid = 25.0%)
                ('sub_105', 'cust_05', '2026-11', 'starter',    'monthly',  19900,      0, 0, 'canceled'),
                -- 2026-10 Historical Month: $500.00 + $12,350.00 = $12,850.00
                ('sub_091', 'cust_01', '2026-10', 'growth',     'monthly',  50000,      0, 0, 'active'),
                ('sub_092', 'cust_03', '2026-10', 'enterprise', 'annual', 14820000,     0, 0, 'active');
            """
        )
        conn.commit()
    finally:
        conn.close()


def coerce_param(raw: str, param_type: str) -> Any:
    t = param_type.lower()
    if t == "integer":
        return int(raw)
    if t == "number":
        return float(raw)
    if t == "boolean":
        if raw.lower() in ("true", "1"):
            return True
        if raw.lower() in ("false", "0"):
            return False
        raise ValueError(f"Invalid boolean parameter {raw!r}")
    return raw


def main() -> int:
    parser = argparse.ArgumentParser(description="Execute an OKF v0.3 SQLite Attested Computation.")
    parser.add_argument("--bundle", type=Path, default=Path("."), help="OKF bundle root")
    parser.add_argument("--concept", type=Path, required=True, help="Path to Attested Computation .md file")
    parser.add_argument("--param", action="append", default=[], help="key=value parameter (repeatable)")
    parser.add_argument("--db", type=Path, default=Path(".lab-workspace/novapay.db"), help="SQLite DB file path")
    parser.add_argument("--receipt-out", type=Path, help="Optional file path to save the JSON receipt")
    parser.add_argument(
        "--sql-override",
        help="Lab testing flag ONLY: execute an altered SQL query to watch the attester reject tampering!",
    )
    args = parser.parse_args()

    bundle_root = args.bundle.resolve()
    concept_path = (bundle_root / args.concept).resolve() if not args.concept.is_absolute() else args.concept.resolve()
    meta, body = split_frontmatter(concept_path.read_text(encoding="utf-8"))

    if meta.get("type") != "Attested Computation":
        print(f"Error: {concept_path} has type={meta.get('type')!r}, expected 'Attested Computation'", file=sys.stderr)
        return 2
    if meta.get("runtime") != "sqlite":
        print(f"Error: runtime is {meta.get('runtime')!r}, expected 'sqlite'", file=sys.stderr)
        return 2

    declared_params = {p["name"]: p for p in (meta.get("parameters") or []) if isinstance(p, dict) and "name" in p}
    supplied: dict[str, Any] = {}
    for item in args.param:
        if "=" not in item:
            print(f"Error: --param {item!r} must have form name=value", file=sys.stderr)
            return 2
        k, v = item.split("=", 1)
        if k not in declared_params:
            print(f"Error: undeclared parameter {k!r}; declared: {sorted(declared_params)}", file=sys.stderr)
            return 2
        supplied[k] = coerce_param(v, declared_params[k].get("type", "string"))

    for name, spec in declared_params.items():
        if spec.get("required", False) and name not in supplied:
            print(f"Error: missing required parameter {name!r}", file=sys.stderr)
            return 2

    sql_to_run = args.sql_override.strip() if args.sql_override else extract_computation_sql(bundle_root, concept_path, meta, body)

    ensure_seed_database(args.db)
    conn = sqlite3.connect(args.db)
    try:
        cur = conn.execute(sql_to_run, supplied)
        rows = cur.fetchall()
        scalar_or_rows = rows[0][0] if len(rows) == 1 and len(rows[0]) == 1 else rows
    finally:
        conn.close()

    receipt = {
        "run_id": f"sqlite-run-{uuid.uuid4().hex[:12]}",
        "db_path": str(args.db.resolve()),
        "executed_sql": sql_to_run,
        "bound_parameters": supplied,
        "result": scalar_or_rows,
    }

    payload = json.dumps(receipt, indent=2)
    if args.receipt_out:
        args.receipt_out.parent.mkdir(parents=True, exist_ok=True)
        args.receipt_out.write_text(payload + "\n", encoding="utf-8")
    print(payload)
    return 0


if __name__ == "__main__":
    sys.exit(main())
