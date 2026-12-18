"""VPS Shorts v3 Pro batch video generator.

Features:
- Multi-speaker Vietnamese dialogue (`cast` + `lines`) via single-load VieNeu-TTS batch synthesis
- Spatial voice FX per line (`clean`, `distant_echo`, `whisper_reverb`, `phone`)
- Speaker-colored CapCut active-word highlight subtitles + speaker badge
- Forward-only smooth clip playback (NO ping-pong reverse looping)
- Pro editing transitions (`cut`, `whip_zoom`, `flash_cut`, act-only `fade_black`) + audio J-cuts
- Supports DreamShaper/SDXL + DepthFlow clips, WanGP/ComfyUI clips, or image motion fallback

Usage:
    python generate_shorts.py scripts/shorts_o_thi_tran_nay_v3_pro.json
    python generate_shorts.py --batch scripts/
"""

from __future__ import annotations

import argparse
import asyncio
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path
from typing import Any

import cv2
import numpy as np

from sound_design import active_speech_rms_normalize, mix_master_audio

ASPECT_PRESETS: dict[str, tuple[int, int]] = {
    "9:16": (1080, 1920),
    "16:9": (1920, 1080),
}
OVERSCAN = 1.12

VOICE_FX_FILTERS: dict[str, str] = {
    "none": "highpass=f=80,acompressor=threshold=-18dB:ratio=2.5:attack=10:release=120",
    "clean": "highpass=f=80,acompressor=threshold=-18dB:ratio=2.5:attack=10:release=120",
    "narrator": (
        "highpass=f=65,equalizer=f=115:t=q:w=1.2:g=3.2,equalizer=f=3400:t=q:w=1.5:g=-1.5,"
        "acompressor=threshold=-18dB:ratio=2.5:attack=10:release=120"
    ),
    "elder_male": (
        "aresample=48000,asetrate=44160,aresample=48000,atempo=1.087,"
        "highpass=f=70,lowpass=f=7600,"
        "equalizer=f=140:t=q:w=1.2:g=1.8,"
        "equalizer=f=1200:t=q:w=1.4:g=1.5,"
        "equalizer=f=2400:t=q:w=1.3:g=3.0,"
        "acompressor=threshold=-22dB:ratio=3.2:attack=8:release=110:makeup=4dB"
    ),
    "young_male": (
        "highpass=f=85,equalizer=f=2400:t=q:w=1.5:g=1.4,"
        "acompressor=threshold=-18dB:ratio=2.4:attack=10:release=120"
    ),
    "female": (
        "highpass=f=100,equalizer=f=3000:t=q:w=1.5:g=1.2,"
        "acompressor=threshold=-18dB:ratio=2.4:attack=10:release=120"
    ),
    "radio_static": (
        "highpass=f=420,lowpass=f=2600,"
        "acrusher=level_in=1:level_out=1:bits=10:mode=log:aa=1,"
        "acompressor=threshold=-22dB:ratio=4.5:attack=4:release=60"
    ),
    "ghost": (
        "aresample=48000,asetrate=44640,aresample=48000,atempo=1.04,"
        "highpass=f=150,lowpass=f=4600,aecho=0.8:0.72:65|140:0.42|0.24,"
        "acompressor=threshold=-19dB:ratio=3.0:attack=8:release=100"
    ),
    "distant_echo": (
        "highpass=f=240,lowpass=f=3800,"
        "aecho=0.7:0.65:95|190:0.38|0.22,"
        "acompressor=threshold=-18dB:ratio=2.5:attack=10:release=120"
    ),
    "whisper_reverb": (
        "highpass=f=180,treble=g=2,"
        "aecho=0.8:0.7:45|90:0.30|0.18,"
        "acompressor=threshold=-20dB:ratio=3.0:attack=8:release=100"
    ),
    "phone": (
        "highpass=f=350,lowpass=f=3200,"
        "acompressor=threshold=-20dB:ratio=4.0:attack=5:release=80"
    ),
}


def slugify(name: str) -> str:
    s = re.sub(r"[^a-zA-Z0-9_-]+", "_", name.strip().lower()).strip("_")
    return s or "shorts"


def _default_subtitle_font() -> str:
    return "Segoe UI" if sys.platform.startswith("win") else "Noto Sans"


def _discover_venv_python(venv_name: str) -> str | None:
    here = Path(__file__).resolve()
    candidates = [
        here.parent.parent / "venvs" / venv_name / "bin" / "python",
        here.parent.parent / "venvs" / venv_name / "Scripts" / "python.exe",
    ]
    for c in candidates:
        if c.exists():
            return str(c)
    return None


def _discover_depthflow_bin() -> str | None:
    here = Path(__file__).resolve()
    candidates = [
        here.parent.parent / "venvs" / "depthflow" / "bin" / "depthflow",
        here.parent.parent / "venvs" / "depthflow" / "Scripts" / "depthflow.exe",
    ]
    for c in candidates:
        if c.exists():
            return str(c)
    return shutil.which("depthflow")


def probe_duration(media_path: Path) -> float:
    cmd = [
        "ffprobe",
        "-v",
        "error",
        "-show_entries",
        "format=duration",
        "-of",
        "default=noprint_wrappers=1:nokey=1",
        str(media_path),
    ]
    return float(subprocess.check_output(cmd, text=True).strip())


