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
_VN_PAUSE_WORDS_RE = re.compile(r"\s+(?=(?:nhưng|mà|chứ|nên|vì|để|thì|rồi|còn)\s+)", re.IGNORECASE)


def _pause_for_chunk(chunk: str, pause_scale: float) -> float:
    s = chunk.strip()
    if s.endswith("...") or s.endswith("…"):
        base = 0.34
    elif s.endswith(":"):
        base = 0.34
    elif s.endswith("!") or s.endswith("?"):
        base = 0.30
    elif s.endswith(".") or s.endswith(";"):
        base = 0.26
    elif s.endswith(","):
        base = 0.14
    else:
        base = 0.10
    return round(base * max(0.5, min(1.5, float(pause_scale))), 3)


def _sanitize_infer_text(chunk: str, is_final: bool) -> str:
    """Replace trailing ellipsis so VieNeu-TTS never stalls or truncates words before '...'."""
    s = re.sub(r"\s+", " ", (chunk or "")).strip()
    if s.endswith("...") or s.endswith("…"):
        s = re.sub(r"(?:\.\.\.|…)+$", "." if is_final else ",", s).strip()
    return s


def _split_long_clause(text: str, max_chars: int) -> list[str]:
    """Recursively split any comma-free clause exceeding max_chars on VN pause conjunctions or word midpoints."""
    s = text.strip()
    if len(s) <= max_chars:
        return [s] if s else []

    # First try splitting on natural Vietnamese pause words
    conj_parts = [p.strip() for p in _VN_PAUSE_WORDS_RE.split(s) if p.strip()]
    if len(conj_parts) > 1:
        packed: list[str] = []
        buf = ""
        for part in conj_parts:
            cand = f"{buf} {part}".strip() if buf else part
            if len(cand) <= max_chars:
                buf = cand
            else:
                if buf:
                    packed.append(buf)
                buf = part
        if buf:
            packed.append(buf)
        if len(packed) > 1:
            out: list[str] = []
            for p in packed:
                out.extend(_split_long_clause(p, max_chars))
            return out

    # Fallback: split cleanly near midpoint on a word boundary
    words = s.split()
    if len(words) <= 1:
        return [s]
    mid_char = len(s) // 2
    best_i = 1
    best_dist = len(s)
    acc = 0
    for i in range(1, len(words)):
        acc += len(words[i - 1]) + (1 if i > 1 else 0)
        dist = abs(acc - mid_char)
        if dist < best_dist:
            best_dist = dist
            best_i = i
    left = " ".join(words[:best_i]).strip()
    right = " ".join(words[best_i:]).strip()
    return _split_long_clause(left, max_chars) + _split_long_clause(right, max_chars)


