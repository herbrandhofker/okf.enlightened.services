#!/usr/bin/env python3
"""Synthesize offline neural TTS voice-overs for all 12 OKF units (7 Lessons + 5 Labs).

Supports multiple local Piper neural voices:
  - pim      -> nl_NL-pim-medium.onnx      (Male Dutch voice)
  - nathalie -> nl_BE-nathalie-medium.onnx (Female Dutch/Flemish voice)

Skips already-generated WAV files unless --force is passed.

Usage:
    .playwright-demo/.venv/bin/python references/scripts/generate_voiceovers.py
"""

from __future__ import annotations

import argparse
import json
import shutil
import wave
from pathlib import Path

from piper.voice import PiperVoice

VOICES = {
    "pim": "nl_NL-pim-medium.onnx",
    "nathalie": "nl_BE-nathalie-medium.onnx",
}


def migrate_legacy_pim_folder(audio_root: Path) -> None:
    """Move legacy .playwright-demo/audio/lesson-* folders into .playwright-demo/audio/pim/."""
    pim_dir = audio_root / "pim"
    for item in sorted(audio_root.glob("lesson-*")):
        if item.is_dir():
            pim_dir.mkdir(parents=True, exist_ok=True)
            dest = pim_dir / item.name
            if not dest.exists():
                shutil.move(str(item), str(dest))


def main() -> int:
    parser = argparse.ArgumentParser(description="Synthesize local neural voice-overs for OKF lessons & labs.")
    parser.add_argument("--voice", choices=[*VOICES.keys(), "all"], default="all")
    parser.add_argument("--lesson", type=int, default=None, help="Only (re)generate clips for this unit id")
    parser.add_argument("--force", action="store_true", help="Overwrite existing WAV clips")
    args = parser.parse_args()

    course_root = Path(__file__).resolve().parents[2]
    manifest_path = course_root / "references" / "lessons" / "lessons-manifest.json"
    voices_dir = course_root / ".playwright-demo" / "voices"
    audio_root = course_root / ".playwright-demo" / "audio"

    migrate_legacy_pim_folder(audio_root)
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))

    target_voices = list(VOICES.keys()) if args.voice == "all" else [args.voice]

    for v_key in target_voices:
        model_path = voices_dir / VOICES[v_key]
        if not model_path.is_file():
            print(f"Skipping voice {v_key!r}: {model_path} not found")
            continue

        # Check how many clips actually need generation before loading 61MB ONNX
        todo: list[tuple[Path, str]] = []
        for lesson in manifest["lessons"]:
            lid = int(lesson["id"])
            if args.lesson is not None and lid != args.lesson:
                continue
            lesson_dir = audio_root / v_key / f"lesson-{lid:02d}"
            lesson_dir.mkdir(parents=True, exist_ok=True)
            for s_idx, step in enumerate(lesson["steps"], start=1):
                wav_path = lesson_dir / f"step-{s_idx:02d}.wav"
                if args.force or not wav_path.is_file():
                    todo.append((wav_path, step["voice"]))

        if not todo:
            print(f"Voice {v_key!r}: all clips already cached.")
            continue

        print(f"Voice {v_key!r}: loading {model_path.name} to synthesize {len(todo)} clip(s)...")
        voice = PiperVoice.load(str(model_path))
        gen_secs = 0.0
        for wav_path, text in todo:
            with wave.open(str(wav_path), "wb") as wf:
                if hasattr(voice, "synthesize_wav"):
                    voice.synthesize_wav(text, wf)
                else:
                    voice.synthesize(text, wf)
            with wave.open(str(wav_path), "rb") as rf:
                gen_secs += rf.getnframes() / float(rf.getframerate())
        print(f"Voice {v_key!r}: synthesized {len(todo)} clips ({gen_secs:.1f}s audio).")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