def _postprocess_tts_audio(
    raw_audio: Path,
    final_mp3: Path,
    fx: str = "clean",
    atempo: float = 1.0,
) -> None:
    fx_chain = VOICE_FX_FILTERS.get(fx, VOICE_FX_FILTERS["clean"])
    parts = [fx_chain]
    if abs(atempo - 1.0) > 1e-3:
        parts.insert(0, f"atempo={atempo:.3f}")
    cmd_decode = [
        "ffmpeg",
        "-y",
        "-v",
        "error",
        "-i",
        str(raw_audio),
        "-af",
        ",".join(parts),
        "-ar",
        "48000",
        "-ac",
        "2",
        "-f",
        "f32le",
        "-acodec",
        "pcm_f32le",
        "pipe:1",
    ]
    proc = subprocess.run(cmd_decode, capture_output=True, check=True)
    arr = np.frombuffer(proc.stdout, dtype=np.float32)
    if len(arr) % 2 != 0:
        arr = arr[:-1]
    stereo = arr.reshape(-1, 2).copy()

    if fx == "elder_male":
        target_rms = 0.235
    elif fx == "radio_static":
        target_rms = 0.200
    else:
        target_rms = 0.215
    normed = active_speech_rms_normalize(stereo, target_rms=target_rms, sample_rate=48000, max_gain=14.0)

    cmd_encode = [
        "ffmpeg",
        "-y",
        "-v",
        "error",
        "-f",
        "f32le",
        "-acodec",
        "pcm_f32le",
        "-ar",
        "48000",
        "-ac",
        "2",
        "-i",
        "pipe:0",
        "-c:a",
        "libmp3lame",
        "-b:a",
        "192k",
        str(final_mp3),
    ]
    subprocess.run(cmd_encode, input=normed.tobytes(), check=True)
    raw_audio.unlink(missing_ok=True)


def _concat_line_audios(
    line_mp3s: list[Path],
    pauses: list[float],
    out_mp3: Path,
) -> None:
    """Concatenate per-line MP3 clips with silence gaps into one scene MP3."""
    if len(line_mp3s) == 1:
        shutil.copy2(line_mp3s[0], out_mp3)
        return

    cmd = ["ffmpeg", "-y", "-v", "error"]
    for p in line_mp3s:
        cmd.extend(["-i", str(p)])

    filter_parts: list[str] = []
    concat_inputs: list[str] = []
    for i, pause in enumerate(pauses):
        concat_inputs.append(f"[{i}:a]")
        if i < len(line_mp3s) - 1 and pause > 0.01:
            filter_parts.append(f"aevalsrc=0:channel_layout=stereo:sample_rate=48000:d={pause:.3f}[sil{i}]")
            concat_inputs.append(f"[sil{i}]")

    n_segs = len(concat_inputs)
    filter_parts.append("".join(concat_inputs) + f"concat=n={n_segs}:v=0:a=1[outa]")
    cmd.extend(["-filter_complex", ";".join(filter_parts), "-map", "[outa]", "-c:a", "libmp3lame", "-b:a", "192k", str(out_mp3)])
    subprocess.run(cmd, check=True)


async def _try_edge_tts_line(text: str, voice: str, out_mp3: Path) -> None:
    import edge_tts

    last_err: Exception | None = None
    for attempt in range(3):
        try:
            comm = edge_tts.Communicate(text=text, voice=voice)
            await comm.save(str(out_mp3))
            if out_mp3.exists() and out_mp3.stat().st_size > 1000:
                return
        except Exception as exc:
            last_err = exc
            await asyncio.sleep(0.8 * (attempt + 1))
    if last_err is not None:
        raise last_err
    raise RuntimeError("edge-tts produced empty audio")


def _synth_gtts_line(text: str, lang: str, out_mp3: Path, fx: str, atempo: float) -> None:
    from gtts import gTTS

    raw_mp3 = out_mp3.with_suffix(".raw.mp3")
    gTTS(text=text, lang=lang, slow=False).save(str(raw_mp3))
    _postprocess_tts_audio(raw_mp3, out_mp3, fx=fx, atempo=atempo)


def _normalize_scene_lines(sc: dict[str, Any], cast: dict[str, Any], default_voice: str) -> list[dict[str, Any]]:
    """Support both multi-speaker `lines` and legacy single-string `narration`."""
    raw_lines = sc.get("lines")
    if not raw_lines:
        raw_lines = [{"speaker": sc.get("speaker", "narrator"), "text": sc["narration"], "fx": sc.get("fx", "clean"), "pause_after": 0.0}]

    normalized: list[dict[str, Any]] = []
    for ln in raw_lines:
        spk = ln.get("speaker", "narrator")
        spk_cfg = cast.get(spk, {})
        normalized.append(
            {
                "speaker": spk,
                "text": ln["text"].strip(),
                "voice": ln.get("voice") or spk_cfg.get("voice") or default_voice,
                "ref_audio": ln.get("ref_audio") or spk_cfg.get("ref_audio") or "",
                "ref_text": ln.get("ref_text") or spk_cfg.get("ref_text") or "",
                "fx": ln.get("fx") or spk_cfg.get("fx") or "clean",
                "pause_after": float(ln.get("pause_after", 0.22)),
                "label": ln.get("label") if "label" in ln else spk_cfg.get("label", ""),
                "subtitle_color": ln.get("subtitle_color") or spk_cfg.get("subtitle_color") or "&H00FFFFFF&",
            }
        )
    return normalized


