"""VPS-ready 9:16 Shorts batch video generator (local neural TTS + animated clips + CapCut-style captions).

Supports:
- Real animated video clips per scene ("video": "clip_01.mp4" from WanGP / ComfyUI / Roblox)
- DepthFlow 3D depth-parallax pre-pass ("use_depthflow": true) or smooth sub-pixel OpenCV motion
- Local Vietnamese neural voice + 3-5s voice cloning via VieNeu-TTS ("tts_engine": "vieneu")
- Fallbacks: "edge_tts", "gtts", "auto", or pre-recorded per-scene "audio"
- CapCut-style active-word highlighted Vietnamese ASS captions in 9:16 safe zone

Usage:
    python generate_shorts.py scripts/shorts_o_thi_tran_nay_v2.json
    python generate_shorts.py --batch scripts/
"""

from __future__ import annotations

import argparse
import asyncio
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

from sound_design import mix_master_audio

ASPECT_PRESETS: dict[str, tuple[int, int]] = {
    "9:16": (1080, 1920),
    "16:9": (1920, 1080),
}
OVERSCAN = 1.14


def slugify(name: str) -> str:
    s = re.sub(r"[^a-zA-Z0-9_-]+", "_", name.strip().lower()).strip("_")
    return s or "shorts"


def _default_subtitle_font() -> str:
    return "Segoe UI" if sys.platform.startswith("win") else "Noto Sans"


def _discover_venv_python(venv_name: str) -> str | None:
    """Locate an isolated sibling virtualenv python executable if present."""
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


def _postprocess_tts_audio(raw_audio: Path, final_mp3: Path, atempo: float = 1.0) -> None:
    af_parts = ["highpass=f=80"]
    if abs(atempo - 1.0) > 1e-3:
        af_parts.append(f"atempo={atempo:.3f}")
    af_parts.append("acompressor=threshold=-18dB:ratio=2.5:attack=10:release=120")
    cmd = [
        "ffmpeg",
        "-y",
        "-v",
        "error",
        "-i",
        str(raw_audio),
        "-af",
        ",".join(af_parts),
        "-c:a",
        "libmp3lame",
        "-b:a",
        "192k",
        str(final_mp3),
    ]
    subprocess.run(cmd, check=True)
    raw_audio.unlink(missing_ok=True)


def _synth_vieneu_scene(
    text: str,
    out_mp3: Path,
    ref_audio: str | None,
    ref_text: str | None,
    vieneu_python: str | None,
    atempo: float,
) -> None:
    """Synthesize Vietnamese speech locally using pnnbao97/VieNeu-TTS (48kHz neural + cloning)."""
    raw_wav = out_mp3.with_suffix(".vieneu.wav")
    py_exe = vieneu_python or _discover_venv_python("vieneu") or sys.executable
    ref_audio_arg = str(Path(ref_audio).resolve()) if ref_audio else ""
    ref_text_arg = ref_text or ""

    inline_code = (
        "import sys; from vieneu import Vieneu; "
        "text, out_wav, ref_audio, ref_text = sys.argv[1:5]; "
        "v = Vieneu(); "
        "kw = {'denoise': True}; "
        "\nif ref_audio: kw['ref_audio'] = ref_audio\n"
        "if ref_text: kw['ref_text'] = ref_text\n"
        "audio = v.infer(text, **kw); "
        "v.save(audio, out_wav)"
    )
    subprocess.run(
        [py_exe, "-c", inline_code, text, str(raw_wav), ref_audio_arg, ref_text_arg],
        check=True,
    )
    _postprocess_tts_audio(raw_wav, out_mp3, atempo=atempo)


async def _try_edge_tts_scene(text: str, voice: str, out_mp3: Path) -> None:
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


