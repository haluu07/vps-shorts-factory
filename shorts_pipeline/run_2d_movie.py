"""End-to-End 2D/2.5D Vector Cutout Horror Movie Orchestrator (v6 Studio Engine).

Supports both 16:9 (1920x1080 YouTube Long-form 6-7 min) and 9:16 (1080x1920 Reels/Shorts/TikTok),
modular Character DNA (non-repeating casts per story), 5-layer 2.5D parallax horror backgrounds,
multi-voice Vietnamese VieNeu-TTS dialogue, RMS lip-sync, horror BGM/SFX, and ASS subtitles.
"""

from __future__ import annotations

import argparse
import asyncio
import json
import shutil
import subprocess
import sys
from pathlib import Path
from typing import Any

import numpy as np

from generate_shorts import (
    _default_subtitle_font,
    build_shorts_ass_subtitles,
    slugify,
    synthesize_dialogue_scenes,
)
from sound_design import SAMPLE_RATE, decode_audio_to_stereo_f32, mix_master_audio
from validate_2d_movie import audit_tts_loudness, validate_movie_script, validate_urban_script

ASPECT_SIZES: dict[str, tuple[int, int]] = {
    "16:9": (1920, 1080),
    "9:16": (1080, 1920),
}


def _discover_node_bin() -> str:
    here = Path(__file__).resolve()
    local_node = here.parent.parent / "tools" / "node" / "bin" / "node"
    if local_node.exists():
        return str(local_node)
    found = shutil.which("node")
    if found:
        return found
    raise FileNotFoundError("Node.js v20+ not found. Run ./setup_2d_vps.sh first.")


def _compute_lipsync_rms_curve(audio_path: Path, frame_count: int, fps: int) -> list[float]:
    if not audio_path.exists() or frame_count <= 0:
        return [0.0] * max(1, frame_count)
    stereo = decode_audio_to_stereo_f32(audio_path, SAMPLE_RATE)
    mono = np.mean(stereo, axis=1)
    spf = max(1, int(round(SAMPLE_RATE / float(fps))))
    curve: list[float] = []
    for f_i in range(frame_count):
        s = f_i * spf
        e = min(len(mono), s + spf)
        if e <= s:
            curve.append(0.0)
            continue
        rms = float(np.sqrt(np.mean(mono[s:e] ** 2)))
        val = min(1.0, max(0.0, (rms - 0.015) / 0.22))
        curve.append(round(val, 3))
    return curve


def _build_dry_preview_timeline(cfg: dict[str, Any], out_w: int, out_h: int) -> dict[str, Any]:
    fps = int(cfg.get("fps", 24))
    cast = cfg.get("cast", {})
    timeline_scenes: list[dict[str, Any]] = []
    lipsync_segments: list[dict[str, Any]] = []
    cur = 0
    for sc in cfg["scenes"]:
        raw_lines = sc.get("lines") or []
        scene_sec = max(4.0, len(raw_lines) * 3.0) if raw_lines else 4.0
        fc = int(round(fps * scene_sec))
        f_start = cur + 1
        f_end = cur + fc
        cur = f_end

        lead_pause = float(sc.get("lead_pause", 0.22))
        tail_pause = float(sc.get("tail_pause", 0.32))
        speech_window = max(1.0, scene_sec - lead_pause - tail_pause)
        line_timings: list[dict[str, Any]] = []

        if raw_lines:
            per_line = speech_window / float(len(raw_lines))
            cursor_rel = 0.0
            for ln in raw_lines:
                spk = ln.get("speaker", "narrator")
                spk_cfg = cast.get(spk) or {}
                cid = spk_cfg.get("char_id") or spk_cfg.get("rig_role")
                l_dur = max(0.5, per_line - 0.12)
                lt: dict[str, Any] = {
                    "speaker": spk,
                    "text": ln.get("text", ""),
                    "rel_start": round(cursor_rel, 3),
                    "dur": round(l_dur, 3),
                    "subtitle_color": ln.get("subtitle_color") or spk_cfg.get("subtitle_color") or "#ffffff",
                }
                for extra_k in ("actor_overrides", "stage_slide", "emphasis_pop", "phone_alert"):
                    if extra_k in ln:
                        lt[extra_k] = ln[extra_k]
                line_timings.append(lt)
                if cid:
                    l_f_start = f_start + int(round((lead_pause + cursor_rel) * fps))
                    l_frames = max(1, int(round(l_dur * fps)))
                    curve = [round(0.28 + 0.36 * abs(np.sin(i * 0.45)), 3) for i in range(l_frames)]
                    lipsync_segments.append(
                        {"char_id": cid, "frame_start": l_f_start, "rms_curve": curve}
                    )
                cursor_rel += per_line
        else:
            actors = sc.get("actors", [])
            if actors and isinstance(actors, list):
                first_cid = actors[0].get("char_id")
                if first_cid:
                    lipsync_segments.append(
                        {"char_id": first_cid, "frame_start": f_start + 12, "rms_curve": [0.45] * 24}
                    )

        timeline_scenes.append(
            {
                **sc,
                "line_timings": line_timings,
                "lead_pause": lead_pause,
                "tail_pause": tail_pause,
                "frame_start": f_start,
                "frame_end": f_end,
                "start_sec": (f_start - 1) / float(fps),
                "end_sec": f_end / float(fps),
            }
        )
    return {
        "fps": fps,
        "total_frames": cur,
        "width": out_w,
        "height": out_h,
        "characters": cfg.get("characters", {}),
        "scenes": timeline_scenes,
        "lipsync_segments": lipsync_segments,
        "short_header": cfg.get("short_header", ""),
        "short_episode": cfg.get("short_episode", ""),
    }