async def synthesize_dialogue_scenes(
    scenes: list[dict[str, Any]],
    cast: dict[str, Any],
    tts_dir: Path,
    tts_engine: str,
    default_voice: str,
    lang: str,
    atempo: float,
    default_ref_audio: str | None,
    default_ref_text: str | None,
    vieneu_python: str | None,
) -> list[dict[str, Any]]:
    """Synthesize all lines (batch single-load for VieNeu-TTS) and stitch per-scene MP3s."""
    tts_dir.mkdir(parents=True, exist_ok=True)
    scene_lines_list = [_normalize_scene_lines(sc, cast, default_voice) for sc in scenes]
    sig_payload = json.dumps(
        {
            "v": "v8_active_rms",
            "engine": tts_engine,
            "voice": default_voice,
            "lang": lang,
            "atempo": round(atempo, 3),
            "ref": default_ref_audio or "",
            "fx": VOICE_FX_FILTERS,
            "cast": cast,
            "lines": [
                [(ln["speaker"], ln["voice"], ln["fx"], ln["text"]) for ln in sl]
                for sl in scene_lines_list
            ],
        },
        sort_keys=True,
        ensure_ascii=False,
    )
    sig_hash = hashlib.sha256(sig_payload.encode("utf-8")).hexdigest()[:24]
    marker_file = tts_dir / ".engine"
    marker_val = f"v8:{sig_hash}"
    if marker_file.exists() and marker_file.read_text(encoding="utf-8").strip() != marker_val:
        for stale in tts_dir.glob("*.mp3"):
            stale.unlink(missing_ok=True)
        for stale_w in tts_dir.glob("*.wav"):
            stale_w.unlink(missing_ok=True)
    marker_file.write_text(marker_val, encoding="utf-8")

    # Pre-synthesize all uncached VieNeu lines in ONE subprocess call (loads model once!)
    vieneu_jobs: list[dict[str, Any]] = []
    vieneu_pending: list[tuple[Path, Path, str]] = []
    if tts_engine == "vieneu":
        for s_i, (sc, lines) in enumerate(zip(scenes, scene_lines_list)):
            if sc.get("audio"):
                continue
            sid = sc.get("id", s_i + 1)
            for l_i, ln in enumerate(lines):
                line_mp3 = tts_dir / f"line_{sid:02d}_{l_i + 1:02d}.mp3"
                if line_mp3.exists() and line_mp3.stat().st_size > 1000:
                    continue
                raw_wav = tts_dir / f"line_{sid:02d}_{l_i + 1:02d}.raw.wav"
                ref_a = ln["ref_audio"] or (default_ref_audio or "")
                ref_t = ln["ref_text"] or (default_ref_text or "")
                vieneu_jobs.append(
                    {
                        "text": ln["text"],
                        "voice": ln["voice"],
                        "ref_audio": ref_a,
                        "ref_text": ref_t,
                        "out_wav": str(raw_wav),
                    }
                )
                vieneu_pending.append((raw_wav, line_mp3, ln["fx"]))

        if vieneu_jobs:
            manifest_path = tts_dir / "vieneu_manifest.json"
            manifest_path.write_text(json.dumps(vieneu_jobs, ensure_ascii=False, indent=2), encoding="utf-8")
            py_exe = vieneu_python or _discover_venv_python("vieneu") or sys.executable
            batch_script = Path(__file__).resolve().parent / "vieneu_batch_tts.py"
            subprocess.run([py_exe, "-u", str(batch_script), "--manifest", str(manifest_path)], check=True)
            for raw_wav, line_mp3, fx in vieneu_pending:
                _postprocess_tts_audio(raw_wav, line_mp3, fx=fx, atempo=atempo)

    active_engine = tts_engine
    results: list[dict[str, Any]] = []

    for s_i, (sc, lines) in enumerate(zip(scenes, scene_lines_list)):
        sid = sc.get("id", s_i + 1)
        scene_mp3 = tts_dir / f"scene_{sid:02d}.mp3"

        if sc.get("audio"):
            custom = Path(sc["audio"])
            if not custom.exists():
                raise FileNotFoundError(f"Missing scene audio: {custom}")
            dur = probe_duration(custom)
            results.append(
                {
                    "scene_mp3": custom,
                    "speech_dur": dur,
                    "line_timings": [{**lines[0], "rel_start": 0.0, "dur": dur}],
                }
            )
            continue

        line_mp3s: list[Path] = []
        for l_i, ln in enumerate(lines):
            line_mp3 = tts_dir / f"line_{sid:02d}_{l_i + 1:02d}.mp3"
            if not (line_mp3.exists() and line_mp3.stat().st_size > 1000):
                if active_engine in ("edge_tts", "auto"):
                    try:
                        raw_mp3 = line_mp3.with_suffix(".raw.mp3")
                        await _try_edge_tts_line(ln["text"], ln["voice"], raw_mp3)
                        _postprocess_tts_audio(raw_mp3, line_mp3, fx=ln["fx"], atempo=1.0)
                        await asyncio.sleep(0.3)
                    except Exception as exc:
                        if active_engine == "edge_tts":
                            raise
                        print(f"    edge-tts unavailable ({type(exc).__name__}), switching cleanly to gTTS...")
                        active_engine = "gtts"
                        _synth_gtts_line(ln["text"], lang, line_mp3, ln["fx"], atempo)
                else:
                    _synth_gtts_line(ln["text"], lang, line_mp3, ln["fx"], atempo)
            line_mp3s.append(line_mp3)

        # Build exact relative timing for every line
        line_timings: list[dict[str, Any]] = []
        rel_cursor = 0.0
        pauses = [ln["pause_after"] for ln in lines]
        for l_i, (ln, l_mp3) in enumerate(zip(lines, line_mp3s)):
            l_dur = probe_duration(l_mp3)
            line_timings.append({**ln, "rel_start": rel_cursor, "dur": l_dur})
            rel_cursor += l_dur
            if l_i < len(lines) - 1:
                rel_cursor += ln["pause_after"]

        _concat_line_audios(line_mp3s, pauses, scene_mp3)
        total_speech_dur = probe_duration(scene_mp3)
        results.append(
            {
                "scene_mp3": scene_mp3,
                "speech_dur": total_speech_dur,
                "line_timings": line_timings,
            }
        )

    return results


