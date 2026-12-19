#!/usr/bin/env python3
"""Automated Vietnamese streamer voice reference collector, scorer, transcriber & RVC dataset builder.

Features:
- Audits existing clean clips in `ref_voices_vieneu/` and sibling `../ai_film_rvc/dataset/<speaker>/`.
- Fetches additional clean solo speech from YouTube via `yt-dlp` (verified solo URLs + filtered search queries)
  whenever a speaker has less than `--target-minutes` of clean audio.
- Separates vocals (UVR5 `audio-separator` -> Demucs `htdemucs` -> gentle ffmpeg fallback).
- Segments audio cleanly on low-energy pauses into optimal VieNeu-TTS windows (5.0-7.5s) and ranks
  every candidate by SNR, speech ratio, clipping, RMS, clean boundary silence, and duration.
- Auto-transcribes top candidates in Vietnamese (`faster-whisper` -> `whisper` -> `transformers` PhoWhisper),
  writes `<speaker>_top{1..K}.wav` (mono 24kHz PCM16, -3 dBFS peak) + matching `.txt` transcripts + `manifest.json`.
- Optionally syncs all passing clean 3-10s clips (mono 40kHz PCM16) into `../ai_film_rvc/dataset/<speaker>/`
  so RVC `.pth` training has ample clean speech.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import math
import os
import re
import shutil
import subprocess
import sys
import wave
from pathlib import Path
from typing import Any
from urllib.parse import parse_qs, urlparse

import numpy as np

REF_SR = 24000
RVC_SR = 40000
IDEAL_REF_SEC = 6.2

SPEAKER_ALIASES: dict[str, str] = {
    "do_mixi": "domixi",
    "pino": "thayonip",
}

EXCLUDE_KEYWORDS: list[str] = [
    "nhạc", "nhac", "nhạc nền", "bgm", "lofi", "chill", "playlist", "instrumental",
    "không lời", "beat", "soundtrack", "ost", "1 hour", "1 hours", "full album",
    "tuyển tập", "music", "song", "remix", "karaoke", "music video", "mv official",
    "nhạc chế", "cover", "nonstop", "edm", "beats", "rap battle", "cùng ae", "cung ae",
    "anh em refund", "ae refund", "team refund", "mixicorp", "mukbang", "irl",
    "y.e.p", "yep", "check var", "reuniting", "a journey with", "cùng độ mixi",
    "cung do mixi", "collab", "var khoa", "refund brothers", "highlights", "highlight",
    "short", "#shorts", "reaction", "buồn", "khóc", "đẫm nước mắt", "chia tay",
]

SPEAKER_CATALOG: dict[str, dict[str, Any]] = {
    "domixi": {
        "display_name": "Độ Mixi",
        "gender": "male",
        "max_f0_hz": 175.0,
        "allowed_channels": ["mixigaming", "độ mixi", "do mixi"],
        "urls": [
            "https://www.youtube.com/watch?v=p5pxFbaMxSY",
            "https://www.youtube.com/watch?v=ngmDWcSAL1s",
        ],
        "queries": [
            "Độ Mixi tâm sự đêm khuya",
            "Độ Mixi talkshow phỏng vấn",
            "MixiGaming kể chuyện đời thường",
            "Độ Mixi nói chuyện giao lưu",
        ],
    },
    "nhism": {
        "display_name": "Nhism Refund Gaming",
        "gender": "male",
        "max_f0_hz": 175.0,
        "allowed_channels": ["nhism", "trần thái linh", "tran thai linh"],
        "urls": [
            "https://www.youtube.com/watch?v=ojfzLah0zfI",
            "https://www.youtube.com/watch?v=CkqxwIvueoE",
        ],
        "queries": [
            "NHISM TÂM SỰ CÂU CHUYỆN VỀ QUÊ ĂN TẾT",
            "CẬU BÉ NHISM VÀ COMBO ĐEN ĐỦI",
            "CƯỜI ỈA KHI ĐÀO LẠI FACEBOOK CỦA NHISM",
            "Nhism talkshow",
        ],
    },
    "rambo": {
        "display_name": "Rambo Refund Gaming",
        "gender": "male",
        "max_f0_hz": 175.0,
        "allowed_channels": ["tui tên bô", "tui ten bo", "rambo", "lâm đình khoa", "lam dinh khoa"],
        "urls": [
            "https://www.youtube.com/watch?v=AOlWcShBLhA",
            "https://www.youtube.com/watch?v=SehOuvXKu_s",
        ],
        "queries": [
            "TUI TÊN BÔ talkshow",
            "Rambo stream solo tâm sự",
            "Rambo nói chuyện một mình",
        ],
    },
    "qnt": {
        "display_name": "QNT Refund Gaming",
        "gender": "male",
        "max_f0_hz": 175.0,
        "allowed_channels": ["qnt"],
        "urls": [
            "https://www.youtube.com/watch?v=SJ93IvO4jo0",
            "https://www.youtube.com/watch?v=eS5xlQYT63c",
        ],
        "queries": [
            "QNT stream solo nói chuyện",
            "QNT tâm sự một mình",
            "QNT kể chuyện đời thường",
            "QNT talkshow phỏng vấn",
        ],
    },
    "snake": {
        "display_name": "Snake Refund Gaming",
        "gender": "male",
        "max_f0_hz": 175.0,
        "allowed_channels": ["snake"],
        "urls": [
            "https://www.youtube.com/watch?v=SMmrhWXY0TQ",
            "https://www.youtube.com/watch?v=vbXx076v1pc",
        ],
        "queries": [
            "Snake Refund stream solo nói chuyện",
            "Snake tâm sự một mình",
            "Snake kể chuyện đời thường",
            "Snake phỏng vấn",
        ],
    },
}

DONATE_TTS_PATTERNS: list[str] = [
    "donate", "đô nết", "đô nát", "playerduo", "wescan", "đã gửi", "cảm ơn bạn đã",
    "đã ủng hộ", "ủng hộ", "chuyển khoản", "momo", "chúc anh", "em cảm ơn anh",
    "nghìn đồng", "ngàn đồng", "triệu đồng", "vnđ", "vnd",
    "anh bô ơi", "chú bô ơi", "chào anh bô", "em chào anh bô", "bô ơi", "chào bô", "hello anh",
    "anh độ ơi", "chú độ ơi", "chào anh độ", "em chào anh độ",
    "anh nhím ơi", "chú nhím ơi", "chào anh nhím", "chào nhím", "nhím ơi", "tổ nhím ơi",
    "anh qnt ơi", "chào anh qnt",
    "đăng ký kênh", "nhấn chuông", "subscribe", "like và share",
]


def _is_donate_or_tts_transcript(text: str | None) -> bool:
    if not text:
        return False
    tl = re.sub(r"\s+", " ", text.lower()).strip()
    return any(pat in tl for pat in DONATE_TTS_PATTERNS)


def _compute_voice_fingerprint(samples: np.ndarray, sr: int) -> np.ndarray:
    """Pure-NumPy L2-normalized 20-band log-magnitude spectral envelope + log spectral centroid."""
    n_fft = 1024
    hop = 512
    n_bands = 20
    if len(samples) < n_fft:
        return np.zeros(n_bands + 1, dtype=np.float32)

    window = np.hanning(n_fft).astype(np.float32)
    freqs = np.fft.rfftfreq(n_fft, d=1.0 / float(sr))
    edges = np.geomspace(100.0, min(6500.0, sr * 0.45), n_bands + 1)
    band_masks = [(freqs >= edges[i]) & (freqs < edges[i + 1]) for i in range(n_bands)]

    # Keep only active speech frames
    rms_all = []
    frames = []
    for pos in range(0, len(samples) - n_fft + 1, hop):
        fr = samples[pos : pos + n_fft]
        r = float(np.sqrt(np.mean(fr ** 2)))
        rms_all.append(r)
        frames.append(fr)
    if not frames:
        return np.zeros(n_bands + 1, dtype=np.float32)
    rms_arr = np.array(rms_all, dtype=np.float32)
    thr = max(0.01, float(np.percentile(rms_arr, 55)) * 0.65)
    active = [fr for fr, r in zip(frames, rms_arr) if r >= thr]
    if not active:
        active = frames

    band_acc = np.zeros(n_bands, dtype=np.float64)
    cent_acc = 0.0
    for fr in active:
        mag = np.abs(np.fft.rfft(fr * window)) + 1e-7
        for bi, mask in enumerate(band_masks):
            if np.any(mask):
                band_acc[bi] += float(np.log(np.mean(mag[mask]) + 1e-7))
        denom = float(np.sum(mag))
        cent = float(np.sum(freqs * mag) / max(denom, 1e-7))
        cent_acc += math.log(max(cent, 50.0))

    n_act = float(len(active))
    vec = np.empty(n_bands + 1, dtype=np.float32)
    vec[:n_bands] = (band_acc / n_act).astype(np.float32)
    vec[n_bands] = float(cent_acc / n_act)
    # Center band energies so loudness never affects timbre similarity
    vec[:n_bands] -= float(np.mean(vec[:n_bands]))
    # Scale centroid moderately to balance with spectral envelope shape
    vec[n_bands] = (vec[n_bands] - math.log(900.0)) * 0.65
    norm = float(np.linalg.norm(vec))
    return (vec / norm) if norm > 1e-7 else vec


def _filter_dominant_speaker(candidates: list[dict[str, Any]]) -> tuple[list[dict[str, Any]], int]:
    """Keep clips spectrally consistent with the median (dominant host) voice; drops donate TTS & guests."""
    if len(candidates) < 5:
        for c in candidates:
            c["host_similarity"] = 1.0
        return candidates, 0

    fps = np.stack([c["fingerprint"] for c in candidates], axis=0)
    median_fp = np.median(fps, axis=0)
    m_norm = float(np.linalg.norm(median_fp))
    if m_norm > 1e-7:
        median_fp = median_fp / m_norm

    sims = fps @ median_fp
    med_sim = float(np.median(sims))
    mad = float(np.median(np.abs(sims - med_sim)))
    thr = max(0.88, min(0.95, med_sim - 2.5 * max(mad, 0.015)))

    kept: list[dict[str, Any]] = []
    dropped = 0
    for c, s in zip(candidates, sims):
        sv = round(float(s), 4)
        c["host_similarity"] = sv
        if sv >= thr:
            kept.append(c)
        else:
            dropped += 1

    # Safety: never drop everything if audio set is naturally varied
    if len(kept) < min(3, len(candidates)):
        ranked = sorted(candidates, key=lambda x: x["host_similarity"], reverse=True)
        return ranked, 0
    return kept, dropped


def _sha256_short(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as fh:
        for chunk in iter(lambda: fh.read(1 << 16), b""):
            h.update(chunk)
    return h.hexdigest()[:12]


def _extract_yt_id(url: str) -> str:
    try:
        parsed = urlparse(url)
        host = (parsed.hostname or "").lower()
        if "youtu.be" in host:
            vid = parsed.path.strip("/").split("/")[0]
            if vid:
                return vid
        if "youtube.com" in host:
            qs = parse_qs(parsed.query)
            if "v" in qs and qs["v"]:
                return qs["v"][0]
            parts = [p for p in parsed.path.split("/") if p]
            if len(parts) >= 2 and parts[0] in ("shorts", "live", "embed"):
                return parts[1]
    except Exception:
        pass
    return hashlib.sha1(url.encode("utf-8")).hexdigest()[:11]


def _read_wav_f32_native(path: Path) -> tuple[np.ndarray, int]:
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
        arr = arr.reshape(-1, nch).mean(axis=1)
    return arr.astype(np.float32), sr


def load_audio_mono(path: Path, target_sr: int = REF_SR) -> tuple[np.ndarray, int]:
    if path.suffix.lower() == ".wav":
        try:
            arr, sr = _read_wav_f32_native(path)
            if sr == target_sr:
                return arr, sr
        except Exception:
            pass
    cmd = [
        "ffmpeg", "-y", "-v", "error", "-i", str(path),
        "-ac", "1", "-ar", str(target_sr),
        "-f", "f32le", "-acodec", "pcm_f32le", "pipe:1",
    ]
    proc = subprocess.run(cmd, capture_output=True, check=True)
    return np.frombuffer(proc.stdout, dtype=np.float32).copy(), target_sr


def write_wav_pcm16(path: Path, samples: np.ndarray, sr: int) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    pcm = np.clip(samples * 32767.0, -32768.0, 32767.0).astype("<i2")
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())


def apply_micro_fades(samples: np.ndarray, sr: int, fade_ms: float = 15.0) -> np.ndarray:
    out = samples.copy()
    fn = min(int(round(fade_ms * 0.001 * sr)), len(out) // 6)
    if fn > 1:
        out[:fn] *= np.linspace(0.0, 1.0, fn, dtype=np.float32)
        out[-fn:] *= np.linspace(1.0, 0.0, fn, dtype=np.float32)
    return out


def gentle_normalize_peak(samples: np.ndarray, target_peak_db: float = -3.0) -> np.ndarray:
    peak = float(np.max(np.abs(samples))) if len(samples) else 0.0
    if peak < 1e-5:
        return samples
    target = 10.0 ** (target_peak_db / 20.0)
    return np.clip(samples * (target / peak), -0.98, 0.98).astype(np.float32)


def _estimate_pitch_stats(samples: np.ndarray, sr: int) -> tuple[float, float]:
    """Pure-NumPy autocorrelation pitch tracker over voiced 40ms frames (75-340 Hz)."""
    win = int(0.040 * sr)
    hop = int(0.020 * sr)
    lag_min = max(1, int(sr / 340.0))
    lag_max = min(win - 2, int(sr / 75.0))
    if len(samples) < win * 2 or lag_max <= lag_min:
        return 0.0, 0.0

    # Adaptive RMS gate for voiced speech frames
    f_rms = [
        float(np.sqrt(np.mean(samples[p : p + win] ** 2)))
        for p in range(0, len(samples) - win + 1, hop)
    ]
    if not f_rms:
        return 0.0, 0.0
    rms_thr = max(0.012, float(np.percentile(f_rms, 60)) * 0.60)
    f0_vals: list[float] = []

    for idx, p in enumerate(range(0, len(samples) - win + 1, hop)):
        if f_rms[idx] < rms_thr:
            continue
        fr = samples[p : p + win]
        fr = fr - float(np.mean(fr))
        e0 = float(np.dot(fr, fr))
        if e0 < 1e-6:
            continue
        # FFT-based autocorrelation for speed
        n_fft = 1 << (2 * win - 1).bit_length()
        spec = np.fft.rfft(fr, n=n_fft)
        ac = np.fft.irfft(spec * np.conj(spec), n=n_fft)[: lag_max + 1]
        seg = ac[lag_min : lag_max + 1]
        best_i = int(np.argmax(seg))
        if float(seg[best_i]) / e0 >= 0.42:
            lag = lag_min + best_i
            f0_vals.append(float(sr) / float(lag))

    if len(f0_vals) < 4:
        return 0.0, 0.0
    arr = np.array(f0_vals, dtype=np.float32)
    med = float(np.median(arr))
    iqr = float(np.percentile(arr, 75) - np.percentile(arr, 25))
    return round(med, 1), round(iqr, 1)


def measure_clip_metrics(samples: np.ndarray, sr: int) -> dict[str, Any]:
    if len(samples) == 0 or sr <= 0:
        return {
            "duration_sec": 0.0,
            "rms_db": -100.0,
            "peak_db": -100.0,
            "clipping_ratio": 1.0,
            "snr_db": 0.0,
            "speech_ratio": 0.0,
            "edge_clean": 0.0,
            "median_f0_hz": 0.0,
            "f0_iqr_hz": 0.0,
            "clarity_db": -30.0,
            "mod_depth": 0.0,
        }
    dur = len(samples) / float(sr)
    abs_s = np.abs(samples)
    rms = float(np.sqrt(np.mean(samples ** 2)))
    peak = float(np.max(abs_s))
    rms_db = 20.0 * math.log10(max(1e-7, rms))
    peak_db = 20.0 * math.log10(max(1e-7, peak))
    clipping_ratio = float(np.mean(abs_s >= 0.992))

    hop = max(1, int(0.020 * sr))
    usable = (len(samples) // hop) * hop
    if usable >= hop * 5:
        frames = samples[:usable].reshape(-1, hop)
        f_rms = np.sqrt(np.mean(frames ** 2, axis=1))
        p10 = float(np.percentile(f_rms, 10))
        p90 = float(np.percentile(f_rms, 90))
        snr_db = 20.0 * math.log10(max(p90, 1e-7) / max(p10, 1e-6))
        thr = max(0.008, p10 * 2.5, p90 * 0.14)
        speech_ratio = float(np.mean(f_rms >= thr))
    else:
        snr_db = 0.0
        speech_ratio = 0.0

    # Syllable modulation depth (std/mean of 40ms active-frame RMS) — low means droning/mumbly "lè nhè"
    m_win = max(1, int(0.040 * sr))
    m_hop = max(1, int(0.020 * sr))
    m_rms_list = [
        float(np.sqrt(np.mean(samples[p : p + m_win] ** 2)))
        for p in range(0, max(1, len(samples) - m_win + 1), m_hop)
    ]
    m_arr = np.array(m_rms_list, dtype=np.float32) if m_rms_list else np.zeros(1, dtype=np.float32)
    m_thr = max(0.008, float(np.percentile(m_arr, 25)))
    m_act = m_arr[m_arr >= m_thr]
    mod_depth = float(np.std(m_act) / max(float(np.mean(m_act)), 1e-5)) if len(m_act) >= 4 else 0.0

    # Consonant clarity ratio: presence band (1200-4500 Hz) vs muddy low-mid (150-650 Hz)
    n_fft = 1024
    win_h = np.hanning(n_fft).astype(np.float32)
    freqs = np.fft.rfftfreq(n_fft, d=1.0 / float(sr))
    low_mask = (freqs >= 150.0) & (freqs <= 650.0)
    hi_mask = (freqs >= 1200.0) & (freqs <= min(4500.0, sr * 0.45))
    low_e = 0.0
    hi_e = 0.0
    n_spec = 0
    for p in range(0, len(samples) - n_fft + 1, 512):
        fr = samples[p : p + n_fft]
        if float(np.sqrt(np.mean(fr ** 2))) < max(0.01, rms * 0.45):
            continue
        pwr = np.abs(np.fft.rfft(fr * win_h)) ** 2
        low_e += float(np.mean(pwr[low_mask])) if np.any(low_mask) else 0.0
        hi_e += float(np.mean(pwr[hi_mask])) if np.any(hi_mask) else 0.0
        n_spec += 1
    if n_spec > 0 and low_e > 1e-12:
        clarity_db = 10.0 * math.log10(max(hi_e, 1e-12) / low_e)
    else:
        clarity_db = -30.0

    median_f0_hz, f0_iqr_hz = _estimate_pitch_stats(samples, sr)

    edge_n = min(int(0.040 * sr), len(samples) // 4)
    if edge_n > 0 and rms > 1e-5:
        lead_rms = float(np.sqrt(np.mean(samples[:edge_n] ** 2)))
        tail_rms = float(np.sqrt(np.mean(samples[-edge_n:] ** 2)))
        edge_ratio = max(lead_rms, tail_rms) / max(rms, 1e-5)
        edge_clean = max(0.0, min(1.0, 1.0 - max(0.0, edge_ratio - 0.12) / 0.85))
    else:
        edge_clean = 0.0

    return {
        "duration_sec": round(dur, 3),
        "rms_db": round(rms_db, 2),
        "peak_db": round(peak_db, 2),
        "clipping_ratio": round(clipping_ratio, 6),
        "snr_db": round(snr_db, 2),
        "speech_ratio": round(speech_ratio, 3),
        "edge_clean": round(edge_clean, 3),
        "median_f0_hz": median_f0_hz,
        "f0_iqr_hz": f0_iqr_hz,
        "clarity_db": round(clarity_db, 2),
        "mod_depth": round(mod_depth, 3),
    }


def clip_passes_acoustic_filter(
    m: dict[str, Any],
    min_sec: float,
    max_sec: float,
    *,
    max_f0_hz: float | None = None,
) -> tuple[bool, str]:
    dur = float(m["duration_sec"])
    if dur < min_sec:
        return False, "too_short"
    if dur > max_sec:
        return False, "too_long"
    if float(m["clipping_ratio"]) >= 0.002:
        return False, "clipping"
    if float(m["rms_db"]) < -38.0:
        return False, "too_quiet"
    if float(m["snr_db"]) < 12.0:
        return False, "low_snr"
    sr_val = float(m["speech_ratio"])
    if sr_val < 0.68 or sr_val > 0.96:
        return False, "bad_speech_ratio"
    f0 = float(m.get("median_f0_hz") or 0.0)
    iqr = float(m.get("f0_iqr_hz") or 0.0)
    if max_f0_hz is not None and f0 > max_f0_hz:
        return False, "high_pitch_tts_or_female"
    if f0 > 0.0 and iqr < 5.0:
        return False, "monotone_tts"
    if float(m.get("clarity_db", 0.0)) < -16.0:
        return False, "muffled_lè_nhè"
    if float(m.get("mod_depth", 1.0)) < 0.12:
        return False, "flat_mumbly"
    return True, "ok"


def score_ref_candidate(m: dict[str, Any], transcript: str | None = None, host_similarity: float = 1.0) -> float:
    """Compute quality score for a VieNeu-TTS zero-shot reference clip.

    Caps SNR reward at 28 dB so sterile synthetic desktop donate-TTS alerts never outrank real mic speech,
    and rewards crisp consonant clarity + dynamic syllable articulation over mumbly/slurred clips.
    """
    snr_score = min(28.0, max(0.0, float(m["snr_db"]) - 8.0)) / 20.0 * 24.0
    sr_diff = abs(float(m["speech_ratio"]) - 0.82)
    speech_score = max(0.0, 1.0 - sr_diff / 0.24) * 14.0
    dur_diff = abs(float(m["duration_sec"]) - IDEAL_REF_SEC)
    dur_score = max(0.0, 1.0 - dur_diff / 2.6) * 12.0
    edge_score = float(m["edge_clean"]) * 10.0
    host_score = max(0.0, min(1.0, (float(host_similarity) - 0.75) / 0.25)) * 18.0
    clarity_db = float(m.get("clarity_db", -12.0))
    clarity_score = max(0.0, min(1.0, (clarity_db + 14.0) / 12.0)) * 14.0
    mod_depth = float(m.get("mod_depth", 0.35))
    if 0.25 <= mod_depth <= 0.85:
        mod_score = 10.0
    else:
        mod_score = max(0.0, 10.0 - abs(mod_depth - 0.45) * 20.0)
    rms_db = float(m["rms_db"])
    if -25.0 <= rms_db <= -13.0:
        loud_score = 6.0
    elif rms_db < -30.0:
        loud_score = -4.0
    else:
        loud_score = 2.0
    clip_penalty = min(30.0, float(m["clipping_ratio"]) * 10000.0)
    score = snr_score + speech_score + dur_score + edge_score + host_score + clarity_score + mod_score + loud_score - clip_penalty

    if transcript is not None:
        if _is_donate_or_tts_transcript(transcript):
            return -100.0
        words = [w for w in transcript.strip().split() if w]
        n_words = len(words)
        wps = n_words / max(0.5, float(m["duration_sec"]))
        if n_words >= 14 and 2.7 <= wps <= 4.3:
            score += 18.0
        elif n_words >= 10 and 2.4 <= wps < 2.7:
            score += 6.0
        elif n_words >= 8 and 4.3 < wps <= 4.8:
            score += 4.0
        elif wps < 2.4:
            score -= 16.0
        else:
            score -= 22.0
    return round(score, 2)


def segment_audio_to_windows(
    samples: np.ndarray,
    sr: int,
    *,
    min_sec: float = 5.0,
    max_sec: float = 7.5,
) -> list[tuple[float, float, np.ndarray]]:
    """Slice audio at low-energy pause valleys into clean candidate clips within [min_sec, max_sec]."""
    total_dur = len(samples) / float(max(1, sr))
    if total_dur < min_sec:
        return []
    if total_dur <= max_sec:
        return [(0.0, total_dur, apply_micro_fades(samples, sr))]

    hop = max(1, int(0.020 * sr))
    win = max(1, int(0.060 * sr))
    n_hops = max(1, (len(samples) - win) // hop)
    rms_env = np.array(
        [float(np.sqrt(np.mean(samples[i * hop : i * hop + win] ** 2))) for i in range(n_hops)],
        dtype=np.float32,
    )
    if len(rms_env) < 10:
        return []
    p15 = float(np.percentile(rms_env, 15))
    p85 = float(np.percentile(rms_env, 85))
    silence_thr = max(0.004, p15 * 2.2, p85 * 0.16)

    out: list[tuple[float, float, np.ndarray]] = []
    pos_s = 0.0
    while pos_s + min_sec <= total_dur:
        lo_s = pos_s + min_sec
        hi_s = min(total_dur, pos_s + max_sec)
        lo_h = min(n_hops - 1, int(lo_s / 0.020))
        hi_h = min(n_hops - 1, int(hi_s / 0.020))
        if hi_h <= lo_h:
            break
        sub = rms_env[lo_h : hi_h + 1]
        best_rel = int(np.argmin(sub))
        cut_s = (lo_h + best_rel) * 0.020 + 0.030
        if sub[best_rel] > silence_thr * 2.8 and (hi_s - lo_s) < 1.2:
            cut_s = hi_s

        s_idx = max(0, int(round(max(0.0, pos_s - 0.06) * sr)))
        e_idx = min(len(samples), int(round(min(total_dur, cut_s + 0.10) * sr)))
        seg = samples[s_idx:e_idx]
        if len(seg) / float(sr) >= min_sec:
            out.append((pos_s, cut_s, apply_micro_fades(seg, sr)))
        # Advance slightly past cut valley to avoid overlapping spoken syllables
        pos_s = cut_s + 0.05
        if total_dur - pos_s < min_sec:
            break
    return out


def _is_excluded_title(title: str) -> bool:
    tl = (title or "").lower()
    return any(kw in tl for kw in EXCLUDE_KEYWORDS)


def _matches_allowed_channel(entry: dict[str, Any], allowed_channels: list[str]) -> bool:
    if not allowed_channels:
        return True
    uploader = str(entry.get("channel") or entry.get("uploader") or "").lower().strip()
    if not uploader:
        return False
    return any(tok in uploader for tok in allowed_channels)


def _has_yt_dlp_python() -> bool:
    try:
        import yt_dlp  # type: ignore[import-not-found] # noqa: F401
        return True
    except Exception:
        return False


def _search_youtube(query: str, max_results: int = 8, cookies_from_browser: str | None = None) -> list[dict[str, Any]]:
    spec = f"ytsearch{max_results}:{query}"
    if _has_yt_dlp_python():
        import yt_dlp  # type: ignore[import-not-found]
        opts: dict[str, Any] = {
            "quiet": True,
            "no_warnings": True,
            "extract_flat": True,
            "skip_download": True,
            "ignoreerrors": True,
        }
        if cookies_from_browser:
            opts["cookiesfrombrowser"] = (cookies_from_browser,)
        with yt_dlp.YoutubeDL(opts) as ydl:
            info = ydl.extract_info(spec, download=False)
        entries = info.get("entries", []) if isinstance(info, dict) else []
        return [e for e in entries if isinstance(e, dict)]

    cli = shutil.which("yt-dlp")
    if not cli:
        print("[collect] WARNING: yt-dlp not installed; skipping YouTube search. Install: pip install yt-dlp")
        return []
    cmd = [cli, "--dump-json", "--flat-playlist", "--no-warnings", spec]
    if cookies_from_browser:
        cmd.extend(["--cookies-from-browser", cookies_from_browser])
    res = subprocess.run(cmd, capture_output=True, text=True)
    out: list[dict[str, Any]] = []
    for line in (res.stdout or "").splitlines():
        line = line.strip()
        if not line:
            continue
        try:
            out.append(json.loads(line))
        except Exception:
            pass
    return out


def _download_yt_audio(
    url: str,
    vid: str,
    tmp_dir: Path,
    cookies_from_browser: str | None = None,
) -> Path | None:
    tmp_dir.mkdir(parents=True, exist_ok=True)
    existing = [p for p in tmp_dir.glob(f"{vid}.*") if p.is_file() and p.stat().st_size > 20_000]
    if existing:
        return existing[0]

    out_tmpl = str(tmp_dir / f"{vid}.%(ext)s")
    if _has_yt_dlp_python():
        import yt_dlp  # type: ignore[import-not-found]
        opts: dict[str, Any] = {
            "format": "bestaudio/best",
            "outtmpl": out_tmpl,
            "quiet": True,
            "no_warnings": True,
            "noplaylist": True,
            "retries": 3,
        }
        if cookies_from_browser:
            opts["cookiesfrombrowser"] = (cookies_from_browser,)
        try:
            with yt_dlp.YoutubeDL(opts) as ydl:
                ydl.download([url])
        except Exception as exc:
            print(f"[collect] WARNING: yt-dlp failed for {url}: {exc}")
            return None
    else:
        cli = shutil.which("yt-dlp")
        if not cli:
            print("[collect] WARNING: yt-dlp not installed; skipping download.")
            return None
        cmd = [cli, "-f", "bestaudio/best", "--no-playlist", "-o", out_tmpl]
        if cookies_from_browser:
            cmd.extend(["--cookies-from-browser", cookies_from_browser])
        cmd.append(url)
        res = subprocess.run(cmd, capture_output=True, text=True)
        if res.returncode != 0:
            print(f"[collect] WARNING: yt-dlp CLI failed for {url}: {(res.stderr or '')[-240:]}")
            return None

    found = [p for p in tmp_dir.glob(f"{vid}.*") if p.is_file() and p.stat().st_size > 20_000]
    return found[0] if found else None


def _slice_raw_to_chunks(src_audio: Path, out_dir: Path, vid: str, max_chunks: int = 3, chunk_sec: int = 180) -> list[Path]:
    out_dir.mkdir(parents=True, exist_ok=True)
    # Probe duration
    try:
        dur_str = subprocess.check_output(
            ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", str(src_audio)],
            text=True,
        ).strip()
        total_dur = float(dur_str)
    except Exception:
        total_dur = float(chunk_sec)

    # Skip opening intro/donate barrage (first 3 min of long streams!)
    if total_dur > 600.0:
        start_base = 180.0
    elif total_dur > 240.0:
        start_base = 75.0
    elif total_dur > 90.0:
        start_base = 25.0
    else:
        start_base = 0.0
    usable = max(0.0, total_dur - start_base - 15.0)
    if usable < 15.0:
        return []
    n_slices = min(max_chunks, max(1, int(math.ceil(usable / float(chunk_sec)))))
    offsets: list[float] = []
    if n_slices == 1:
        offsets = [start_base]
    else:
        step = max(float(chunk_sec), (usable - chunk_sec) / float(n_slices - 1))
        for i in range(n_slices):
            off = start_base + i * step
            if off + 15.0 < total_dur:
                offsets.append(off)

    chunks: list[Path] = []
    for i, off in enumerate(offsets, start=1):
        out_wav = out_dir / f"{vid}_p{i:02d}.wav"
        if out_wav.is_file() and out_wav.stat().st_size > 50_000:
            chunks.append(out_wav)
            continue
        cmd = [
            "ffmpeg", "-y", "-v", "error",
            "-ss", f"{off:.1f}", "-t", str(chunk_sec),
            "-i", str(src_audio),
            "-ac", "1", "-ar", str(RVC_SR), "-c:a", "pcm_s16le",
            str(out_wav),
        ]
        res = subprocess.run(cmd, capture_output=True, text=True)
        if res.returncode == 0 and out_wav.is_file() and out_wav.stat().st_size > 50_000:
            chunks.append(out_wav)
    return chunks


def separate_vocals_if_available(input_wav: Path, sep_dir: Path, mode: str = "auto") -> Path:
    sep_dir.mkdir(parents=True, exist_ok=True)
    cached = sep_dir / f"{input_wav.stem}.vocals.wav"
    if cached.is_file() and cached.stat().st_size > 50_000:
        return cached
    if mode == "none":
        return input_wav

    # 1) UVR5 via audio-separator CLI
    if mode in ("auto", "uvr5"):
        cli = shutil.which("audio-separator")
        if cli:
            tmp_out = sep_dir / f"_uvr_{input_wav.stem}"
            tmp_out.mkdir(parents=True, exist_ok=True)
            res = subprocess.run(
                [cli, str(input_wav), "--model_filename", "UVR-MDX-NET-Inst_HQ_3.onnx",
                 "--output_dir", str(tmp_out), "--output_format", "WAV"],
                capture_output=True, text=True,
            )
            if res.returncode == 0:
                vocs = sorted(p for p in tmp_out.glob("*.wav") if "vocal" in p.name.lower())
                if vocs:
                    shutil.move(str(vocs[0]), str(cached))
                    shutil.rmtree(tmp_out, ignore_errors=True)
                    print(f"[collect] Separated (UVR5): {input_wav.name}")
                    return cached
            shutil.rmtree(tmp_out, ignore_errors=True)

    # 2) Demucs htdemucs CLI
    if mode in ("auto", "demucs"):
        d_cli = shutil.which("demucs")
        if d_cli:
            tmp_out = sep_dir / f"_demucs_{input_wav.stem}"
            tmp_out.mkdir(parents=True, exist_ok=True)
            res = subprocess.run(
                [d_cli, "-n", "htdemucs", "--two-stems=vocals", "-o", str(tmp_out), str(input_wav)],
                capture_output=True, text=True,
            )
            if res.returncode == 0:
                vocs = sorted(tmp_out.rglob("vocals.wav"))
                if vocs:
                    shutil.move(str(vocs[0]), str(cached))
                    shutil.rmtree(tmp_out, ignore_errors=True)
                    print(f"[collect] Separated (Demucs): {input_wav.name}")
                    return cached
            shutil.rmtree(tmp_out, ignore_errors=True)

    # 3) Lightweight ffmpeg fallback (gentle highpass + mild afftdn)
    cmd = [
        "ffmpeg", "-y", "-v", "error", "-i", str(input_wav),
        "-af", "highpass=f=70,afftdn=nf=-25",
        "-ac", "1", "-ar", str(RVC_SR), "-c:a", "pcm_s16le",
        str(cached),
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode == 0 and cached.is_file() and cached.stat().st_size > 50_000:
        return cached
    return input_wav


class ViTranscriber:
    def __init__(self, enabled: bool = True) -> None:
        self.enabled = enabled
        self.backend: str | None = None
        self.model: Any = None
        self._warned = False

    def _ensure_loaded(self) -> bool:
        if not self.enabled or self.backend == "none":
            return False
        if self.backend is not None:
            return True

        # 1) faster_whisper (try CUDA float16, always fall back cleanly to CPU int8 with visible errors)
        try:
            from faster_whisper import WhisperModel  # type: ignore[import-not-found]
            model_id = os.environ.get("COLLECT_ASR_MODEL", "small")
            mdl = None
            if os.environ.get("CUDA_VISIBLE_DEVICES", "") not in ("", "-1"):
                try:
                    mdl = WhisperModel(model_id, device="cuda", compute_type="float16")
                    print(f"[collect] Loaded ASR backend=faster_whisper model={model_id} (cuda/fp16)")
                except Exception as gpu_exc:
                    print(f"[collect] WARNING: faster_whisper CUDA failed ({gpu_exc}) -> falling back to CPU int8")
            if mdl is None:
                mdl = WhisperModel(model_id, device="cpu", compute_type="int8")
                print(f"[collect] Loaded ASR backend=faster_whisper model={model_id} (cpu/int8)")
            self.model = mdl
            self.backend = "faster_whisper"
            return True
        except Exception as exc:
            print(f"[collect] WARNING: faster_whisper unavailable: {type(exc).__name__}: {exc}")

        # 2) openai-whisper
        try:
            import whisper  # type: ignore[import-not-found]
            model_id = os.environ.get("COLLECT_ASR_MODEL", "small")
            mdl = whisper.load_model(model_id)
            self.model = mdl
            self.backend = "whisper"
            print(f"[collect] Loaded ASR backend=whisper model={model_id}")
            return True
        except Exception as exc:
            print(f"[collect] WARNING: whisper unavailable: {type(exc).__name__}: {exc}")

        # 3) transformers (PhoWhisper)
        try:
            from transformers import pipeline as hf_pipeline  # type: ignore[import-not-found]
            model_id = os.environ.get("COLLECT_ASR_MODEL", "vinai/PhoWhisper-small")
            mdl = hf_pipeline(
                "automatic-speech-recognition",
                model=model_id,
                device=0 if os.environ.get("CUDA_VISIBLE_DEVICES", "") not in ("", "-1") else -1,
            )
            self.model = mdl
            self.backend = "transformers"
            print(f"[collect] Loaded ASR backend=transformers model={model_id}")
            return True
        except Exception as exc:
            print(f"[collect] WARNING: transformers ASR unavailable: {type(exc).__name__}: {exc}")

        self.backend = "none"
        if not self._warned:
            self._warned = True
            print("[collect] WARNING: No ASR package (faster-whisper/whisper/transformers) available; .txt transcripts will be skipped.")
        return False

    def transcribe(self, wav_path: Path) -> str | None:
        if not self._ensure_loaded():
            return None
        try:
            if self.backend == "faster_whisper":
                # Pass 16kHz float32 numpy array directly to bypass PyAV open(metadata_errors=...) incompatibility
                audio_16k, _ = load_audio_mono(wav_path, target_sr=16000)
                segs, _info = self.model.transcribe(audio_16k, language="vi", beam_size=5)
                txt = " ".join(getattr(s, "text", "").strip() for s in segs)
            elif self.backend == "whisper":
                res = self.model.transcribe(str(wav_path), language="vi", fp16=False)
                txt = str((res or {}).get("text") or "")
            else:
                res = self.model(str(wav_path))
                txt = str((res or {}).get("text") or "")
            return re.sub(r"\s+", " ", txt).strip() or None
        except Exception as exc:
            print(f"[collect] WARNING: ASR failed on {wav_path.name}: {exc}")
            return None


def _sum_dir_wav_minutes(d: Path) -> float:
    if not d.is_dir():
        return 0.0
    total = 0.0
    for p in d.glob("*.wav"):
        try:
            with wave.open(str(p), "rb") as wf:
                total += wf.getnframes() / float(max(1, wf.getframerate()))
        except Exception:
            pass
    return total / 60.0


def _collect_speaker(
    speaker: str,
    *,
    out_dir: Path,
    work_dir: Path,
    rvc_dir: Path | None,
    target_minutes: float,
    top_k: int,
    min_ref_sec: float,
    max_ref_sec: float,
    separate_mode: str,
    skip_download: bool,
    sync_rvc: bool,
    extra_urls: list[str],
    cookies_from_browser: str | None,
    transcriber: ViTranscriber,
    dry_run: bool,
    allow_search: bool = False,
    clean_work: bool = False,
) -> dict[str, Any]:
    spec = SPEAKER_CATALOG.get(speaker) or {
        "display_name": speaker,
        "allowed_channels": [speaker],
        "urls": [],
        "queries": [f"{speaker} tâm sự một mình"],
    }
    urls = list(dict.fromkeys(extra_urls + list(spec.get("urls") or [])))
    queries = list(spec.get("queries") or [])
    allowed_channels = [c.lower() for c in spec.get("allowed_channels") or []]

    rvc_dataset_dir = (rvc_dir / "dataset" / speaker) if (rvc_dir and rvc_dir.is_dir()) else None
    raw_dir = work_dir / "raw" / speaker
    chunk_dir = work_dir / "chunks" / speaker
    sep_dir = work_dir / "separated" / speaker
    cand_dir = work_dir / "candidates" / speaker

    if clean_work and not dry_run:
        for d in (raw_dir, chunk_dir, sep_dir, cand_dir):
            if d.exists():
                shutil.rmtree(d, ignore_errors=True)
        print(f"  [clean] Cleared cached work dirs for '{speaker}'")

    existing_rvc_min = _sum_dir_wav_minutes(rvc_dataset_dir) if rvc_dataset_dir else 0.0
    existing_chunk_min = _sum_dir_wav_minutes(chunk_dir)
    print(
        f"\n=== [{speaker}] ({spec['display_name']}) | existing RVC dataset={existing_rvc_min:.2f}m | "
        f"chunks={existing_chunk_min:.2f}m | target={target_minutes:.1f}m | clean_work={clean_work} | allow_search={allow_search} ==="
    )

    if dry_run:
        print(f"  [dry-run] official urls ({len(urls)}): {urls}")
        print(f"  [dry-run] allowed_channels: {allowed_channels}")
        print(f"  [dry-run] queries ({len(queries)}, enabled={allow_search or not urls}): {queries}")
        print(f"  [dry-run] out -> {out_dir}/{speaker}_top1..top{top_k}.wav (+ .txt)")
        return {"speaker": speaker, "dry_run": True, "existing_rvc_min": round(existing_rvc_min, 2)}

    # 1) Fetch more audio from verified official URLs first (only touch ytsearch if explicitly allowed or no URLs)
    # When clean_work=True, ignore old ai_film_rvc/dataset/ and old ref_voices_vieneu/ so tainted opening-donate clips never leak back!
    source_files: list[tuple[str, Path]] = []
    if not clean_work and rvc_dataset_dir and rvc_dataset_dir.is_dir():
        for p in sorted(rvc_dataset_dir.glob("*.wav")):
            source_files.append(("rvc_dataset", p))
    if not clean_work and out_dir.is_dir():
        for p in sorted(out_dir.glob(f"{speaker}_top*.wav")):
            source_files.append(("existing_ref", p))

    fetched_min = 0.0 if clean_work else (existing_rvc_min + existing_chunk_min)
    max_f0_hz = float(spec["max_f0_hz"]) if spec.get("max_f0_hz") is not None else None
    if not skip_download and fetched_min < target_minutes:
        need_min = target_minutes - fetched_min
        max_new_chunks = max(2, int(math.ceil(need_min / 3.0)))
        done_chunks = 0

        for url in urls:
            if done_chunks >= max_new_chunks:
                break
            vid = _extract_yt_id(url)
            dl = _download_yt_audio(url, vid, raw_dir, cookies_from_browser=cookies_from_browser)
            if dl:
                sliced = _slice_raw_to_chunks(dl, chunk_dir, vid, max_chunks=min(6, max_new_chunks - done_chunks))
                done_chunks += len(sliced)
                print(f"  [official-fetch] {vid} -> {len(sliced)} chunk(s) (3 min each)")

        if done_chunks < max_new_chunks and (allow_search or not urls):
            for q in queries:
                if done_chunks >= max_new_chunks:
                    break
                hits = _search_youtube(q, max_results=6, cookies_from_browser=cookies_from_browser)
                for h in hits:
                    if done_chunks >= max_new_chunks:
                        break
                    title = str(h.get("title") or "")
                    dur = float(h.get("duration") or 0)
                    vid = str(h.get("id") or "")
                    url = h.get("url") or (f"https://www.youtube.com/watch?v={vid}" if vid else "")
                    if not vid or not url or _is_excluded_title(title):
                        continue
                    if not _matches_allowed_channel(h, allowed_channels):
                        print(f"  [skip-non-official] {vid} ({h.get('channel') or h.get('uploader') or '?'}) - {title[:44]}")
                        continue
                    if dur and (dur < 90 or dur > 7200):
                        continue
                    dl = _download_yt_audio(url, vid, raw_dir, cookies_from_browser=cookies_from_browser)
                    if dl:
                        sliced = _slice_raw_to_chunks(dl, chunk_dir, vid, max_chunks=min(3, max_new_chunks - done_chunks))
                        done_chunks += len(sliced)
                        print(f"  [search-fetch] {vid} ({title[:46]}) -> {len(sliced)} chunk(s)")

    # 2) Separate vocals on any fetched chunks
    if chunk_dir.is_dir():
        for cp in sorted(chunk_dir.glob("*.wav")):
            clean_p = separate_vocals_if_available(cp, sep_dir, mode=separate_mode)
            source_files.append(("fetched", clean_p))

    # 3) Segment into candidate ref windows (5.0-7.5s) & score acoustically + fingerprint
    cand_dir.mkdir(parents=True, exist_ok=True)
    candidates: list[dict[str, Any]] = []
    seen_hashes: set[str] = set()
    reject_stats: dict[str, int] = {}

    for origin, sp in source_files:
        if not sp.is_file() or sp.stat().st_size < 10_000:
            continue
        try:
            samples, sr = load_audio_mono(sp, target_sr=REF_SR)
        except Exception:
            continue
        if origin in ("rvc_dataset", "existing_ref"):
            dur = len(samples) / float(sr)
            if min_ref_sec <= dur <= max_ref_sec:
                windows = [(0.0, dur, apply_micro_fades(samples, sr))]
            elif dur > max_ref_sec:
                windows = segment_audio_to_windows(samples, sr, min_sec=min_ref_sec, max_sec=max_ref_sec)
            else:
                continue
        else:
            windows = segment_audio_to_windows(samples, sr, min_sec=min_ref_sec, max_sec=max_ref_sec)

        for _wi, (t0, t1, seg) in enumerate(windows):
            metrics = measure_clip_metrics(seg, sr)
            ok, reason = clip_passes_acoustic_filter(metrics, min_ref_sec, max_ref_sec, max_f0_hz=max_f0_hz)
            if not ok:
                reject_stats[reason] = reject_stats.get(reason, 0) + 1
                continue
            seg_norm = gentle_normalize_peak(seg, target_peak_db=-3.0)
            sig = hashlib.sha256(seg_norm[: min(len(seg_norm), 24000)].tobytes()).hexdigest()[:12]
            if sig in seen_hashes:
                continue
            seen_hashes.add(sig)
            c_wav = cand_dir / f"{speaker}_{sig}.wav"
            if not c_wav.is_file():
                write_wav_pcm16(c_wav, seg_norm, sr)
            fp = _compute_voice_fingerprint(seg_norm, sr)
            candidates.append(
                {
                    "speaker": speaker,
                    "origin": origin,
                    "source_file": sp.name,
                    "start_sec": round(t0, 2),
                    "end_sec": round(t1, 2),
                    "sig": sig,
                    "wav_path": c_wav,
                    "metrics": metrics,
                    "fingerprint": fp,
                    "host_similarity": 1.0,
                    "acoustic_score": 0.0,
                    "final_score": 0.0,
                    "transcript": None,
                }
            )

    # Filter out spectral outlier voices (stream donate Google TTS alerts & guest voices!)
    candidates, dropped_outliers = _filter_dominant_speaker(candidates)
    rvc_synced = 0
    for item in candidates:
        item["acoustic_score"] = score_ref_candidate(
            item["metrics"], transcript=None, host_similarity=item["host_similarity"]
        )
        item["final_score"] = item["acoustic_score"]
        if sync_rvc and rvc_dataset_dir is not None and item["origin"] == "fetched":
            dst = rvc_dataset_dir / f"collected_{item['sig']}.wav"
            if not dst.is_file():
                try:
                    rvc_samples, rvc_sr = load_audio_mono(item["wav_path"], target_sr=RVC_SR)
                    write_wav_pcm16(dst, rvc_samples, rvc_sr)
                    rvc_synced += 1
                except Exception:
                    pass

    candidates.sort(key=lambda x: x["acoustic_score"], reverse=True)
    if reject_stats:
        print(f"  [filter-stats] rejected={dict(sorted(reject_stats.items(), key=lambda kv: -kv[1]))}")
    print(
        f"  [score] {len(candidates)} consistent host candidate(s) (dropped {dropped_outliers} outlier/TTS-like clip(s)); "
        f"synced {rvc_synced} clean clip(s) to RVC dataset"
    )

    if not candidates:
        print(f"  [WARNING] No clean ref candidate found for '{speaker}'!")
        return {"speaker": speaker, "selected": [], "candidate_count": 0, "dropped_outliers": dropped_outliers, "rvc_synced": rvc_synced}

    # 4) Transcribe top N candidates, drop donate/TTS transcripts, and re-rank
    to_asr = candidates[: min(len(candidates), max(top_k * 6, 15))]
    filtered_asr: list[dict[str, Any]] = []
    dropped_donate = 0
    for item in to_asr:
        txt = transcriber.transcribe(item["wav_path"])
        if txt:
            if _is_donate_or_tts_transcript(txt):
                dropped_donate += 1
                print(f"  [drop-donate-tts] {item['source_file']}@{item['start_sec']:.0f}s -> {txt[:64]!r}")
                continue
            item["transcript"] = txt
            item["final_score"] = score_ref_candidate(
                item["metrics"], transcript=txt, host_similarity=item["host_similarity"]
            )
        filtered_asr.append(item)

    if dropped_donate:
        print(f"  [filter] Dropped {dropped_donate} donate/TTS-alert candidate(s) by transcript.")
    pool = filtered_asr if filtered_asr else to_asr
    pool.sort(key=lambda x: x["final_score"], reverse=True)

    # Back up previous refs before overwriting (and remove stale files when clean_work=True)
    out_dir.mkdir(parents=True, exist_ok=True)
    backup_dir = out_dir / "_backup"
    for old_p in list(out_dir.glob(f"{speaker}_top*.wav")) + list(out_dir.glob(f"{speaker}_top*.txt")):
        backup_dir.mkdir(parents=True, exist_ok=True)
        shutil.copy2(old_p, backup_dir / old_p.name)
        if clean_work:
            old_p.unlink(missing_ok=True)

    # Enforce strict diversity & anti-duplicate selection across top1..topK
    def _is_duplicate_pick(cand: dict[str, Any], chosen: list[dict[str, Any]]) -> bool:
        cm = cand["metrics"]
        c_dur = float(cm["duration_sec"])
        c_sr = float(cm["speech_ratio"])
        c_fp = cand.get("fingerprint")
        for prev in chosen:
            pm = prev["metrics"]
            p_dur = float(pm["duration_sec"])
            p_sr = float(pm["speech_ratio"])
            if cand["source_file"] == prev["source_file"] and abs(float(cand["start_sec"]) - float(prev["start_sec"])) < 12.0:
                return True
            if round(c_dur, 2) == round(p_dur, 2) and round(c_sr, 3) == round(p_sr, 3):
                return True
            p_fp = prev.get("fingerprint")
            if c_fp is not None and p_fp is not None and abs(c_dur - p_dur) <= 0.15:
                if float(np.dot(c_fp, p_fp)) >= 0.996:
                    return True
        return False

    chosen_items: list[dict[str, Any]] = []
    source_counts: dict[str, int] = {}
    # Pass 1: cap at 2 clips per 3-minute source chunk so top1..topK span varied moments
    for item in pool:
        if len(chosen_items) >= top_k:
            break
        if _is_duplicate_pick(item, chosen_items):
            continue
        if source_counts.get(item["source_file"], 0) >= 2:
            continue
        chosen_items.append(item)
        source_counts[item["source_file"]] = source_counts.get(item["source_file"], 0) + 1
    # Pass 2: fill remaining slots (still strictly deduplicated) if fewer chunks existed
    if len(chosen_items) < top_k:
        for item in pool:
            if len(chosen_items) >= top_k:
                break
            if item in chosen_items or _is_duplicate_pick(item, chosen_items):
                continue
            chosen_items.append(item)

    selected: list[dict[str, Any]] = []
    for rank, item in enumerate(chosen_items, start=1):
        dst_wav = out_dir / f"{speaker}_top{rank}.wav"
        dst_txt = out_dir / f"{speaker}_top{rank}.txt"
        shutil.copy2(item["wav_path"], dst_wav)
        if item["transcript"]:
            dst_txt.write_text(item["transcript"], encoding="utf-8")
        elif dst_txt.is_file():
            dst_txt.unlink(missing_ok=True)
        info = {
            "rank": rank,
            "file": dst_wav.name,
            "txt_file": dst_txt.name if item["transcript"] else "",
            "score": item["final_score"],
            "acoustic_score": item["acoustic_score"],
            "host_similarity": item["host_similarity"],
            "origin": item["origin"],
            "source_file": item["source_file"],
            "start_sec": item["start_sec"],
            "metrics": item["metrics"],
            "transcript": item["transcript"] or "",
        }
        selected.append(info)
        print(
            f"  [TOP {rank}] {dst_wav.name} | score={info['score']:.1f} | f0={item['metrics']['median_f0_hz']:.0f}Hz | "
            f"clarity={item['metrics']['clarity_db']:.1f}dB | mod={item['metrics']['mod_depth']:.2f} | "
            f"host_sim={info['host_similarity']:.3f} | dur={item['metrics']['duration_sec']:.2f}s | "
            f"snr={item['metrics']['snr_db']:.1f}dB | src={item['source_file']}@{item['start_sec']:.0f}s | txt={info['transcript'][:64]!r}"
        )

    total_rvc_min = _sum_dir_wav_minutes(rvc_dataset_dir) if rvc_dataset_dir else 0.0
    return {
        "speaker": speaker,
        "display_name": spec["display_name"],
        "candidate_count": len(candidates),
        "dropped_outliers": dropped_outliers,
        "dropped_donate": dropped_donate,
        "rvc_synced": rvc_synced,
        "total_rvc_minutes": round(total_rvc_min, 2),
        "selected": selected,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="Auto-collect, score, transcribe & build clean VieNeu/RVC voice refs.")
    parser.add_argument("--speakers", default="rambo,domixi,nhism,qnt,snake", help="Comma-separated speaker list")
    parser.add_argument("--out-dir", help="Output ref_voices_vieneu directory (default: <repo>/ref_voices_vieneu)")
    parser.add_argument("--work-dir", help="Working cache directory (default: <repo>/tools/.voice_collect_work)")
    parser.add_argument("--ai-film-rvc-dir", help="Path to sibling ai_film_rvc repo for existing data & RVC sync")
    parser.add_argument("--target-minutes", type=float, default=10.0, help="Target clean speech minutes per speaker")
    parser.add_argument("--top-k", type=int, default=3, help="Number of top reference clips to save per speaker")
    parser.add_argument("--min-ref-sec", type=float, default=5.0, help="Minimum ref clip duration in seconds")
    parser.add_argument("--max-ref-sec", type=float, default=7.5, help="Maximum ref clip duration in seconds")
    parser.add_argument("--separate", choices=["auto", "uvr5", "demucs", "none"], default="auto", help="Vocal separation engine")
    parser.add_argument("--no-transcribe", action="store_true", help="Skip Vietnamese ASR transcript generation")
    parser.add_argument("--skip-download", action="store_true", help="Only score/cut/transcribe existing local audio")
    parser.add_argument("--no-sync-rvc", action="store_true", help="Do not sync clean clips into ai_film_rvc/dataset/")
    parser.add_argument("--extra-url", action="append", default=[], help="Extra source URL as speaker=url (repeatable)")
    parser.add_argument("--cookies-from-browser", help="Optional browser name for yt-dlp cookies")
    parser.add_argument("--allow-search", action="store_true", help="Allow YouTube search fallback (strictly filtered by official channel)")
    parser.add_argument("--clean-work", action="store_true", help="Purge cached work dirs & ignore old ref_voices_vieneu/<speaker>_top*.wav before collecting")
    parser.add_argument("--dry-run", action="store_true", help="Print plan without downloading or writing audio")
    args = parser.parse_args()

    repo_root = Path(__file__).resolve().parent.parent
    out_dir = Path(args.out_dir).resolve() if args.out_dir else (repo_root / "ref_voices_vieneu")
    work_dir = Path(args.work_dir).resolve() if args.work_dir else (repo_root / "tools" / ".voice_collect_work")
    if args.ai_film_rvc_dir:
        rvc_dir: Path | None = Path(args.ai_film_rvc_dir).resolve()
    else:
        cand_rvc = (repo_root.parent / "ai_film_rvc").resolve()
        rvc_dir = cand_rvc if cand_rvc.is_dir() else None

    extra_by_spk: dict[str, list[str]] = {}
    for raw in args.extra_url:
        if "=" in raw:
            k, v = raw.split("=", 1)
            k = SPEAKER_ALIASES.get(k.strip().lower(), k.strip().lower())
            extra_by_spk.setdefault(k, []).append(v.strip())

    raw_speakers = [s.strip().lower() for s in args.speakers.split(",") if s.strip()]
    speakers = list(dict.fromkeys(SPEAKER_ALIASES.get(s, s) for s in raw_speakers))
    print(
        f"[collect] out_dir={out_dir} | work_dir={work_dir} | rvc_dir={rvc_dir or 'NONE'} | "
        f"speakers={speakers} | target={args.target_minutes}m | top_k={args.top_k} | sep={args.separate}"
    )

    transcriber = ViTranscriber(enabled=(not args.no_transcribe and not args.dry_run))
    results: list[dict[str, Any]] = []
    for spk in speakers:
        res = _collect_speaker(
            spk,
            out_dir=out_dir,
            work_dir=work_dir,
            rvc_dir=rvc_dir,
            target_minutes=args.target_minutes,
            top_k=args.top_k,
            min_ref_sec=args.min_ref_sec,
            max_ref_sec=args.max_ref_sec,
            separate_mode=args.separate,
            skip_download=args.skip_download,
            sync_rvc=not args.no_sync_rvc,
            extra_urls=extra_by_spk.get(spk, []),
            cookies_from_browser=args.cookies_from_browser,
            transcriber=transcriber,
            dry_run=args.dry_run,
            allow_search=args.allow_search,
            clean_work=args.clean_work,
        )
        results.append(res)

    if not args.dry_run:
        out_dir.mkdir(parents=True, exist_ok=True)
        manifest_path = out_dir / "manifest.json"
        manifest_path.write_text(json.dumps({"speakers": results}, ensure_ascii=False, indent=2), encoding="utf-8")
        print(f"\n[collect] DONE -> manifest saved at {manifest_path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
