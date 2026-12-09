"""Small helpers shared by the static site builders."""
from __future__ import annotations

import subprocess
from datetime import date
from pathlib import Path


def last_modified(root: Path, source: Path) -> str:
    """Return the last git date for a source file, or today when it is dirty."""
    try:
        rel = source.resolve().relative_to(root.resolve())
    except ValueError:
        return date.today().isoformat()

    try:
        dirty = subprocess.run(
            ["git", "status", "--porcelain", "--", str(rel)],
            cwd=root,
            text=True,
            capture_output=True,
            check=False,
        )
        if dirty.stdout.strip():
            return date.today().isoformat()
        log = subprocess.run(
            ["git", "log", "-1", "--format=%cs", "--", str(rel)],
            cwd=root,
            text=True,
            capture_output=True,
            check=False,
        )
        if log.returncode == 0 and log.stdout.strip():
            return log.stdout.strip()
    except OSError:
        pass
    return date.today().isoformat()