def _format_ass_time(seconds: float) -> str:
    cs_total = max(0, int(round(seconds * 100.0)))
    cs = cs_total % 100
    s_total = cs_total // 100
    s = s_total % 60
    m_total = s_total // 60
    m = m_total % 60
    h = m_total // 60
    return f"{h}:{m:02d}:{s:02d}.{cs:02d}"


def split_into_word_beats(text: str, max_words_per_beat: int = 4) -> list[list[str]]:
    clauses = [c.strip() for c in re.split(r"(?<=[.,!?;:])\s+", text.strip()) if c.strip()]
    beats: list[list[str]] = []
    for clause in clauses:
        words = clause.split()
        i = 0
        while i < len(words):
            rem = len(words) - i
            if rem <= max_words_per_beat:
                beats.append(words[i:])
                break
            if rem == max_words_per_beat + 1:
                beats.append(words[i : i + max_words_per_beat - 1])
                i += max_words_per_beat - 1
            else:
                beats.append(words[i : i + max_words_per_beat])
                i += max_words_per_beat
    return beats


def _render_highlighted_beat(
    words: list[str],
    active_idx: int,
    base_color: str = "&H00FFFFFF&",
    max_line_chars: int = 18,
) -> str:
    styled: list[str] = []
    for idx, w in enumerate(words):
        if idx == active_idx:
            styled.append(r"{\c&H0000D7FF&\fscx108\fscy108}" + w + f"{{\\c{base_color}\\fscx100\\fscy100}}")
        else:
            styled.append(f"{{\\c{base_color}}}{w}")

    plain = " ".join(words)
    if len(plain) <= max_line_chars or len(words) <= 2:
        return " ".join(styled)

    mid = len(words) // 2
    return " ".join(styled[:mid]) + r"\N" + " ".join(styled[mid:])


def build_shorts_ass_subtitles(
    out_ass_path: Path,
    width: int,
    height: int,
    scene_timeline: list[dict[str, Any]],
    font_name: str,
    title_overlay: str = "",
    subtitle_overlay: str = "",
) -> Path:
    """Write UTF-8-BOM ASS captions with speaker colors, speaker badges, and active-word highlight."""
    is_portrait = height > width
    scale = width / 1080.0 if is_portrait else width / 1920.0

    sub_size = int(round((62 if is_portrait else 54) * scale))
    badge_size = int(round((30 if is_portrait else 28) * scale))
    margin_v = int(round((330 if is_portrait else 72) * scale))
    margin_lr = int(round((80 if is_portrait else 120) * scale))
    title_main_size = int(round((68 if is_portrait else 78) * scale))
    title_sub_size = int(round((34 if is_portrait else 38) * scale))
    max_words_beat = 4 if is_portrait else 6
    max_line_chars = 18 if is_portrait else 38

    header = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {width}
PlayResY: {height}
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Sub,{font_name},{sub_size},&H00FFFFFF,&H000000FF,&H00000000,&HB8000000,-1,0,0,0,100,100,0.4,0,1,4.5,2.5,2,{margin_lr},{margin_lr},{margin_v},1
Style: SpeakerTag,{font_name},{badge_size},&H0000D7FF,&H000000FF,&H00000000,&HC8000000,-1,0,0,0,100,100,1.2,0,1,3.2,1.5,2,{margin_lr},{margin_lr},{margin_v + int(round(132 * scale))},1
Style: TitleMain,{font_name},{title_main_size},&H00F4F6FA,&H000000FF,&H000A0A28,&HC0000000,-1,0,0,0,100,100,2.0,0,1,5.0,3,5,60,60,40,1
Style: TitleSub,{font_name},{title_sub_size},&H004545EE,&H000000FF,&H00000000,&HC0000000,-1,0,0,0,100,100,1.2,0,1,3.5,2,5,60,60,40,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    lines: list[str] = [header]

    cx = width // 2
    cy_main = int(height * (0.35 if is_portrait else 0.44))
    cy_sub = cy_main + int(round(78 * scale))
    if title_overlay:
        lines.append(
            f"Dialogue: 2,{_format_ass_time(0.05)},{_format_ass_time(2.7)},TitleMain,,0,0,0,,"
            f"{{\\an5\\pos({cx},{cy_main})\\fad(250,500)}}{title_overlay}\n"
        )
    if subtitle_overlay:
        lines.append(
            f"Dialogue: 2,{_format_ass_time(0.15)},{_format_ass_time(2.7)},TitleSub,,0,0,0,,"
            f"{{\\an5\\pos({cx},{cy_sub})\\fad(350,500)}}{subtitle_overlay}\n"
        )

    for sc in scene_timeline:
        j_cut = float(sc.get("j_cut_sec", 0.0))
        speech_origin = max(0.0, float(sc["start_sec"]) + float(sc.get("lead_pause", 0.15)) - j_cut)

        for lt in sc["line_timings"]:
            l_start = speech_origin + float(lt["rel_start"])
            l_dur = float(lt["dur"])
            base_color = lt.get("subtitle_color", "&H00FFFFFF&")
            label = (lt.get("label") or "").strip()

            if label:
                lines.append(
                    f"Dialogue: 1,{_format_ass_time(l_start)},{_format_ass_time(l_start + l_dur)},SpeakerTag,,0,0,0,,"
                    f"{{\\c{base_color}}}[ {label} ]\n"
                )

            beats = split_into_word_beats(lt["text"], max_words_per_beat=max_words_beat)
            flat_weights = [max(2, len(w)) for b in beats for w in b]
            total_w = float(max(1, sum(flat_weights)))

            cursor = l_start
            for b_idx, beat in enumerate(beats):
                for w_idx, word in enumerate(beat):
                    w_len = max(2, len(word))
                    dur = l_dur * (w_len / total_w)
                    t0 = cursor
                    t1 = cursor + dur
                    if b_idx == len(beats) - 1 and w_idx == len(beat) - 1:
                        t1 = max(t1, l_start + l_dur + 0.04)
                    cursor += dur
                    rendered = _render_highlighted_beat(
                        beat,
                        w_idx,
                        base_color=base_color,
                        max_line_chars=max_line_chars,
                    )
                    lines.append(
                        f"Dialogue: 0,{_format_ass_time(t0)},{_format_ass_time(t1)},Sub,,0,0,0,,{rendered}\n"
                    )

    out_ass_path.parent.mkdir(parents=True, exist_ok=True)
    out_ass_path.write_text("".join(lines), encoding="utf-8-sig")
    return out_ass_path


