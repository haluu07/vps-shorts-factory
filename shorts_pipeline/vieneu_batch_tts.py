"""Single-load batch Vietnamese TTS synthesizer using pnnbao97/VieNeu-TTS.

Features dramatic beat-by-beat Vietnamese clause chunking, silence trimming,
micro-fades, optional denoised zero-shot voice cloning, and temperature tuning.
"""

from __future__ import annotations

import argparse
import inspect
import json
import re
import wave
from pathlib import Path
from typing import Any

import numpy as np
try:
    from vieneu import Vieneu
except ImportError:  # Allows importing chunking/WAV helpers on hosts without vieneu SDK
    Vieneu = None

_BEAT_RE = re.compile(r".+?(?:\.\.\.|…|[.!?:;])(?=\s|$)|.+$")
_COMMA_SPLIT_RE = re.compile(r"(?<=,)\s+")


def _pause_for_chunk(chunk: str, pause_scale: float) -> float:
    s = chunk.strip()
    if s.endswith("...") or s.endswith("…"):
        base = 0.42
    elif s.endswith(":"):
        base = 0.34
    elif s.endswith("!") or s.endswith("?"):
        base = 0.30
    elif s.endswith(".") or s.endswith(";"):
        base = 0.26
    elif s.endswith(","):
        base = 0.14
    else:
        base = 0.20
    return round(base * max(0.5, min(1.5, float(pause_scale))), 3)


def split_dramatic_chunks(
    text: str,
    max_chars: int = 135,
    pause_scale: float = 1.0,
) -> list[tuple[str, float]]:
    """Split Vietnamese narration/dialogue into expressive beats with pause timings."""
    cleaned = re.sub(r"\s+", " ", (text or "")).strip()
    if not cleaned:
        return []

    raw_beats = [m.group(0).strip() for m in _BEAT_RE.finditer(cleaned) if m.group(0).strip()]
    final_beats: list[str] = []

    for beat in raw_beats:
        if len(beat) <= max_chars:
            final_beats.append(beat)
            continue

        sub_parts = [p.strip() for p in _COMMA_SPLIT_RE.split(beat) if p.strip()]
        buf = ""
        for part in sub_parts:
            cand = f"{buf} {part}".strip() if buf else part
            if len(cand) <= max_chars:
                buf = cand
            else:
                if buf:
                    final_beats.append(buf)
                buf = part
        if buf:
            final_beats.append(buf)

    out: list[tuple[str, float]] = []
    for idx, b in enumerate(final_beats):
        gap = 0.0 if idx == len(final_beats) - 1 else _pause_for_chunk(b, pause_scale)
        out.append((b, gap))
    return out