def render_2d_movie(
    script_path: Path,
    vieneu_python: str | None = None,
    aspect_override: str | None = None,
    tts_engine_override: str | None = None,
    ref_audio_override: str | None = None,
    preview_only: bool = False,
    dry_preview: bool = False,
    bg_dir_override: str | None = None,
    generate_bg: bool = False,
    bg_python: str | None = None,
    bg_model: str = "Lykon/dreamshaper-8",
    gpu_id: int = 0,
    engine: str = "canvas2d",
    skip_validate: bool = False,
    cache_only: bool = False,
) -> Path:
    script_path = script_path.resolve()
    cfg = json.loads(script_path.read_text(encoding="utf-8"))

    remotion_comp = cfg.get("remotion_comp", "HorrorMovie2D")
    audio_style = cfg.get("audio_style", "horror")
    if not skip_validate and remotion_comp == "HorrorMovie2D":
        qa_errors, qa_warnings = validate_movie_script(cfg, strict=True)
        for w in qa_warnings:
            print(f"[QA WARNING] {w}")
        if qa_errors:
            for e in qa_errors:
                print(f"[QA ERROR]   {e}", file=sys.stderr)
            raise ValueError(f"QA Linter blocked render with {len(qa_errors)} error(s). Fix script or pass --skip-validate.")
    elif not skip_validate and remotion_comp == "UrbanMovie2D":
        qa_errors, qa_warnings = validate_urban_script(cfg)
        for w in qa_warnings:
            print(f"[URBAN QA WARNING] {w}")
        if qa_errors:
            for e in qa_errors:
                print(f"[URBAN QA ERROR]   {e}", file=sys.stderr)
            raise ValueError(f"Urban QA Linter blocked render with {len(qa_errors)} error(s). Fix script or pass --skip-validate.")

    root_dir = Path.cwd()
    repo_root = Path(__file__).resolve().parent.parent
    render_mjs = repo_root / "cutout_2d" / "render_2d_movie.mjs"
    remotion_mjs = repo_root / "remotion_studio" / "render_remotion.mjs"
    node_exe = _discover_node_bin()

    aspect = aspect_override or cfg.get("aspect_ratio", "16:9")
    if aspect not in ASPECT_SIZES:
        raise ValueError(f"Unsupported aspect_ratio '{aspect}', expected {list(ASPECT_SIZES)}")
    out_w, out_h = ASPECT_SIZES[aspect]

    slug = slugify(f"{script_path.stem}_{aspect.replace(':', 'x')}")
    fps = int(cfg.get("fps", 24))
    out_video = Path(cfg["output_file"])
    if aspect_override:
        out_video = out_video.with_stem(f"{out_video.stem}_{aspect.replace(':', 'x')}")
    if not out_video.is_absolute():
        out_video = root_dir / out_video
    out_video.parent.mkdir(parents=True, exist_ok=True)

    build_dir = root_dir / "build" / slug
    tts_dir = build_dir / "tts"
    bg_dir = Path(bg_dir_override).resolve() if bg_dir_override else (build_dir / "bg")
    preview_dir = build_dir / "preview"
    build_dir.mkdir(parents=True, exist_ok=True)

    if generate_bg:
        bg_script = Path(__file__).resolve().parent / "generate_bg_a4000.py"
        py_bg = bg_python
        if not py_bg:
            cand_wangp = repo_root / "venvs" / "wangp" / "bin" / "python"
            py_bg = str(cand_wangp) if cand_wangp.exists() else None
        if py_bg and Path(py_bg).exists():
            print(f"[{slug}] 0/4 Painting unique 2D backgrounds on GPU {gpu_id} ({bg_model})...")
            subprocess.run(
                [
                    py_bg,
                    "-u",
                    str(bg_script),
                    "--script",
                    str(script_path),
                    "--out-dir",
                    str(bg_dir),
                    "--aspect",
                    aspect,
                    "--gpu",
                    str(gpu_id),
                    "--model",
                    bg_model,
                ],
                check=True,
            )
        else:
            print(f"[{slug}] 0/4 Note: diffusers venv missing -> using built-in Canvas2D scenes.")

    movie_timeline_path = build_dir / "movie_timeline.json"

    if dry_preview:
        tl = _build_dry_preview_timeline(cfg, out_w, out_h)
        if generate_bg or bg_dir_override:
            for idx, sc in enumerate(tl["scenes"], start=1):
                sid = int(sc.get("id", idx))
                bgp = bg_dir / f"bg_s{sid:02d}.png"
                if bgp.exists() and bgp.stat().st_size > 10_000:
                    sc["bg_image"] = str(bgp.resolve())
        movie_timeline_path.write_text(json.dumps(tl, ensure_ascii=False, indent=2), encoding="utf-8")
        target_renderer = remotion_mjs if engine == "remotion" else render_mjs
        cmd = [
            node_exe,
            str(target_renderer),
            "--timeline",
            str(movie_timeline_path),
            "--width",
            str(out_w),
            "--height",
            str(out_h),
            "--preview-dir",
            str(preview_dir),
        ]
        if engine == "remotion" and remotion_comp:
            cmd.extend(["--comp", str(remotion_comp)])
        subprocess.run(cmd, check=True)
        return preview_dir

    scenes = cfg["scenes"]
    cast = cfg.get("cast", {})
    tts_engine = tts_engine_override or cfg.get("tts_engine", "vieneu")
    default_voice = cfg.get("voice", "Thiện Minh")
    lang = cfg.get("lang", "vi")
    atempo = float(cfg.get("tts_tempo", 1.0))
    ref_audio = ref_audio_override or cfg.get("ref_audio")
    ref_text = cfg.get("ref_text")

    print(f"[{slug}] 1/4 Synthesizing multi-voice Vietnamese dialogue ({tts_engine})...")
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

    print(f"[{slug}] 2/4 Building {fps}fps 2D Cutout Timeline & Lip-Sync Curves ({aspect})...")
    timeline: list[dict[str, Any]] = []
    lipsync_segments: list[dict[str, Any]] = []
    cur_frame = 0

    for s_i, (sc, sp_res) in enumerate(zip(scenes, speech_results)):
        sid = sc.get("id", s_i + 1)
        speech_dur = float(sp_res["speech_dur"])
        lead_pause = float(sc.get("lead_pause", 0.22))
        tail_pause = float(sc.get("tail_pause", 0.32))
        j_cut_sec = float(sc.get("j_cut_sec", 0.0)) if s_i > 0 else 0.0

        raw_dur = max(1.6, lead_pause + speech_dur + tail_pause - j_cut_sec)
        frame_count = max(fps, int(round(raw_dur * fps)))
        f_start = cur_frame + 1
        f_end = cur_frame + frame_count
        start_sec = cur_frame / float(fps)
        end_sec = f_end / float(fps)
        cur_frame = f_end

        speech_origin_sec = max(0.0, start_sec + lead_pause - j_cut_sec)
        for l_i, lt in enumerate(sp_res["line_timings"]):
            spk = lt["speaker"]
            cast_info = cast.get(spk) or {}
            char_id = cast_info.get("char_id") or cast_info.get("rig_role")
            if not char_id:
                continue
            line_mp3 = tts_dir / f"line_{sid:02d}_{l_i + 1:02d}.mp3"
            l_frames = max(1, int(round(float(lt["dur"]) * fps)))
            l_start_frame = max(1, int(round((speech_origin_sec + float(lt["rel_start"])) * fps)) + 1)
            curve = _compute_lipsync_rms_curve(line_mp3, l_frames, fps)
            lipsync_segments.append(
                {"char_id": char_id, "frame_start": l_start_frame, "rms_curve": curve}
            )

        bgp = bg_dir / f"bg_s{int(sid):02d}.png"
        use_ai_bg = bool(generate_bg or bg_dir_override)
        bg_entry = {"bg_image": str(bgp.resolve())} if (use_ai_bg and bgp.exists() and bgp.stat().st_size > 10_000) else {}
        timeline.append(
            {
                **sc,
                **bg_entry,
                "tts_path": str(sp_res["scene_mp3"]),
                "line_timings": sp_res["line_timings"],
                "speech_dur": speech_dur,
                "lead_pause": lead_pause,
                "tail_pause": tail_pause,
                "j_cut_sec": j_cut_sec,
                "frame_count": frame_count,
                "frame_start": f_start,
                "frame_end": f_end,
                "scene_dur": frame_count / float(fps),
                "start_sec": start_sec,
                "end_sec": end_sec,
            }
        )

    total_frames = cur_frame
    total_sec = total_frames / float(fps)
    print(f"[{slug}]    Movie length: {total_sec:.2f}s ({total_sec / 60.0:.2f} min, {total_frames} frames @ {fps}fps)")

    movie_timeline_path.write_text(
        json.dumps(
            {
                "fps": fps,
                "total_frames": total_frames,
                "width": out_w,
                "height": out_h,
                "characters": cfg.get("characters", {}),
                "scenes": timeline,
                "lipsync_segments": lipsync_segments,
                "short_header": cfg.get("short_header", ""),
                "short_episode": cfg.get("short_episode", ""),
            },
            ensure_ascii=False,
            indent=2,
        ),
        encoding="utf-8",
    )

    if preview_only:
        target_renderer = remotion_mjs if engine == "remotion" else render_mjs
        cmd = [
            node_exe,
            str(target_renderer),
            "--timeline",
            str(movie_timeline_path),
            "--width",
            str(out_w),
            "--height",
            str(out_h),
            "--preview-dir",
            str(preview_dir),
        ]
        if engine == "remotion" and remotion_comp:
            cmd.extend(["--comp", str(remotion_comp)])
        subprocess.run(cmd, check=True)
        return preview_dir

    print(f"[{slug}] 3/4 Auditing TTS parity & mixing {audio_style} BGM + SFX + dialogue...")
    audit_tts_loudness(tts_dir, timeline)
    master_wav = build_dir / "master_audio.wav"
    mix_master_audio(timeline, total_sec, master_wav, audio_style=audio_style)

    # Save compact reusable audio + timeline cache so Phase 2 (9:16 YouTube Shorts)
    # can render split vertical parts with ZERO redundant TTS synthesis.
    shorts_cache_dir = out_video.parent / "_shorts_cache" / script_path.stem
    shorts_cache_dir.mkdir(parents=True, exist_ok=True)
    shutil.copy2(movie_timeline_path, shorts_cache_dir / "movie_timeline.json")
    cache_m4a = shorts_cache_dir / "master_audio.m4a"
    try:
        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-v",
                "error",
                "-i",
                str(master_wav),
                "-c:a",
                "aac",
                "-b:a",
                "192k",
                str(cache_m4a),
            ],
            check=True,
        )
    except Exception:
        shutil.copy2(master_wav, shorts_cache_dir / "master_audio.wav")

    if cache_only:
        print(f"[{slug}] CACHE DONE -> {shorts_cache_dir}")
        return shorts_cache_dir

    ass_path = build_dir / "subtitles.ass"
    build_shorts_ass_subtitles(
        ass_path,
        out_w,
        out_h,
        timeline,
        font_name=cfg.get("subtitle_font", _default_subtitle_font()),
        title_overlay=cfg.get("title_overlay", ""),
        subtitle_overlay=cfg.get("subtitle_overlay", ""),
    )

    if engine == "remotion":
        print(f"[{slug}] 4/4 Rendering Remotion 2D Studio [{remotion_comp}] ({out_w}x{out_h})...")
        subprocess.run(
            [
                node_exe,
                str(remotion_mjs),
                "--comp",
                str(remotion_comp),
                "--timeline",
                str(movie_timeline_path),
                "--width",
                str(out_w),
                "--height",
                str(out_h),
                "--audio",
                str(master_wav),
                "--out",
                str(out_video),
            ],
            check=True,
        )
    else:
        print(f"[{slug}] 4/4 Streaming 2D/2.5D Vector Cutout Movie ({out_w}x{out_h}) to FFmpeg...")
        subprocess.run(
            [
                node_exe,
                str(render_mjs),
                "--timeline",
                str(movie_timeline_path),
                "--width",
                str(out_w),
                "--height",
                str(out_h),
                "--audio",
                str(master_wav),
                "--ass",
                str(ass_path),
                "--out",
                str(out_video),
            ],
            check=True,
        )
    print(f"[{slug}] DONE -> {out_video}")
    return out_video