def _cover_resize(img_bgr: np.ndarray, target_w: int, target_h: int) -> np.ndarray:
    ih, iw = img_bgr.shape[:2]
    target_ar = target_w / float(target_h)
    src_ar = iw / float(ih)
    if src_ar > target_ar:
        new_w = int(round(ih * target_ar))
        x0 = (iw - new_w) // 2
        cropped = img_bgr[:, x0 : x0 + new_w]
    else:
        new_h = int(round(iw / target_ar))
        y0 = (ih - new_h) // 2
        cropped = img_bgr[y0 : y0 + new_h, :]
    return cv2.resize(cropped, (target_w, target_h), interpolation=cv2.INTER_LANCZOS4)


def _apply_horror_grade(img_bgr: np.ndarray) -> np.ndarray:
    f = img_bgr.astype(np.float32) / 255.0
    f = np.clip((f - 0.5) * 1.07 + 0.5, 0.0, 1.0)
    shadow_w = np.clip(1.0 - f.mean(axis=2, keepdims=True) * 1.6, 0.0, 1.0)
    f[:, :, 0] = np.clip(f[:, :, 0] + 0.030 * shadow_w[:, :, 0], 0.0, 1.0)
    f[:, :, 1] = np.clip(f[:, :, 1] + 0.012 * shadow_w[:, :, 0], 0.0, 1.0)
    return (f * 255.0).astype(np.uint8)


def _build_vignette_mask(width: int, height: int) -> np.ndarray:
    xs = np.linspace(-1.0, 1.0, width, dtype=np.float32)
    ys = np.linspace(-1.0, 1.0, height, dtype=np.float32)
    xv, yv = np.meshgrid(xs, ys)
    r2 = xv * xv * 0.85 + yv * yv * 1.05
    mask = 1.0 - 0.46 * np.clip((r2 - 0.34) / 1.25, 0.0, 1.0)
    return mask[:, :, None].astype(np.float32)


def _ease_in_out(p: float) -> float:
    return p * p * (3.0 - 2.0 * p)


def _apply_transition_and_twist(
    frame: np.ndarray,
    f_i: int,
    n_frames: int,
    sec_in_scene: float,
    motion: str,
    transition_in: str,
    is_last_scene: bool,
    fps: int,
) -> tuple[np.ndarray, float]:
    """Apply pro cut transitions (whip_zoom / flash_cut / act fade_black) + twist impact."""
    gain = 1.0
    if transition_in == "fade_black":
        fade_in_f = int(round(0.35 * fps))
        if f_i < fade_in_f:
            gain *= f_i / float(max(1, fade_in_f))
    elif transition_in == "whip_zoom" and f_i < 6:
        # Crisp 6-frame zoom settle
        p = f_i / 6.0
        scale = 1.14 - 0.14 * _ease_in_out(p)
        h, w = frame.shape[:2]
        M = np.array(
            [[scale, 0.0, w * 0.5 * (1.0 - scale)], [0.0, scale, h * 0.5 * (1.0 - scale)]],
            dtype=np.float32,
        )
        frame = cv2.warpAffine(frame, M, (w, h), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT_101)
    elif transition_in == "flash_cut" and f_i < 5:
        flash = 0.45 * (1.0 - f_i / 5.0)
        frame = np.clip(frame.astype(np.float32) + 255.0 * flash, 0.0, 255.0).astype(np.uint8)

    if is_last_scene:
        fade_out_f = int(round(0.75 * fps))
        if f_i >= n_frames - fade_out_f:
            gain *= (n_frames - 1 - f_i) / float(max(1, fade_out_f))

    if motion == "twist_punch" and 0.28 <= sec_in_scene <= 0.72:
        dt = sec_in_scene - 0.28
        flash = 0.26 * float(np.exp(-dt * 9.0))
        if flash > 0.005:
            f = frame.astype(np.float32)
            f[:, :, 2] = np.clip(f[:, :, 2] + 255.0 * flash, 0.0, 255.0)
            f[:, :, 0] *= 1.0 - flash * 0.45
            f[:, :, 1] *= 1.0 - flash * 0.55
            frame = f.astype(np.uint8)

    return frame, gain