def _synth_gtts_scene(text: str, lang: str, out_mp3: Path, atempo: float) -> None:
    from gtts import gTTS

    raw_mp3 = out_mp3.with_suffix(".raw.mp3")
    gTTS(text=text, lang=lang, slow=False).save(str(raw_mp3))
    _postprocess_tts_audio(raw_mp3, out_mp3, atempo=atempo)


async def synthesize_tts_batch(
    scenes: list[dict[str, Any]],
    tts_dir: Path,
    tts_engine: str,
    voice: str,
    lang: str,
    atempo: float,
    default_ref_audio: str | None,
    default_ref_text: str | None,
    vieneu_python: str | None,
) -> list[Path]:
    """Synthesize consistent voiceovers across all scenes."""
    tts_dir.mkdir(parents=True, exist_ok=True)
    marker_file = tts_dir / ".engine"
    marker_val = f"{tts_engine}:{voice}:{lang}:{atempo:.3f}:{default_ref_audio or ''}"
    if marker_file.exists() and marker_file.read_text(encoding="utf-8").strip() != marker_val:
        for stale in tts_dir.glob("*.mp3"):
            stale.unlink(missing_ok=True)
    marker_file.write_text(marker_val, encoding="utf-8")

    active_engine = tts_engine
    out_paths: list[Path] = []

    for i, sc in enumerate(scenes):
        idx = sc.get("id", i + 1)
        out_mp3 = tts_dir / f"scene_{idx:02d}.mp3"

        if sc.get("audio"):
            custom = Path(sc["audio"])
            if not custom.exists():
                raise FileNotFoundError(f"Missing scene audio: {custom}")
            out_paths.append(custom)
            continue

        if out_mp3.exists() and out_mp3.stat().st_size > 1000:
            out_paths.append(out_mp3)
            continue

        text = sc["narration"]
        ref_audio = sc.get("ref_audio", default_ref_audio)
        ref_text = sc.get("ref_text", default_ref_text)

        if active_engine == "vieneu":
            _synth_vieneu_scene(text, out_mp3, ref_audio, ref_text, vieneu_python, atempo)
            out_paths.append(out_mp3)
            continue

        if active_engine in ("edge_tts", "auto"):
            try:
                raw_mp3 = out_mp3.with_suffix(".raw.mp3")
                await _try_edge_tts_scene(text, voice, raw_mp3)
                _postprocess_tts_audio(raw_mp3, out_mp3, atempo=1.0)
                out_paths.append(out_mp3)
                await asyncio.sleep(0.35)
                continue
            except Exception as exc:
                if active_engine == "edge_tts":
                    raise
                print(f"    edge-tts unavailable ({type(exc).__name__}), falling back cleanly to gTTS...")
                for stale in tts_dir.glob("*.mp3"):
                    stale.unlink(missing_ok=True)
                out_paths.clear()
                active_engine = "gtts"
                for prev_j in range(i):
                    prev_sc = scenes[prev_j]
                    prev_idx = prev_sc.get("id", prev_j + 1)
                    prev_mp3 = tts_dir / f"scene_{prev_idx:02d}.mp3"
                    _synth_gtts_scene(prev_sc["narration"], lang, prev_mp3, atempo)
                    out_paths.append(prev_mp3)

        _synth_gtts_scene(text, lang, out_mp3, atempo)
        out_paths.append(out_mp3)

    return out_paths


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
    """Split narration into punchy 3-5 word Shorts beats respecting punctuation."""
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
            # Avoid 1-word orphan beat at end of clause
            if rem == max_words_per_beat + 1:
                beats.append(words[i : i + max_words_per_beat - 1])
                i += max_words_per_beat - 1
            else:
                beats.append(words[i : i + max_words_per_beat])
                i += max_words_per_beat
    return beats


