"""Single-load batch Vietnamese TTS synthesizer using pnnbao97/VieNeu-TTS.

Loads Vieneu() once per job manifest for fast multi-speaker synthesis.
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path
from typing import Any

from vieneu import Vieneu


def main() -> int:
    parser = argparse.ArgumentParser(description="Batch VieNeu-TTS synthesizer.")
    parser.add_argument("--manifest", required=True, help="JSON list of TTS items.")
    args = parser.parse_args()

    items: list[dict[str, Any]] = json.loads(Path(args.manifest).read_text(encoding="utf-8"))
    if not items:
        return 0

    print(f"[vieneu_batch] Loading VieNeu-TTS once for {len(items)} dialogue lines...")
    tts = Vieneu()

    available_ids: set[str] = set()
    try:
        for _desc, vid in tts.list_preset_voices():
            available_ids.add(vid)
    except Exception:
        pass

    for idx, item in enumerate(items, start=1):
        out_wav = Path(item["out_wav"])
        out_wav.parent.mkdir(parents=True, exist_ok=True)
        text = item["text"]
        voice = (item.get("voice") or "").strip()
        ref_audio = (item.get("ref_audio") or "").strip()
        ref_text = (item.get("ref_text") or "").strip()

        kwargs: dict[str, Any] = {}
        if ref_audio:
            kwargs["ref_audio"] = str(Path(ref_audio).resolve())
            if ref_text:
                kwargs["ref_text"] = ref_text
        elif voice:
            if available_ids and voice not in available_ids:
                print(f"[vieneu_batch] WARNING: preset '{voice}' not found; using default voice.")
            else:
                kwargs["voice"] = voice

        print(f"[vieneu_batch] ({idx}/{len(items)}) voice={voice or 'default'} -> {out_wav.name}")
        try:
            audio = tts.infer(text=text, **kwargs)
        except TypeError:
            # Fallback for older SDK signatures
            audio = tts.infer(text, **kwargs)
        tts.save(audio, str(out_wav))

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