def _render_motion_frame(
    src_overscan: np.ndarray,
    out_w: int,
    out_h: int,
    progress: float,
    sec_in_scene: float,
    motion: str,
) -> np.ndarray:
    src_h, src_w = src_overscan.shape[:2]
    base_scale = out_w / float(src_w)
    max_pan_x = (src_w * base_scale - out_w) * 0.5
    e = _ease_in_out(progress)

    zoom = 1.04
    pan_x = 0.0
    pan_y = 0.0

    if motion == "zoom_in":
        zoom = 1.01 + 0.10 * e
    elif motion == "zoom_out":
        zoom = 1.11 - 0.10 * e
    elif motion == "pan_right":
        zoom = 1.08
        pan_x = (0.5 - e) * 1.4 * abs(max_pan_x)
    elif motion == "pan_left":
        zoom = 1.08
        pan_x = (e - 0.5) * 1.4 * abs(max_pan_x)
    elif motion == "tension_zoom":
        zoom = 1.01 + 0.11 * (progress**1.3)
    elif motion == "slow_push":
        zoom = 1.01 + 0.05 * e
    elif motion == "zoom_shake":
        zoom = 1.02 + 0.09 * e
        if progress > 0.35:
            amp = 6.5 * min(1.0, (progress - 0.35) / 0.25)
            pan_x += amp * (np.sin(sec_in_scene * 34.0) + 0.5 * np.sin(sec_in_scene * 57.0))
            pan_y += amp * 0.7 * (np.cos(sec_in_scene * 29.0) + 0.5 * np.sin(sec_in_scene * 47.0))
    elif motion == "twist_punch":
        if sec_in_scene < 0.28:
            zoom = 1.02 + 0.02 * (sec_in_scene / 0.28)
        else:
            dt = sec_in_scene - 0.28
            punch = min(1.0, dt / 0.18)
            zoom = 1.04 + 0.10 * _ease_in_out(punch)
            decay = float(np.exp(-dt * 4.5))
            pan_x += 16.0 * decay * np.sin(dt * 68.0)
            pan_y += 12.0 * decay * np.cos(dt * 54.0)

    eff_scale = base_scale * zoom
    tx = (out_w * 0.5) - (src_w * 0.5) * eff_scale + pan_x
    ty = (out_h * 0.5) - (src_h * 0.5) * eff_scale + pan_y
    M = np.array([[eff_scale, 0.0, tx], [0.0, eff_scale, ty]], dtype=np.float32)

    return cv2.warpAffine(
        src_overscan,
        M,
        (out_w, out_h),
        flags=cv2.INTER_LINEAR,
        borderMode=cv2.BORDER_REFLECT_101,
    )


def _load_video_clip_frames(
    video_path: Path, out_w: int, out_h: int, target_frames: int
) -> list[np.ndarray]:
    """Decode & cover-fit a clip, playing strictly FORWARD (no reverse ping-pong)."""
    cap = cv2.VideoCapture(str(video_path))
    if not cap.isOpened():
        raise RuntimeError(f"Failed to open video clip: {video_path}")

    raw_frames: list[np.ndarray] = []
    while True:
        ok, frm = cap.read()
        if not ok:
            break
        raw_frames.append(_apply_horror_grade(_cover_resize(frm, out_w, out_h)))
    cap.release()

    if not raw_frames:
        raise RuntimeError(f"Video clip contains 0 readable frames: {video_path}")

    n_src = len(raw_frames)
    if n_src == 1:
        return [raw_frames[0]] * target_frames

    # Smooth forward-only time mapping across [0 .. n_src - 1]
    out: list[np.ndarray] = []
    denom = float(max(1, target_frames - 1))
    for f_i in range(target_frames):
        idx = min(n_src - 1, int(round((f_i / denom) * (n_src - 1))))
        out.append(raw_frames[idx])
    return out


def _maybe_render_depthflow(
    image_path: Path,
    out_mp4: Path,
    duration_sec: float,
    out_w: int,
    out_h: int,
    fps: int,
    depthflow_bin: str | None,
) -> Path | None:
    if not depthflow_bin:
        return None
    if out_mp4.exists() and out_mp4.stat().st_size > 10_000:
        return out_mp4
    out_mp4.parent.mkdir(parents=True, exist_ok=True)
    env = os.environ.copy()
    env.pop("DISPLAY", None)
    env.pop("WAYLAND_DISPLAY", None)
    env["WINDOW_EGL"] = "1"
    cmd = [
        depthflow_bin,
        "main",
        "--image",
        str(image_path),
        "--output",
        str(out_mp4),
        "--time",
        f"{duration_sec:.2f}",
        "--fps",
        str(fps),
        "--width",
        str(out_w),
        "--height",
        str(out_h),
    ]
    res = subprocess.run(cmd, env=env, capture_output=True, text=True)
    if res.returncode == 0 and out_mp4.exists() and out_mp4.stat().st_size > 10_000:
        return out_mp4
    return None