def split_dramatic_chunks(
    text: str,
    max_chars: int = 88,
    pause_scale: float = 1.0,
) -> list[tuple[str, float]]:
    """Split Vietnamese narration/dialogue into expressive beats strictly <= max_chars with pause timings."""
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
                    final_beats.extend(_split_long_clause(buf, max_chars))
                if len(part) > max_chars:
                    final_beats.extend(_split_long_clause(part, max_chars))
                    buf = ""
                else:
                    buf = part
        if buf:
            final_beats.extend(_split_long_clause(buf, max_chars))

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
    """Trim dead leading/trailing silence adaptively while protecting quiet Vietnamese ending syllables."""
    if len(wav_f32) == 0 or sr <= 0:
        return wav_f32

    mono = np.abs(wav_f32[:, 0]) if wav_f32.ndim > 1 else np.abs(wav_f32)
    win = max(1, int(0.010 * sr))
    hop = max(1, win // 2)
    if len(mono) <= win * 2:
        return wav_f32

    peak = float(np.max(mono))
    eff_thresh = min(0.0035, max(0.0012, peak * 0.018))

    active_starts: list[int] = []
    for pos in range(0, len(mono) - win + 1, hop):
        rms = float(np.sqrt(np.mean(mono[pos : pos + win] ** 2)))
        if rms >= eff_thresh:
            active_starts.append(pos)

    if not active_starts:
        return wav_f32

    lead_cushion = int(0.045 * sr)
    tail_cushion = int(0.115 * sr)
    start_idx = max(0, active_starts[0] - lead_cushion)
    end_idx = min(len(wav_f32), active_starts[-1] + win + tail_cushion)
    trimmed = wav_f32[start_idx:end_idx].copy()

    lead_fade = min(int(0.008 * sr), len(trimmed) // 6)
    tail_fade = min(int(0.015 * sr), len(trimmed) // 4)
    if lead_fade > 1:
        ramp_l = np.linspace(0.0, 1.0, lead_fade, dtype=np.float32)
        if trimmed.ndim > 1:
            ramp_l = ramp_l[:, None]
        trimmed[:lead_fade] *= ramp_l
    if tail_fade > 1:
        ramp_r = np.linspace(1.0, 0.0, tail_fade, dtype=np.float32)
        if trimmed.ndim > 1:
            ramp_r = ramp_r[:, None]
        trimmed[-tail_fade:] *= ramp_r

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


def _split_midpoint_pair(text: str) -> tuple[str, str]:
    """Split text cleanly near its midpoint (preferring a comma, otherwise word boundary)."""
    s = text.strip()
    comma_hits = [m.start() for m in re.finditer(r",\s+", s)]
    if comma_hits:
        mid = len(s) // 2
        best_c = min(comma_hits, key=lambda idx: abs(idx - mid))
        left = s[: best_c + 1].strip()
        right = s[best_c + 1 :].strip()
        if left and right:
            return left, right
    words = s.split()
    if len(words) <= 1:
        return s, ""
    mid_i = max(1, len(words) // 2)
    return " ".join(words[:mid_i]).strip(), " ".join(words[mid_i:]).strip()


def _infer_chunk_safe(
    tts: Any,
    chunk_text: str,
    is_final: bool,
    base_kwargs: dict[str, Any],
    tmp_base: Path,
    tmp_paths: list[Path],
    depth: int = 0,
) -> tuple[np.ndarray, int]:
    """Synthesize a chunk with ellipsis sanitization and automatic split-retry if cutoff is detected."""
    infer_text = _sanitize_infer_text(chunk_text, is_final=is_final)
    tmp_wav = tmp_base.with_name(f"{tmp_base.stem}.d{depth}.wav")
    tmp_paths.append(tmp_wav)
    try:
        audio = tts.infer(text=infer_text, **base_kwargs)
    except TypeError:
        audio = tts.infer(infer_text, **base_kwargs)
    tts.save(audio, str(tmp_wav))

    arr, sr = _read_wav_f32(tmp_wav)
    dur = len(arr) / float(max(1, sr))
    n_words = len(infer_text.split())
    tail_n = max(1, int(0.035 * sr))
    tail_rms = float(np.sqrt(np.mean(arr[-tail_n:] ** 2))) if len(arr) > 0 else 0.0

    suspected_cutoff = (
        depth < 2
        and n_words >= 7
        and (dur < n_words * 0.145 or (tail_rms > 0.045 and dur > 3.2))
    )
    if suspected_cutoff:
        left, right = _split_midpoint_pair(chunk_text)
        if left and right:
            print(
                f"[vieneu_batch] WARNING: detected possible cutoff "
                f"(dur={dur:.2f}s, words={n_words}, tail_rms={tail_rms:.3f}) -> splitting & retrying"
            )
            a_l, sr_l = _infer_chunk_safe(
                tts, left, False, base_kwargs, tmp_base.with_name(f"{tmp_base.stem}_L"), tmp_paths, depth + 1
            )
            a_r, sr_r = _infer_chunk_safe(
                tts, right, is_final, base_kwargs, tmp_base.with_name(f"{tmp_base.stem}_R"), tmp_paths, depth + 1
            )
            gap = np.zeros(int(round(0.08 * sr_l)), dtype=np.float32)
            return np.concatenate([a_l, gap, a_r]), sr_r

    return trim_edge_silence(arr, sr), sr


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

        chunks = split_dramatic_chunks(text, max_chars=88, pause_scale=pause_scale)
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
                tmp_base = out_wav.with_name(f"{out_wav.stem}.chk{c_i:02d}.wav")
                is_final = c_i == len(chunks) - 1
                arr, sr = _infer_chunk_safe(tts, chunk_text, is_final, base_kwargs, tmp_base, tmp_paths, depth=0)
                native_sr = sr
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