def _render_highlighted_beat(words: list[str], active_idx: int, max_line_chars: int = 18) -> str:
    """Format beat with active word highlighted in bold gold (&H0000D7FF&) and balanced 2-line wrap."""
    styled: list[str] = []
    for idx, w in enumerate(words):
        if idx == active_idx:
            styled.append(r"{\c&H0000D7FF&\fscx108\fscy108}" + w + r"{\c&H00FFFFFF&\fscx100\fscy100}")
        else:
            styled.append(w)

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
    """Write UTF-8-BOM ASS captions with CapCut-style active-word highlight in Shorts safe zone."""
    is_portrait = height > width
    scale = width / 1080.0 if is_portrait else width / 1920.0

    sub_size = int(round((64 if is_portrait else 56) * scale))
    margin_v = int(round((340 if is_portrait else 72) * scale))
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
Style: Sub,{font_name},{sub_size},&H00FFFFFF,&H000000FF,&H00000000,&HB0000000,-1,0,0,0,100,100,0.4,0,1,4.5,2.5,2,{margin_lr},{margin_lr},{margin_v},1
Style: TitleMain,{font_name},{title_main_size},&H00F4F6FA,&H000000FF,&H000A0A28,&HC0000000,-1,0,0,0,100,100,2.0,0,1,5.0,3,5,60,60,40,1
Style: TitleSub,{font_name},{title_sub_size},&H004545EE,&H000000FF,&H00000000,&HC0000000,-1,0,0,0,100,100,1.2,0,1,3.5,2,5,60,60,40,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    lines: list[str] = [header]

    cx = width // 2
    cy_main = int(height * (0.36 if is_portrait else 0.44))
    cy_sub = cy_main + int(round(78 * scale))
    if title_overlay:
        lines.append(
            f"Dialogue: 2,{_format_ass_time(0.05)},{_format_ass_time(2.9)},TitleMain,,0,0,0,,"
            f"{{\\an5\\pos({cx},{cy_main})\\fad(300,600)}}{title_overlay}\n"
        )
    if subtitle_overlay:
        lines.append(
            f"Dialogue: 2,{_format_ass_time(0.15)},{_format_ass_time(2.9)},TitleSub,,0,0,0,,"
            f"{{\\an5\\pos({cx},{cy_sub})\\fad(450,600)}}{subtitle_overlay}\n"
        )

    for sc in scene_timeline:
        speech_start = float(sc["start_sec"]) + float(sc.get("lead_pause", 0.15))
        speech_dur = float(sc["speech_dur"])
        beats = split_into_word_beats(sc["narration"], max_words_per_beat=max_words_beat)
        flat_weights = [max(2, len(w)) for b in beats for w in b]
        total_w = float(max(1, sum(flat_weights)))

        cursor = speech_start
        for b_idx, beat in enumerate(beats):
            for w_idx, word in enumerate(beat):
                w_len = max(2, len(word))
                dur = speech_dur * (w_len / total_w)
                t0 = cursor
                t1 = cursor + dur
                if b_idx == len(beats) - 1 and w_idx == len(beat) - 1:
                    t1 = max(t1, speech_start + speech_dur + 0.05)
                cursor += dur
                rendered = _render_highlighted_beat(beat, w_idx, max_line_chars=max_line_chars)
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
    f[:, :, 0] = np.clip(f[:, :, 0] + 0.032 * shadow_w[:, :, 0], 0.0, 1.0)
    f[:, :, 1] = np.clip(f[:, :, 1] + 0.014 * shadow_w[:, :, 0], 0.0, 1.0)
    return (f * 255.0).astype(np.uint8)


def _build_vignette_mask(width: int, height: int) -> np.ndarray:
    xs = np.linspace(-1.0, 1.0, width, dtype=np.float32)
    ys = np.linspace(-1.0, 1.0, height, dtype=np.float32)
    xv, yv = np.meshgrid(xs, ys)
    r2 = xv * xv * 0.85 + yv * yv * 1.05
    mask = 1.0 - 0.50 * np.clip((r2 - 0.32) / 1.25, 0.0, 1.0)
    return mask[:, :, None].astype(np.float32)


def _ease_in_out(p: float) -> float:
    return p * p * (3.0 - 2.0 * p)


