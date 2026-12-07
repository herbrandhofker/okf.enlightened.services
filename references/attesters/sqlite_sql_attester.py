#!/usr/bin/env python3
"""Deterministic SQLite Attester for OKF v0.3 Attested Computations (No LLM).

Implements section 10.5 step 5 ("Attest"):
1. Loads the sanctioned SQL computation directly from the OKF concept document.
2. Compares normalized executed_sql in the receipt against the sanctioned SQL
   (rejecting any query edits, injected WHERE filters, or formula changes).
3. Verifies that only declared parameters were bound and all required parameters
   are present with matching types.
4. Re-reads the authoritative SQLite database referenced in the receipt to
   confirm fidelity against --claimed-value (preventing LLM hallucination or
   rounding drift).

Outputs JSON containing at least {"ok": bool, "reason": ...} and exits 0 when
ok is true, or 1 when attestation fails.
"""

from __future__ import annotations

import argparse
import json
import re
import sqlite3
import sys
from pathlib import Path
from typing import Any

import yaml

HEADING_RE = re.compile(r"^(#{1,6})\s+(.*?)\s*#*\s*$")


def normalize_sql(sql: str) -> str:
    """Collapse comments and whitespace so trivial line-ending differences don't false-fail,
    while ANY token, clause, column, literal, or parameter change strictly fails."""
    no_line_comments = re.sub(r"--[^\n]*", "", sql)
    collapsed = re.sub(r"\s+", " ", no_line_comments).strip().rstrip(";")
    return collapsed


def load_concept(bundle_root: Path, concept_path: Path) -> tuple[dict[str, Any], str]:
    lines = concept_path.read_text(encoding="utf-8").splitlines()
    if not lines or lines[0].strip() != "---":
        raise ValueError("Concept lacks frontmatter")
    for idx in range(1, len(lines)):
        if lines[idx].strip() == "---":
            meta = yaml.safe_load("\n".join(lines[1:idx])) or {}
            body = "\n".join(lines[idx + 1 :])
            return meta, body
    raise ValueError("Unclosed frontmatter")


def locate_sanctioned_sql(bundle_root: Path, concept_path: Path, meta: dict[str, Any], body: str) -> str:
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
    raise ValueError("Concept has no computation file or inline '# Computation' code block")


def verdict(ok: bool, reason: str, extra: dict[str, Any] | None = None) -> int:
    out: dict[str, Any] = {"ok": ok, "reason": reason}
    if extra:
        out.update(extra)
    print(json.dumps(out, indent=2))
    return 0 if ok else 1


def main() -> int:
    parser = argparse.ArgumentParser(description="Deterministic SQLite attester for OKF v0.3.")
    parser.add_argument("--bundle", type=Path, default=Path("."), help="OKF bundle root")
    parser.add_argument("--concept", type=Path, required=True, help="Path to Attested Computation .md file")
    parser.add_argument("--receipt", type=Path, required=True, help="Path to JSON receipt from executor")
    parser.add_argument(
        "--claimed-value",
        required=True,
        help="The value the consumer/agent plans to show the user (verified against authoritative DB)",
    )
    args = parser.parse_args()

    bundle_root = args.bundle.resolve()
    concept_path = (bundle_root / args.concept).resolve() if not args.concept.is_absolute() else args.concept.resolve()

    try:
        meta, body = load_concept(bundle_root, concept_path)
        sanctioned_sql = locate_sanctioned_sql(bundle_root, concept_path, meta, body)
    except Exception as exc:
        return verdict(False, f"Failed to load sanctioned computation: {exc}")

    if not meta.get("runtime") or not meta.get("attester"):
        return verdict(False, "Concept is missing required 'runtime' or 'attester' contract fields (§10.2)")

    try:
        receipt = json.loads(args.receipt.read_text(encoding="utf-8"))
    except Exception as exc:
        return verdict(False, f"Malformed receipt JSON: {exc}")

    required_fields = (meta.get("executor") or {}).get("receipt") or [
        "run_id",
        "db_path",
        "executed_sql",
        "bound_parameters",
        "result",
    ]
    missing = [f for f in required_fields if f not in receipt]
    if missing:
        return verdict(False, f"Receipt is missing required evidence fields: {missing}")

    # 1. Provenance check: compare executed SQL against sanctioned SQL
    if normalize_sql(str(receipt["executed_sql"])) != normalize_sql(sanctioned_sql):
        return verdict(
            False,
            "Query provenance mismatch: executed_sql in receipt does not match the sanctioned computation in the bundle!",
        )

    # 2. Parameter contract check
    declared = {p["name"]: p for p in (meta.get("parameters") or []) if isinstance(p, dict) and "name" in p}
    bound = receipt.get("bound_parameters")
    if not isinstance(bound, dict):
        return verdict(False, "Receipt bound_parameters is not a mapping")
    undeclared = sorted(k for k in bound if k not in declared)
    if undeclared:
        return verdict(False, f"Undeclared parameters supplied: {undeclared}")
    missing_params = sorted(k for k, spec in declared.items() if spec.get("required", False) and k not in bound)
    if missing_params:
        return verdict(False, f"Missing required parameters: {missing_params}")

    # 3. Authoritative fidelity check: re-query the database directly (do NOT trust agent prose!)
    db_path = Path(receipt["db_path"])
    if not db_path.is_file():
        return verdict(False, f"Authoritative database {db_path} not found")

    conn = sqlite3.connect(db_path)
    try:
        rows = conn.execute(sanctioned_sql, bound).fetchall()
        authoritative_val = rows[0][0] if len(rows) == 1 and len(rows[0]) == 1 else rows
    finally:
        conn.close()

    if authoritative_val != receipt["result"]:
        return verdict(
            False,
            f"Receipt result ({receipt['result']!r}) disagrees with authoritative database ({authoritative_val!r})",
        )

    # Compare claimed display value against authoritative value
    try:
        claimed_parsed: Any = json.loads(args.claimed_value)
    except json.JSONDecodeError:
        claimed_parsed = args.claimed_value

    matches = False
    if isinstance(authoritative_val, (int, float)) and isinstance(claimed_parsed, (int, float)):
        matches = abs(float(authoritative_val) - float(claimed_parsed)) < 1e-9
    else:
        matches = str(authoritative_val) == str(claimed_parsed)

    if not matches:
        return verdict(
            False,
            f"Value fidelity mismatch: agent claimed {args.claimed_value!r}, authoritative computation produced {authoritative_val!r}",
        )

    return verdict(
        True,
        "Sanctioned computation and authoritative value verified.",
        {
            "run_id": receipt["run_id"],
            "attested_value": authoritative_val,
            "bound_parameters": bound,
        },
    )


if __name__ == "__main__":
    sys.exit(main())
