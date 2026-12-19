"""Single-load batch Vietnamese TTS synthesizer using pnnbao97/VieNeu-TTS.

Features dramatic beat-by-beat Vietnamese clause chunking, silence trimming,
micro-fades, optional denoised zero-shot voice cloning, and temperature tuning.
"""

from __future__ import annotations

import argparse
import hashlib
import inspect
import json
import os
import re
import subprocess
import wave
from pathlib import Path
from typing import Any

import numpy as np
try:
    import vieneu as _vieneu_mod
    from vieneu import Vieneu
except ImportError:  # Allows importing chunking/WAV helpers on hosts without vieneu SDK
    _vieneu_mod = None
    Vieneu = None

_BEAT_RE = re.compile(r".+?(?:\.\.\.|…|[.!?:;])(?=\s|$)|.+$")
_COMMA_SPLIT_RE = re.compile(r"(?<=,)\s+")
_VN_PAUSE_WORDS_RE = re.compile(r"\s+(?=(?:nhưng|mà|chứ|nên|vì|để|thì|rồi|còn)\s+)", re.IGNORECASE)

# Phonetic Vietnamese map applied ONLY to the string sent to tts.infer(), never to subtitles.
_VN_TTS_PHONETIC_RULES: list[tuple[re.Pattern[str], str]] = [
    (re.compile(r"\bPark\s+Hyatt\b", re.IGNORECASE), "pác hai ắt"),
    (re.compile(r"\bPUBG\b", re.IGNORECASE), "pắp di"),
    (re.compile(r"\bRefund\b", re.IGNORECASE), "ri phân"),
    (re.compile(r"\bQNT\b", re.IGNORECASE), "quy en ti"),
    (re.compile(r"\bNhism\b", re.IGNORECASE), "nhím"),
    (re.compile(r"\bRambo\b", re.IGNORECASE), "ram bô"),
    (re.compile(r"\bMixi\b", re.IGNORECASE), "mi xi"),
    (re.compile(r"\bPGI\.?\b", re.IGNORECASE), "pi gi ai"),
    (re.compile(r"\bOGN\b", re.IGNORECASE), "ô gi en"),
    (re.compile(r"\bEVOS\b", re.IGNORECASE), "i vót"),
    (re.compile(r"\bGTA\b", re.IGNORECASE), "gờ tê a"),
    (re.compile(r"\bJIB\b", re.IGNORECASE), "gi ai bi"),
    (re.compile(r"\bSEA\b"), "si"),
    (re.compile(r"\bMC\b"), "em xi"),
    (re.compile(r"\bFC\b"), "ép xê"),
    (re.compile(r"\bH2\b", re.IGNORECASE), "hát hai"),
    (re.compile(r"\bLondon\b", re.IGNORECASE), "luân đôn"),
    (re.compile(r"\bYouTube\b", re.IGNORECASE), "diu túp"),
    (re.compile(r"\bGaming\b", re.IGNORECASE), "ghêm minh"),
    (re.compile(r"\bStreamer\b", re.IGNORECASE), "sờ trim mơ"),
    (re.compile(r"\bstream\b", re.IGNORECASE), "sờ trim"),
    (re.compile(r"\bclip\b", re.IGNORECASE), "cờ líp"),
    (re.compile(r"\bview\b", re.IGNORECASE), "viu"),
    (re.compile(r"\bvlog\b", re.IGNORECASE), "vê lốc"),
    (re.compile(r"\bmic\b", re.IGNORECASE), "mích"),
    (re.compile(r"\bchill\b", re.IGNORECASE), "chiu"),
    (re.compile(r"\bdrama\b", re.IGNORECASE), "đờ ra ma"),
    (re.compile(r"\bgame\b", re.IGNORECASE), "ghêm"),
    (re.compile(r"\bteam\b", re.IGNORECASE), "tim"),
    (re.compile(r"\bfan\b", re.IGNORECASE), "phan"),
    (re.compile(r"\bhot\b", re.IGNORECASE), "hót"),
    (re.compile(r"\btop\b", re.IGNORECASE), "tóp"),
    (re.compile(r"\bFox\b", re.IGNORECASE), "phốc"),
]