def _apply_twist_overlay(frame: np.ndarray, sec_in_scene: float, motion: str) -> np.ndarray:
    if motion != "twist_punch" or sec_in_scene < 0.28 or sec_in_scene > 0.72:
        return frame
    dt = sec_in_scene - 0.28
    flash = 0.26 * float(np.exp(-dt * 9.0))
    if flash <= 0.005:
        return frame
    f = frame.astype(np.float32)
    f[:, :, 2] = np.clip(f[:, :, 2] + 255.0 * flash, 0.0, 255.0)
    f[:, :, 0] *= 1.0 - flash * 0.45
    f[:, :, 1] *= 1.0 - flash * 0.55
    return f.astype(np.uint8)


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
        pan_x = (0.5 - e) * 1.5 * abs(max_pan_x)
    elif motion == "pan_left":
        zoom = 1.08
        pan_x = (e - 0.5) * 1.5 * abs(max_pan_x)
    elif motion == "tension_zoom":
        zoom = 1.01 + 0.11 * (progress**1.35)
    elif motion == "slow_push":
        zoom = 1.01 + 0.05 * e
    elif motion == "zoom_shake":
        zoom = 1.02 + 0.10 * e
        if progress > 0.35:
            amp = 7.0 * min(1.0, (progress - 0.35) / 0.25)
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

    frame = cv2.warpAffine(
        src_overscan,
        M,
        (out_w, out_h),
        flags=cv2.INTER_LINEAR,
        borderMode=cv2.BORDER_REFLECT_101,
    )
    return _apply_twist_overlay(frame, sec_in_scene, motion)