def trim_edge_silence(
    wav_f32: np.ndarray,
    sr: int,
    thresh: float = 0.008,
) -> np.ndarray:
    """Trim dead leading/trailing silence while keeping 35ms cushion + 10ms micro-fades."""
    if len(wav_f32) == 0 or sr <= 0:
        return wav_f32

    mono = np.abs(wav_f32[:, 0]) if wav_f32.ndim > 1 else np.abs(wav_f32)
    win = max(1, int(0.010 * sr))
    hop = max(1, win // 2)
    if len(mono) <= win * 2:
        return wav_f32

    active_starts: list[int] = []
    for pos in range(0, len(mono) - win + 1, hop):
        rms = float(np.sqrt(np.mean(mono[pos : pos + win] ** 2)))
        if rms >= thresh:
            active_starts.append(pos)

    if not active_starts:
        return wav_f32

    cushion = int(0.035 * sr)
    start_idx = max(0, active_starts[0] - cushion)
    end_idx = min(len(wav_f32), active_starts[-1] + win + cushion)
    trimmed = wav_f32[start_idx:end_idx].copy()

    fade_n = min(int(0.010 * sr), len(trimmed) // 4)
    if fade_n > 1:
        ramp = np.linspace(0.0, 1.0, fade_n, dtype=np.float32)
        if trimmed.ndim > 1:
            ramp = ramp[:, None]
        trimmed[:fade_n] *= ramp
        trimmed[-fade_n:] *= ramp[::-1]

    return trimmed


def _read_wav_f32(path: Path) -> tuple[np.ndarray, int]:
    with wave.open(str(path), "rb") as wf:
        sr = wf.getframerate()
        nch = wf.getnchannels()
        sw = wf.getsampwidth()
        raw = wf.readframes(wf.getnframes())

    if sw == 2:
        arr = np.frombuffer(raw, dtype="<i2").astype(np.float32) / 32768.0
    elif sw == 4:
        arr = np.frombuffer(raw, dtype="<i4").astype(np.float32) / 2147483648.0
    else:
        arr = (np.frombuffer(raw, dtype=np.uint8).astype(np.float32) - 128.0) / 128.0

    if nch > 1:
        arr = arr.reshape(-1, nch)
        arr = np.mean(arr, axis=1)
    return arr.astype(np.float32), sr


def _write_wav_f32_mono(path: Path, samples: np.ndarray, sr: int) -> None:
    pcm16 = np.clip(samples * 32767.0, -32768.0, 32767.0).astype("<i2")
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm16.tobytes())


def main() -> int:
    parser = argparse.ArgumentParser(description="Batch VieNeu-TTS synthesizer.")
    parser.add_argument("--manifest", required=True, help="JSON list of TTS items.")
    args = parser.parse_args()

    items: list[dict[str, Any]] = json.loads(Path(args.manifest).read_text(encoding="utf-8"))
    if not items:
        return 0

    print(f"[vieneu_batch] Loading VieNeu-TTS once for {len(items)} dialogue lines...")
    if Vieneu is None:
        raise RuntimeError("vieneu package not installed in this Python environment.")
    tts = Vieneu()

    available_ids: set[str] = set()
    try:
        for _desc, vid in tts.list_preset_voices():
            available_ids.add(vid)
    except Exception:
        pass

    try:
        infer_params = set(inspect.signature(tts.infer).parameters.keys())
    except Exception:
        infer_params = set()

    for idx, item in enumerate(items, start=1):
        out_wav = Path(item["out_wav"])
        out_wav.parent.mkdir(parents=True, exist_ok=True)
        if out_wav.exists() and out_wav.stat().st_size > 8000:
            try:
                with wave.open(str(out_wav), "rb") as wf:
                    if wf.getnframes() > 800:
                        print(f"[vieneu_batch] ({idx}/{len(items)}) SKIP cached -> {out_wav.name}")
                        continue
            except Exception:
                pass
        text = item["text"]
        voice = (item.get("voice") or "").strip()
        ref_audio = (item.get("ref_audio") or "").strip()
        ref_text = (item.get("ref_text") or "").strip()
        pause_scale = float(item.get("pause_scale", 1.0))

        base_kwargs: dict[str, Any] = {}
        if ref_audio:
            base_kwargs["ref_audio"] = str(Path(ref_audio).resolve())
            if ref_text and ("ref_text" in infer_params or not infer_params):
                base_kwargs["ref_text"] = ref_text
            if "denoise" in infer_params:
                base_kwargs["denoise"] = True
        elif voice:
            if available_ids and voice not in available_ids:
                print(f"[vieneu_batch] WARNING: preset '{voice}' not found; using default voice.")
            else:
                base_kwargs["voice"] = voice

        if "temperature" in infer_params and item.get("temperature") is not None:
            base_kwargs["temperature"] = float(item["temperature"])

        chunks = split_dramatic_chunks(text, max_chars=135, pause_scale=pause_scale)
        if not chunks:
            chunks = [(text, 0.0)]

        print(
            f"[vieneu_batch] ({idx}/{len(items)}) voice={voice or 'clone'} beats={len(chunks)} -> {out_wav.name}"
        )

        stitched_parts: list[np.ndarray] = []
        native_sr = 24000
        tmp_paths: list[Path] = []

        try:
            for c_i, (chunk_text, pause_sec) in enumerate(chunks):
                tmp_wav = out_wav.with_name(f"{out_wav.stem}.chk{c_i:02d}.wav")
                tmp_paths.append(tmp_wav)
                try:
                    audio = tts.infer(text=chunk_text, **base_kwargs)
                except TypeError:
                    audio = tts.infer(chunk_text, **base_kwargs)
                tts.save(audio, str(tmp_wav))

                arr, sr = _read_wav_f32(tmp_wav)
                native_sr = sr
                arr = trim_edge_silence(arr, sr)
                stitched_parts.append(arr)
                if pause_sec > 0.01:
                    stitched_parts.append(np.zeros(int(round(pause_sec * sr)), dtype=np.float32))
        finally:
            for tp in tmp_paths:
                tp.unlink(missing_ok=True)

        merged = np.concatenate(stitched_parts) if len(stitched_parts) > 1 else stitched_parts[0]
        _write_wav_f32_mono(out_wav, merged, native_sr)

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