def normalize_vn_tts_text(text: str) -> str:
    """Convert common English/gaming/acronym tokens into natural Vietnamese phonetic spellings for TTS."""
    s = re.sub(r"\s+", " ", (text or "")).strip()
    if not s:
        return s
    for pat, repl in _VN_TTS_PHONETIC_RULES:
        s = pat.sub(repl, s)
    return re.sub(r"\s+", " ", s).strip()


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


def _sha256_file_short(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as fh:
        for chunk in iter(lambda: fh.read(1 << 16), b""):
            h.update(chunk)
    return h.hexdigest()[:12]


def _load_audio_mono_24k(path: Path) -> tuple[np.ndarray, int]:
    """Read WAV natively; fall back to ffmpeg mono 24kHz PCM16 decode for any other format."""
    try:
        arr, sr = _read_wav_f32(path)
        if sr == 24000:
            return arr, sr
    except Exception:
        pass
    cmd = [
        "ffmpeg",
        "-y",
        "-v",
        "error",
        "-i",
        str(path),
        "-ac",
        "1",
        "-ar",
        "24000",
        "-f",
        "f32le",
        "-acodec",
        "pcm_f32le",
        "pipe:1",
    ]
    proc = subprocess.run(cmd, capture_output=True, check=True)
    arr = np.frombuffer(proc.stdout, dtype=np.float32).copy()
    return arr, 24000


def _prepare_ref_audio(
    ref_audio_path: Path,
    ref_text: str,
    prep_dir: Path,
    prep_cache: dict[tuple[str, bool], Path],
) -> Path:
    """Condition reference audio (mono 24kHz, conservative trim, <=7.6s pause-cut when no ref_text, gentle peak norm)."""
    resolved = ref_audio_path.resolve()
    has_text = bool((ref_text or "").strip())
    ck = (str(resolved), has_text)
    if ck in prep_cache and prep_cache[ck].is_file():
        return prep_cache[ck]

    prep_dir.mkdir(parents=True, exist_ok=True)
    src_hash = _sha256_file_short(resolved)
    tag = "full" if has_text else "auto"
    out_path = prep_dir / f"{resolved.stem}_{src_hash}_{tag}.prep.wav"
    if out_path.is_file() and out_path.stat().st_size > 4096:
        prep_cache[ck] = out_path
        return out_path

    arr, sr = _load_audio_mono_24k(resolved)
    orig_dur = len(arr) / float(max(1, sr))
    if len(arr) == 0:
        return resolved

    # Conservative silence trim preserving natural breath onset/offset
    win = max(1, int(0.015 * sr))
    hop = max(1, win // 2)
    peak_raw = float(np.max(np.abs(arr)))
    if len(arr) > win * 4 and peak_raw > 1e-4:
        thr = max(0.002, peak_raw * 0.015)
        active = [
            pos
            for pos in range(0, len(arr) - win + 1, hop)
            if float(np.sqrt(np.mean(arr[pos : pos + win] ** 2))) >= thr
        ]
        if active:
            s_idx = max(0, active[0] - int(0.08 * sr))
            e_idx = min(len(arr), active[-1] + win + int(0.14 * sr))
            arr = arr[s_idx:e_idx].copy()

    # If no manual transcript binds the full clip, cap >7.8s at the quietest pause in [5.0s, 7.6s]
    cur_dur = len(arr) / float(max(1, sr))
    if not has_text and cur_dur > 7.8:
        lo = min(len(arr) - 1, int(5.0 * sr))
        hi = min(len(arr), int(7.6 * sr))
        step = max(1, int(0.02 * sr))
        search_win = max(1, int(0.06 * sr))
        best_pos = hi
        best_rms = float("inf")
        for pos in range(lo, max(lo + 1, hi - search_win), step):
            rms = float(np.sqrt(np.mean(arr[pos : pos + search_win] ** 2)))
            if rms < best_rms:
                best_rms = rms
                best_pos = pos + search_win // 2
        arr = arr[:best_pos].copy()
        fade = min(int(0.020 * sr), len(arr) // 4)
        if fade > 1:
            arr[-fade:] *= np.linspace(1.0, 0.0, fade, dtype=np.float32)

    # Gentle peak normalization to -3.0 dBFS (0.708) only if too hot or too quiet
    peak = float(np.max(np.abs(arr)))
    if peak > 1e-4 and (peak > 0.85 or peak < 0.20):
        arr = np.clip(arr * (0.708 / peak), -0.98, 0.98).astype(np.float32)
        peak = float(np.max(np.abs(arr)))

    _write_wav_f32_mono(out_path, arr, sr)
    prep_dur = len(arr) / float(max(1, sr))
    print(
        f"[vieneu_batch] Prepared ref_audio={resolved.name} -> {out_path.name} "
        f"(dur={orig_dur:.2f}s->{prep_dur:.2f}s, sr={sr}, peak={peak:.2f})"
    )
    prep_cache[ck] = out_path
    return out_path


_ASR_CACHE: dict[str, Any] = {}
_ASR_MISSING_LOGGED = False


def _load_audio_mono_16k(path: Path) -> np.ndarray:
    """Decode audio via ffmpeg to mono 16kHz float32 numpy array (bypasses PyAV for faster_whisper)."""
    cmd = [
        "ffmpeg", "-y", "-v", "error", "-i", str(path),
        "-ac", "1", "-ar", "16000",
        "-f", "f32le", "-acodec", "pcm_f32le", "pipe:1",
    ]
    proc = subprocess.run(cmd, capture_output=True, check=True)
    return np.frombuffer(proc.stdout, dtype=np.float32).copy()


def _auto_transcribe_ref_audio(
    orig_ref_path: Path,
    prepared_ref_path: Path,
    enabled: bool = True,
) -> str:
    """Resolve ref_text from sidecar .txt or local ASR (faster_whisper / whisper / transformers)."""
    global _ASR_MISSING_LOGGED
    for cand_txt in (prepared_ref_path.with_suffix(".txt"), orig_ref_path.with_suffix(".txt")):
        if cand_txt.is_file():
            try:
                txt = re.sub(r"\s+", " ", cand_txt.read_text(encoding="utf-8")).strip()
                if txt:
                    return txt
            except Exception:
                pass
    if not enabled:
        return ""

    cache_txt = prepared_ref_path.with_suffix(".txt")
    # 1) Try faster_whisper
    if _ASR_CACHE.get("backend") != "none":
        try:
            if "backend" not in _ASR_CACHE:
                from faster_whisper import WhisperModel  # type: ignore[import-not-found]
                model_dir = os.environ.get("VIENEU_ASR_MODEL", "small")
                mdl = WhisperModel(model_dir, device="auto", compute_type="int8")
                _ASR_CACHE["model"] = mdl
                _ASR_CACHE["backend"] = "faster_whisper"
            if _ASR_CACHE.get("backend") == "faster_whisper":
                audio_16k = _load_audio_mono_16k(prepared_ref_path)
                segs, _info = _ASR_CACHE["model"].transcribe(audio_16k, language="vi", beam_size=5)
                txt = re.sub(r"\s+", " ", " ".join(s.text.strip() for s in segs)).strip()
                if txt:
                    cache_txt.write_text(txt, encoding="utf-8")
                    print(f"[vieneu_batch] Auto-transcribed ref_text (faster_whisper): {txt!r}")
                    return txt
        except ImportError:
            pass
        except Exception as exc:
            print(f"[vieneu_batch] WARNING: faster_whisper auto-transcribe failed: {exc}")

        # 2) Try openai-whisper
        try:
            if "backend" not in _ASR_CACHE:
                import whisper  # type: ignore[import-not-found]
                model_name = os.environ.get("VIENEU_ASR_MODEL", "small")
                mdl = whisper.load_model(model_name)
                _ASR_CACHE["model"] = mdl
                _ASR_CACHE["backend"] = "whisper"
            if _ASR_CACHE.get("backend") == "whisper":
                res = _ASR_CACHE["model"].transcribe(str(prepared_ref_path), language="vi", fp16=False)
                txt = re.sub(r"\s+", " ", str(res.get("text") or "")).strip()
                if txt:
                    cache_txt.write_text(txt, encoding="utf-8")
                    print(f"[vieneu_batch] Auto-transcribed ref_text (whisper): {txt!r}")
                    return txt
        except ImportError:
            pass
        except Exception as exc:
            print(f"[vieneu_batch] WARNING: whisper auto-transcribe failed: {exc}")

        # 3) Try transformers ASR pipeline (PhoWhisper / Whisper)
        try:
            if "backend" not in _ASR_CACHE:
                from transformers import pipeline as hf_pipeline  # type: ignore[import-not-found]
                model_id = os.environ.get("VIENEU_ASR_MODEL", "vinai/PhoWhisper-small")
                mdl = hf_pipeline(
                    "automatic-speech-recognition",
                    model=model_id,
                    device=0 if os.environ.get("CUDA_VISIBLE_DEVICES", "") not in ("", "-1") else -1,
                )
                _ASR_CACHE["model"] = mdl
                _ASR_CACHE["backend"] = "transformers"
            if _ASR_CACHE.get("backend") == "transformers":
                res = _ASR_CACHE["model"](str(prepared_ref_path))
                txt = re.sub(r"\s+", " ", str((res or {}).get("text") or "")).strip()
                if txt:
                    cache_txt.write_text(txt, encoding="utf-8")
                    print(f"[vieneu_batch] Auto-transcribed ref_text (transformers): {txt!r}")
                    return txt
        except ImportError:
            pass
        except Exception as exc:
            print(f"[vieneu_batch] WARNING: transformers auto-transcribe failed: {exc}")

        if "backend" not in _ASR_CACHE:
            _ASR_CACHE["backend"] = "none"

    if not _ASR_MISSING_LOGGED:
        _ASR_MISSING_LOGGED = True
        print(
            "[vieneu_batch] TIP: no local ASR (faster-whisper/whisper/transformers) found for auto ref_text; "
            f"add sidecar '{orig_ref_path.with_suffix('.txt').name}' with exact transcript (or pip install faster-whisper) "
            "for maximum clone alignment."
        )
    return ""


def _build_clone_kwargs(
    tts: Any,
    ref_audio_path: Path,
    ref_text: str,
    infer_params: set[str],
    temperature: float | None,
    encoded_ref_cache: dict[str, Any],
    *,
    ref_denoise: bool = False,
) -> dict[str, Any]:
    """Build kwargs strictly for VieNeu zero-shot voice cloning (never passes a preset voice name)."""
    resolved = ref_audio_path.resolve()
    if not resolved.is_file() or resolved.stat().st_size <= 4096:
        raise FileNotFoundError(f"Invalid reference audio for cloning: {resolved}")

    kwargs: dict[str, Any] = {}
    if "ref_audio" in infer_params or not infer_params:
        kwargs["ref_audio"] = str(resolved)
        if ref_text and ("ref_text" in infer_params or not infer_params):
            kwargs["ref_text"] = ref_text
        if "denoise" in infer_params:
            kwargs["denoise"] = bool(ref_denoise)
    elif hasattr(tts, "encode_reference"):
        cache_key = str(resolved)
        if cache_key not in encoded_ref_cache:
            encoded_ref_cache[cache_key] = tts.encode_reference(cache_key)
        kwargs["voice"] = encoded_ref_cache[cache_key]
        if ref_text and "ref_text" in infer_params:
            kwargs["ref_text"] = ref_text
    else:
        raise RuntimeError(
            "Installed VieNeu-TTS infer() does not expose 'ref_audio' and has no encode_reference()."
        )

    eff_temp = 0.60 if temperature is None else min(0.75, max(0.35, float(temperature)))
    if "temperature" in infer_params:
        kwargs["temperature"] = eff_temp
    if "top_p" in infer_params:
        kwargs["top_p"] = 0.85
    if "repetition_penalty" in infer_params:
        kwargs["repetition_penalty"] = 1.12
    return kwargs


def _build_preset_kwargs(
    voice: str,
    available_ids: set[str],
    infer_params: set[str],
    temperature: float | None,
) -> dict[str, Any]:
    """Build kwargs strictly for built-in VieNeu preset voice synthesis (never passes ref_audio)."""
    kwargs: dict[str, Any] = {}
    if voice:
        if available_ids and voice not in available_ids:
            print(f"[vieneu_batch] WARNING: preset '{voice}' not found; using default voice.")
        else:
            kwargs["voice"] = voice
    if "temperature" in infer_params and temperature is not None:
        kwargs["temperature"] = float(temperature)
    return kwargs


def _call_infer_compat(tts: Any, infer_text: str, kwargs: dict[str, Any]) -> Any:
    try:
        return tts.infer(text=infer_text, **kwargs)
    except (TypeError, KeyError):
        if (
            hasattr(tts, "get_preset_voice")
            and isinstance(kwargs.get("voice"), str)
            and "ref_audio" not in kwargs
        ):
            retry_kwargs = dict(kwargs)
            retry_kwargs["voice"] = tts.get_preset_voice(kwargs["voice"])
            try:
                return tts.infer(text=infer_text, **retry_kwargs)
            except TypeError:
                return tts.infer(infer_text, **retry_kwargs)
        return tts.infer(infer_text, **kwargs)


def _pace_score(sec_per_word: float) -> float:
    """Lower is better; rewards natural Vietnamese cadence in [0.22, 0.52] s/word around 0.30."""
    if 0.22 <= sec_per_word <= 0.52:
        return abs(sec_per_word - 0.30)
    return 1.0 + abs(sec_per_word - 0.30)


def _infer_chunk_safe(
    tts: Any,
    chunk_text: str,
    is_final: bool,
    base_kwargs: dict[str, Any],
    tmp_base: Path,
    tmp_paths: list[Path],
    depth: int = 0,
) -> tuple[np.ndarray, int]:
    """Synthesize a chunk with VN phonetic normalization, speech-rate/intelligibility guard, and split-retry."""
    infer_text = normalize_vn_tts_text(_sanitize_infer_text(chunk_text, is_final=is_final))
    n_words = max(1, len(infer_text.split()))

    def _run_attempt(attempt_idx: int, kw: dict[str, Any]) -> tuple[np.ndarray, int, float, float, float]:
        tmp_wav = tmp_base.with_name(f"{tmp_base.stem}.d{depth}.a{attempt_idx}.wav")
        tmp_paths.append(tmp_wav)
        audio = _call_infer_compat(tts, infer_text, kw)
        tts.save(audio, str(tmp_wav))
        raw_arr, raw_sr = _read_wav_f32(tmp_wav)
        trimmed = trim_edge_silence(raw_arr, raw_sr)
        dur = len(trimmed) / float(max(1, raw_sr))
        tail_n = max(1, int(0.035 * raw_sr))
        tail_rms = float(np.sqrt(np.mean(raw_arr[-tail_n:] ** 2))) if len(raw_arr) > 0 else 0.0
        spw = dur / float(n_words)
        return trimmed, raw_sr, dur, spw, tail_rms

    arr, sr, dur, spw, tail_rms = _run_attempt(0, base_kwargs)
    too_fast = n_words >= 4 and spw < 0.21
    too_slow = n_words >= 4 and spw > 0.85
    clipped_tail = tail_rms > 0.055 and dur > 3.0

    best = (arr, sr, dur, spw, tail_rms)
    best_kw = base_kwargs
    if depth == 0 and (too_fast or too_slow or clipped_tail):
        base_temp = base_kwargs.get("temperature")
        retry_temps: list[float] = []
        if isinstance(base_temp, (int, float)):
            t1 = max(0.45, round(float(base_temp) - 0.10, 2))
            if t1 not in (float(base_temp),):
                retry_temps.append(t1)
            if 0.45 not in retry_temps and abs(float(base_temp) - 0.45) > 0.01:
                retry_temps.append(0.45)
        else:
            retry_temps = [0.55]

        for r_idx, r_temp in enumerate(retry_temps[:2], start=1):
            retry_kw = dict(base_kwargs)
            if "temperature" in base_kwargs:
                retry_kw["temperature"] = r_temp
            print(
                f"[vieneu_batch] WARNING: pace/tail guard triggered "
                f"(dur={best[2]:.2f}s, words={n_words}, spw={best[3]:.3f}s/w, tail_rms={best[4]:.3f}) "
                f"-> retry #{r_idx} (temp={r_temp if 'temperature' in retry_kw else 'default'})"
            )
            cand = _run_attempt(r_idx, retry_kw)
            if _pace_score(cand[3]) < _pace_score(best[3]):
                best = cand
                best_kw = retry_kw
            if n_words >= 4 and 0.22 <= best[3] <= 0.65 and not (best[4] > 0.055 and best[2] > 3.0):
                break

    arr, sr, dur, spw, tail_rms = best
    still_bad = depth < 2 and n_words >= 7 and (spw < 0.21 or (tail_rms > 0.055 and dur > 3.0))
    if still_bad:
        left, right = _split_midpoint_pair(chunk_text)
        if left and right:
            print(
                f"[vieneu_batch] WARNING: chunk still rushed/clipped "
                f"(dur={dur:.2f}s, words={n_words}, spw={spw:.3f}s/w, tail_rms={tail_rms:.3f}) "
                "-> splitting & retrying"
            )
            a_l, sr_l = _infer_chunk_safe(
                tts, left, False, best_kw, tmp_base.with_name(f"{tmp_base.stem}_L"), tmp_paths, depth + 1
            )
            a_r, sr_r = _infer_chunk_safe(
                tts, right, is_final, best_kw, tmp_base.with_name(f"{tmp_base.stem}_R"), tmp_paths, depth + 1
            )
            gap = np.zeros(int(round(0.10 * sr_l)), dtype=np.float32)
            return np.concatenate([a_l, gap, a_r]), sr_r

    return arr, sr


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
        for entry in tts.list_preset_voices():
            if isinstance(entry, (list, tuple)) and len(entry) >= 2:
                available_ids.add(str(entry[1]))
            elif isinstance(entry, str):
                available_ids.add(entry)
    except Exception:
        pass

    try:
        infer_sig = inspect.signature(tts.infer)
        infer_params = set(infer_sig.parameters.keys())
        infer_sig_str = str(infer_sig)
    except Exception:
        infer_params = set()
        infer_sig_str = "(unknown)"

    v_ver = getattr(_vieneu_mod, "__version__", "?") if _vieneu_mod is not None else "?"
    print(
        f"[vieneu_batch] SDK version={v_ver} | infer{infer_sig_str} | "
        f"caps: ref_text={'ref_text' in infer_params} denoise={'denoise' in infer_params} "
        f"encode_reference={hasattr(tts, 'encode_reference')} add_voice={hasattr(tts, 'add_voice')}"
    )

    encoded_ref_cache: dict[str, Any] = {}
    ref_prep_cache: dict[tuple[str, bool], Path] = {}
    ref_prep_dir = Path(items[0]["out_wav"]).parent.parent / "ref_prep_cache"

    for idx, item in enumerate(items, start=1):
        out_wav = Path(item["out_wav"])
        out_wav.parent.mkdir(parents=True, exist_ok=True)
        speaker = (item.get("speaker") or "unknown").strip()
        ref_audio = (item.get("ref_audio") or "").strip()
        ref_text = (item.get("ref_text") or "").strip()
        ref_audio_hash = (item.get("ref_audio_hash") or "").strip()
        ref_denoise = bool(item.get("ref_denoise", False))
        auto_ref_text = bool(item.get("auto_ref_text", True))
        cache_key = (item.get("cache_key") or "").strip()
        mode = (item.get("mode") or ("clone" if ref_audio else "preset")).strip().lower()
        voice = (item.get("voice") or "").strip()

        if out_wav.exists() and out_wav.stat().st_size > 8000:
            try:
                with wave.open(str(out_wav), "rb") as wf:
                    if wf.getnframes() > 800:
                        print(
                            f"[vieneu_batch] ({idx}/{len(items)}) CACHE HIT speaker={speaker} "
                            f"mode={mode} key={cache_key[:12]} -> {out_wav.name}"
                        )
                        continue
            except Exception:
                pass

        text = item["text"]
        pause_scale = float(item.get("pause_scale", 1.0))
        temperature = item.get("temperature")
        default_max_chars = 135 if (mode == "clone" and ref_audio) else 110
        max_chars = int(item.get("max_chars") or default_max_chars)

        chunks = split_dramatic_chunks(text, max_chars=max_chars, pause_scale=pause_scale)
        if not chunks:
            chunks = [(text, 0.0)]

        if mode == "clone" and ref_audio:
            ref_path = Path(ref_audio).resolve()
            if ref_path.is_file() and ref_path.stat().st_size > 4096:
                prep_ref_path = _prepare_ref_audio(ref_path, ref_text, ref_prep_dir, ref_prep_cache)
                if not ref_text:
                    ref_text = _auto_transcribe_ref_audio(ref_path, prep_ref_path, enabled=auto_ref_text)
                base_kwargs = _build_clone_kwargs(
                    tts,
                    prep_ref_path,
                    ref_text,
                    infer_params,
                    float(temperature) if temperature is not None else None,
                    encoded_ref_cache,
                    ref_denoise=ref_denoise,
                )
                print(
                    f"[vieneu_batch] ({idx}/{len(items)}) speaker={speaker} mode=CLONE "
                    f"ref_audio={prep_ref_path} ref_hash={ref_audio_hash[:12]} "
                    f"denoise={ref_denoise} ref_text={'yes' if ref_text else 'no'} "
                    f"max_chars={max_chars} beats={len(chunks)} "
                    f"text={text[:48]!r} -> {out_wav.name}"
                )
            else:
                print(
                    f"[vieneu_batch] WARNING: speaker={speaker} ref_audio '{ref_audio}' missing/invalid "
                    f"-> falling back to preset voice='{voice or 'default'}'"
                )
                mode = "preset"
                base_kwargs = _build_preset_kwargs(
                    voice,
                    available_ids,
                    infer_params,
                    float(temperature) if temperature is not None else None,
                )
                print(
                    f"[vieneu_batch] ({idx}/{len(items)}) speaker={speaker} mode=PRESET "
                    f"voice={voice or 'default'} beats={len(chunks)} "
                    f"text={text[:48]!r} -> {out_wav.name}"
                )
        else:
            mode = "preset"
            base_kwargs = _build_preset_kwargs(
                voice,
                available_ids,
                infer_params,
                float(temperature) if temperature is not None else None,
            )
            print(
                f"[vieneu_batch] ({idx}/{len(items)}) speaker={speaker} mode=PRESET "
                f"voice={voice or 'default'} beats={len(chunks)} "
                f"text={text[:48]!r} -> {out_wav.name}"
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

        print(
            f"[vieneu_batch] ({idx}/{len(items)}) DONE speaker={speaker} mode={mode} -> {out_wav.name}"
        )
        merged = np.concatenate(stitched_parts) if len(stitched_parts) > 1 else stitched_parts[0]
        _write_wav_f32_mono(out_wav, merged, native_sr)

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