def main() -> int:
    parser = argparse.ArgumentParser(description="End-to-End 2D Vector Cutout Horror Movie Pipeline (v6).")
    parser.add_argument("script", nargs="?", help="Single 2D movie JSON script path")
    parser.add_argument("--batch", help="Directory of *_2d_movie.json scripts")
    parser.add_argument("--aspect", choices=["16:9", "9:16"], help="Override aspect ratio")
    parser.add_argument("--tts-engine", help="vieneu | edge_tts | auto")
    parser.add_argument("--vieneu-python", help="Path to vieneu virtualenv python")
    parser.add_argument("--ref-audio", help="Optional reference voice wav for cloning")
    parser.add_argument("--gpu", type=int, default=0, help="GPU index for AI background generation")
    parser.add_argument("--bg-dir", help="Optional folder containing bg_sXX.png scene illustrations")
    parser.add_argument("--generate-bg", action="store_true", help="Generate per-scene AI 2D backgrounds on GPU before rendering")
    parser.add_argument("--bg-python", help="Path to diffusers virtualenv python for generate_bg_a4000.py")
    parser.add_argument("--bg-model", default="Lykon/dreamshaper-8", help="HuggingFace diffusers model ID")
    parser.add_argument("--preview-only", action="store_true", help="Render preview PNGs only after TTS")
    parser.add_argument("--dry-preview", action="store_true", help="Render preview PNGs without running TTS")
    parser.add_argument("--engine", choices=["canvas2d", "remotion"], default="canvas2d", help="Render backend: canvas2d | remotion")
    parser.add_argument("--skip-validate", action="store_true", help="Bypass validate_2d_movie.py QA gate")
    parser.add_argument("--cache-only", action="store_true", help="Build TTS + mixed audio + timeline cache only (skip video render)")
    args = parser.parse_args()

    targets: list[Path] = []
    if args.batch:
        targets = sorted(Path(args.batch).glob("*_2d_movie.json"))
    elif args.script:
        targets = [Path(args.script)]
    else:
        parser.error("Provide a JSON script path or --batch <dir>")

    for sp in targets:
        render_2d_movie(
            sp,
            vieneu_python=args.vieneu_python,
            aspect_override=args.aspect,
            tts_engine_override=args.tts_engine,
            ref_audio_override=args.ref_audio,
            preview_only=args.preview_only,
            dry_preview=args.dry_preview,
            bg_dir_override=args.bg_dir,
            generate_bg=args.generate_bg,
            bg_python=args.bg_python,
            bg_model=args.bg_model,
            gpu_id=args.gpu,
            engine=args.engine,
            skip_validate=args.skip_validate,
            cache_only=args.cache_only,
        )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