def render_single_video(
    script_path: Path,
    vieneu_python: str | None = None,
    depthflow_bin: str | None = None,
    tts_engine_override: str | None = None,
    ref_audio_override: str | None = None,
) -> Path:
    script_path = script_path.resolve()
    cfg = json.loads(script_path.read_text(encoding="utf-8"))
    root_dir = Path.cwd()

    slug = slugify(script_path.stem)
    aspect = cfg.get("aspect_ratio", "9:16")
    if aspect not in ASPECT_PRESETS:
        raise ValueError(f"Unsupported aspect_ratio '{aspect}', expected {list(ASPECT_PRESETS)}")
    out_w, out_h = ASPECT_PRESETS[aspect]
    fps = int(cfg.get("fps", 30))

    assets_dir = Path(cfg["assets_dir"])
    if not assets_dir.is_absolute():
        assets_dir = root_dir / assets_dir

    out_video = Path(cfg["output_file"])
    if not out_video.is_absolute():
        out_video = root_dir / out_video
    out_video.parent.mkdir(parents=True, exist_ok=True)

    build_dir = root_dir / "build" / slug
    tts_dir = build_dir / "tts"
    depthflow_dir = build_dir / "depthflow"
    build_dir.mkdir(parents=True, exist_ok=True)

    scenes = cfg["scenes"]
    cast = cfg.get("cast", {})
    tts_engine = tts_engine_override or cfg.get("tts_engine", "vieneu")
    default_voice = cfg.get("voice", "Thiện Minh")
    lang = cfg.get("lang", "vi")
    atempo = float(cfg.get("tts_tempo", 1.0))
    ref_audio = ref_audio_override or cfg.get("ref_audio")
    if not ref_audio:
        default_narrator = root_dir / "voices" / "narrator.wav"
        if default_narrator.exists():
            ref_audio = str(default_narrator)
    ref_text = cfg.get("ref_text")
    use_df_global = bool(cfg.get("use_depthflow", False))
    df_bin = depthflow_bin or _discover_depthflow_bin()

    print(f"[{slug}] 1/5 Synthesizing multi-voice dialogue ({tts_engine}) for {len(scenes)} scenes...")
    speech_results = asyncio.run(
        synthesize_dialogue_scenes(
            scenes,
            cast,
            tts_dir,
            tts_engine=tts_engine,
            default_voice=default_voice,
            lang=lang,
            atempo=atempo,
            default_ref_audio=ref_audio,
            default_ref_text=ref_text,
            vieneu_python=vieneu_python,
        )
    )

    print(f"[{slug}] 2/5 Building frame-locked Shorts timeline...")
    timeline: list[dict[str, Any]] = []
    cur_frames = 0
    for s_i, (sc, sp_res) in enumerate(zip(scenes, speech_results)):
        speech_dur = float(sp_res["speech_dur"])
        lead_pause = float(sc.get("lead_pause", 0.12))
        tail_pause = float(sc.get("tail_pause", 0.18))
        j_cut_sec = float(sc.get("j_cut_sec", 0.0)) if s_i > 0 else 0.0
        raw_dur = max(0.8, lead_pause + speech_dur + tail_pause - j_cut_sec)
        frame_count = max(int(round(0.8 * fps)), int(round(raw_dur * fps)))
        scene_dur = frame_count / float(fps)
        start_sec = cur_frames / float(fps)
        end_sec = (cur_frames + frame_count) / float(fps)
        cur_frames += frame_count

        video_rel = sc.get("video")
        image_rel = sc.get("image")
        video_path = (assets_dir / video_rel) if video_rel else None
        image_path = (assets_dir / image_rel) if image_rel else None

        if not (video_path and video_path.exists()) and not (image_path and image_path.exists()):
            raise FileNotFoundError(
                f"Scene {sc.get('id')} has neither video ({video_path}) nor image ({image_path}) on disk."
            )

        timeline.append(
            {
                **sc,
                "tts_path": str(sp_res["scene_mp3"]),
                "line_timings": sp_res["line_timings"],
                "video_path": str(video_path) if (video_path and video_path.exists()) else None,
                "image_path": str(image_path) if (image_path and image_path.exists()) else None,
                "speech_dur": speech_dur,
                "lead_pause": lead_pause,
                "tail_pause": tail_pause,
                "j_cut_sec": j_cut_sec,
                "frame_count": frame_count,
                "scene_dur": scene_dur,
                "start_sec": start_sec,
                "end_sec": end_sec,
            }
        )

    total_sec = cur_frames / float(fps)
    print(f"[{slug}]    Total duration: {total_sec:.2f}s ({cur_frames} frames @ {fps}fps, {out_w}x{out_h})")

    print(f"[{slug}] 3/5 Mixing procedural horror BGM + SFX + multi-voice dialogue...")
    master_wav = build_dir / "master_audio.wav"
    mix_master_audio(timeline, total_sec, master_wav)

    print(f"[{slug}] 4/5 Generating speaker-colored CapCut ASS subtitles...")
    ass_path = build_dir / "subtitles.ass"
    font_name = cfg.get("subtitle_font", _default_subtitle_font())
    build_shorts_ass_subtitles(
        ass_path,
        out_w,
        out_h,
        timeline,
        font_name=font_name,
        title_overlay=cfg.get("title_overlay", ""),
        subtitle_overlay=cfg.get("subtitle_overlay", ""),
    )

    print(f"[{slug}] 5/5 Rendering linked forward-only frames & encoding MP4...")
    ov_w = int(round(out_w * OVERSCAN))
    ov_h = int(round(out_h * OVERSCAN))
    vignette = _build_vignette_mask(out_w, out_h)

    ffmpeg_cmd = [
        "ffmpeg",
        "-y",
        "-v",
        "error",
        "-f",
        "rawvideo",
        "-vcodec",
        "rawvideo",
        "-pix_fmt",
        "bgr24",
        "-s",
        f"{out_w}x{out_h}",
        "-r",
        str(fps),
        "-i",
        "pipe:0",
        "-i",
        master_wav.name,
        "-vf",
        f"ass={ass_path.name}",
        "-c:v",
        "libx264",
        "-preset",
        "medium",
        "-crf",
        "18",
        "-pix_fmt",
        "yuv420p",
        "-c:a",
        "aac",
        "-b:a",
        "192k",
        "-movflags",
        "+faststart",
        "-shortest",
        str(out_video),
    ]

    proc = subprocess.Popen(ffmpeg_cmd, stdin=subprocess.PIPE, cwd=str(build_dir))
    assert proc.stdin is not None

    try:
        num_scenes = len(timeline)
        for s_idx, sc in enumerate(timeline):
            n_frames = sc["frame_count"]
            motion = sc.get("motion", "zoom_in")
            default_trans = "fade_black" if s_idx == 0 else "cut"
            transition_in = sc.get("transition_in", default_trans)
            is_last = s_idx == num_scenes - 1

            clip_frames: list[np.ndarray] | None = None
            if sc["video_path"]:
                clip_frames = _load_video_clip_frames(Path(sc["video_path"]), out_w, out_h, n_frames)
            elif sc["image_path"] and (sc.get("use_depthflow", use_df_global)) and df_bin:
                df_mp4 = _maybe_render_depthflow(
                    Path(sc["image_path"]),
                    depthflow_dir / f"scene_{sc.get('id', s_idx + 1):02d}.mp4",
                    sc["scene_dur"],
                    out_w,
                    out_h,
                    fps,
                    df_bin,
                )
                if df_mp4:
                    clip_frames = _load_video_clip_frames(df_mp4, out_w, out_h, n_frames)

            overscan_img: np.ndarray | None = None
            if clip_frames is None:
                raw_img = cv2.imread(sc["image_path"], cv2.IMREAD_COLOR)
                if raw_img is None:
                    raise RuntimeError(f"Failed to read image: {sc['image_path']}")
                overscan_img = _apply_horror_grade(_cover_resize(raw_img, ov_w, ov_h))

            for f_i in range(n_frames):
                sec_in_scene = f_i / float(fps)
                if clip_frames is not None:
                    frame = clip_frames[f_i]
                else:
                    assert overscan_img is not None
                    progress = f_i / float(max(1, n_frames - 1))
                    frame = _render_motion_frame(overscan_img, out_w, out_h, progress, sec_in_scene, motion)

                frame, gain = _apply_transition_and_twist(
                    frame, f_i, n_frames, sec_in_scene, motion, transition_in, is_last, fps
                )
                out_frame = np.clip(frame.astype(np.float32) * (vignette * gain), 0.0, 255.0).astype(np.uint8)
                proc.stdin.write(out_frame.tobytes())
    finally:
        proc.stdin.close()

    ret = proc.wait()
    if ret != 0:
        raise RuntimeError(f"ffmpeg exited with code {ret}")

    print(f"[{slug}] DONE -> {out_video}")
    return out_video