def _load_video_clip_frames(
    video_path: Path, out_w: int, out_h: int, target_frames: int, target_fps: int
) -> list[np.ndarray]:
    """Decode & cover-fit a real AI/Roblox MP4 clip, ping-pong looping smoothly to target_frames."""
    cap = cv2.VideoCapture(str(video_path))
    if not cap.isOpened():
        raise RuntimeError(f"Failed to open video clip: {video_path}")

    src_fps = cap.get(cv2.CAP_PROP_FPS) or float(target_fps)
    raw_frames: list[np.ndarray] = []
    while True:
        ok, frm = cap.read()
        if not ok:
            break
        raw_frames.append(_apply_horror_grade(_cover_resize(frm, out_w, out_h)))
    cap.release()

    if not raw_frames:
        raise RuntimeError(f"Video clip contains 0 readable frames: {video_path}")

    # Resample source frames cleanly by time -> ping-pong sequence if clip is shorter than narration
    n_src = len(raw_frames)
    if n_src == 1:
        return [raw_frames[0]] * target_frames

    ping_pong_indices = list(range(n_src)) + list(range(n_src - 2, 0, -1))
    cycle_len = len(ping_pong_indices)
    out: list[np.ndarray] = []
    for f_i in range(target_frames):
        src_pos = int(round((f_i / float(target_fps)) * src_fps))
        idx = ping_pong_indices[src_pos % cycle_len]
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
    """Optionally render 3D parallax video from a still image using DepthFlow if installed."""
    if not depthflow_bin:
        return None
    if out_mp4.exists() and out_mp4.stat().st_size > 5000:
        return out_mp4
    out_mp4.parent.mkdir(parents=True, exist_ok=True)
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
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode == 0 and out_mp4.exists() and out_mp4.stat().st_size > 5000:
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
    tts_engine = tts_engine_override or cfg.get("tts_engine", "vieneu")
    voice = cfg.get("voice", "vi-VN-NamMinhNeural")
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

    print(f"[{slug}] 1/5 Synthesizing voiceover ({tts_engine}) for {len(scenes)} scenes...")
    tts_paths = asyncio.run(
        synthesize_tts_batch(
            scenes,
            tts_dir,
            tts_engine=tts_engine,
            voice=voice,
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
    for sc, mp3_path in zip(scenes, tts_paths):
        speech_dur = probe_duration(mp3_path)
        lead_pause = float(sc.get("lead_pause", 0.15))
        tail_pause = float(sc.get("tail_pause", 0.25))
        raw_dur = lead_pause + speech_dur + tail_pause
        frame_count = max(fps, int(round(raw_dur * fps)))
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
                "tts_path": str(mp3_path),
                "video_path": str(video_path) if (video_path and video_path.exists()) else None,
                "image_path": str(image_path) if (image_path and image_path.exists()) else None,
                "speech_dur": speech_dur,
                "lead_pause": lead_pause,
                "tail_pause": tail_pause,
                "frame_count": frame_count,
                "scene_dur": scene_dur,
                "start_sec": start_sec,
                "end_sec": end_sec,
            }
        )

    total_sec = cur_frames / float(fps)
    print(f"[{slug}]    Total duration: {total_sec:.2f}s ({cur_frames} frames @ {fps}fps, {out_w}x{out_h})")

    print(f"[{slug}] 3/5 Mixing procedural horror BGM + SFX + voiceover...")
    master_wav = build_dir / "master_audio.wav"
    mix_master_audio(timeline, total_sec, master_wav)

    print(f"[{slug}] 4/5 Generating CapCut-style active-word ASS subtitles...")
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

    print(f"[{slug}] 5/5 Rendering animated video frames & encoding MP4...")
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
            fade_in_sec = 0.45 if s_idx == 0 else 0.22
            fade_out_sec = 0.85 if s_idx == num_scenes - 1 else 0.22
            fade_in_frames = int(round(fade_in_sec * fps))
            fade_out_frames = int(round(fade_out_sec * fps))

            clip_frames: list[np.ndarray] | None = None
            if sc["video_path"]:
                clip_frames = _load_video_clip_frames(Path(sc["video_path"]), out_w, out_h, n_frames, fps)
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
                    clip_frames = _load_video_clip_frames(df_mp4, out_w, out_h, n_frames, fps)

            overscan_img: np.ndarray | None = None
            if clip_frames is None:
                raw_img = cv2.imread(sc["image_path"], cv2.IMREAD_COLOR)
                if raw_img is None:
                    raise RuntimeError(f"Failed to read image: {sc['image_path']}")
                overscan_img = _apply_horror_grade(_cover_resize(raw_img, ov_w, ov_h))

            for f_i in range(n_frames):
                sec_in_scene = f_i / float(fps)
                if clip_frames is not None:
                    frame = _apply_twist_overlay(clip_frames[f_i], sec_in_scene, motion)
                else:
                    assert overscan_img is not None
                    progress = f_i / float(max(1, n_frames - 1))
                    frame = _render_motion_frame(overscan_img, out_w, out_h, progress, sec_in_scene, motion)

                gain = 1.0
                if f_i < fade_in_frames:
                    gain *= f_i / float(max(1, fade_in_frames))
                if f_i >= n_frames - fade_out_frames:
                    gain *= (n_frames - 1 - f_i) / float(max(1, fade_out_frames))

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
    parser = argparse.ArgumentParser(description="VPS-ready 9:16 Shorts horror batch generator.")
    parser.add_argument("script", nargs="?", help="Path to a single story JSON script.")
    parser.add_argument("--batch", help="Directory of *.json story scripts to render in batch.")
    parser.add_argument("--vieneu-python", help="Path to VieNeu-TTS virtualenv python executable.")
    parser.add_argument("--depthflow-bin", help="Path to depthflow CLI executable.")
    parser.add_argument("--tts-engine", help="Override TTS engine (vieneu | edge_tts | gtts | auto).")
    parser.add_argument("--ref-audio", help="Override narrator reference WAV path for VieNeu voice cloning.")
    parser.add_argument("--gpu", help="Pin CUDA GPU index (e.g. '1' for RTX 2070) before running TTS/DepthFlow.")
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