def main() -> int:
    parser = argparse.ArgumentParser(description="VPS Shorts v3 Pro batch generator.")
    parser.add_argument("script", nargs="?", help="Path to a single story JSON script.")
    parser.add_argument("--batch", help="Directory of *.json story scripts to render in batch.")
    parser.add_argument("--vieneu-python", help="Path to VieNeu-TTS virtualenv python executable.")
    parser.add_argument("--depthflow-bin", help="Path to depthflow CLI executable.")
    parser.add_argument("--tts-engine", help="Override TTS engine (vieneu | edge_tts | gtts | auto).")
    parser.add_argument("--ref-audio", help="Override narrator reference WAV path.")
    parser.add_argument("--gpu", help="Pin CUDA GPU index (e.g. '1' for RTX 2070).")
    args = parser.parse_args()

    if args.gpu is not None:
        os.environ["CUDA_DEVICE_ORDER"] = "PCI_BUS_ID"
        os.environ["CUDA_VISIBLE_DEVICES"] = str(args.gpu)
        os.environ.setdefault("PYTORCH_CUDA_ALLOC_CONF", "expandable_segments:True")

    if args.batch:
        batch_dir = Path(args.batch)
        scripts = sorted(batch_dir.glob("*.json"))
        if not scripts:
            print(f"No .json scripts found in {batch_dir}", file=sys.stderr)
            return 1
        for sp in scripts:
            render_single_video(
                sp,
                vieneu_python=args.vieneu_python,
                depthflow_bin=args.depthflow_bin,
                tts_engine_override=args.tts_engine,
                ref_audio_override=args.ref_audio,
            )
        return 0

    if not args.script:
        parser.print_help()
        return 1

    render_single_video(
        Path(args.script),
        vieneu_python=args.vieneu_python,
        depthflow_bin=args.depthflow_bin,
        tts_engine_override=args.tts_engine,
        ref_audio_override=args.ref_audio,
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
