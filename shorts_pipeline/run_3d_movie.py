"""End-to-End 3D Horror Movie Orchestrator (v5 Studio Engine).

Supports both 16:9 (1920x1080 YouTube Long-form 6-7 min) and 9:16 (1080x1920 Shorts/Reels),
fast GPU BLENDER_EEVEE_NEXT via NVIDIA EGL / Xvfb with automatic CYCLES OPTIX/CUDA fallback,
4-voice Vietnamese VieNeu-TTS dialogue, audio lip-sync, horror BGM/SFX, and CapCut captions.
"""

from __future__ import annotations

import argparse
import asyncio
import json
import os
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

ASPECT_RENDER_SIZES: dict[str, tuple[tuple[int, int], tuple[int, int]]] = {
    # aspect -> ((blender_render_w, blender_render_h), (final_out_w, final_out_h))
    "16:9": ((1280, 720), (1920, 1080)),
    "9:16": ((720, 1280), (1080, 1920)),
}


def _discover_blender_bin() -> str:
    here = Path(__file__).resolve()
    local_bin = here.parent.parent / "tools" / "blender" / "blender"
    if local_bin.exists():
        return str(local_bin)
    found = shutil.which("blender")
    if found:
        return found
    raise FileNotFoundError("Blender executable not found. Run ./setup_blender_vps.sh first.")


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


def _probe_eevee_cmd(blender_exe: str) -> tuple[str, list[str], dict[str, str]]:
    """Test if BLENDER_EEVEE_NEXT runs headlessly via NVIDIA EGL or xvfb-run; fallback to CYCLES."""
    probe_expr = (
        "import bpy; "
        "avail={e.identifier for e in bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items}; "
        "bpy.context.scene.render.engine='BLENDER_EEVEE_NEXT' if 'BLENDER_EEVEE_NEXT' in avail else 'BLENDER_EEVEE'; "
        "bpy.context.scene.render.resolution_x=64; bpy.context.scene.render.resolution_y=64; "
        "bpy.context.scene.render.filepath='/tmp/_eevee_probe.jpg'; "
        "bpy.ops.render.render(write_still=True); print('EEVEE_PROBE_OK')"
    )

    # Try 1: Direct NVIDIA headless EGL (fastest, no X11 needed)
    egl_env = os.environ.copy()
    egl_env.pop("DISPLAY", None)
    egl_env.pop("WAYLAND_DISPLAY", None)
    egl_env.setdefault("NVIDIA_DRIVER_CAPABILITIES", "compute,graphics,utility")
    egl_env.setdefault("__EGL_VENDOR_LIBRARY_DIRS", "/usr/share/glvnd/egl_vendor.d")
    egl_env["EGL_PLATFORM"] = "surfaceless"
    egl_env["EGL_DRIVER"] = "nvidia"

    res = subprocess.run(
        [blender_exe, "--background", "--python-expr", probe_expr],
        env=egl_env,
        capture_output=True,
        text=True,
    )
    if res.returncode == 0 and "EEVEE_PROBE_OK" in res.stdout:
        print("[probe] Headless EEVEE-Next via NVIDIA EGL is READY (ultra-fast mode).")
        return "EEVEE", [], egl_env

    # Try 2: xvfb-run wrapper
    if shutil.which("xvfb-run"):
        res2 = subprocess.run(
            ["xvfb-run", "-a", blender_exe, "--background", "--python-expr", probe_expr],
            env=os.environ.copy(),
            capture_output=True,
            text=True,
        )
        if res2.returncode == 0 and "EEVEE_PROBE_OK" in res2.stdout:
            print("[probe] Headless EEVEE-Next via xvfb-run is READY.")
            return "EEVEE", ["xvfb-run", "-a"], os.environ.copy()

    print("[probe] EEVEE headless EGL/Xvfb unavailable on this host -> auto-falling back to CYCLES GPU.")
    return "CYCLES", [], os.environ.copy()


def render_3d_movie(
    script_path: Path,
    blender_bin: str | None = None,
    vieneu_python: str | None = None,
    engine: str = "EEVEE",
    aspect_override: str | None = None,
    render_w_override: int | None = None,
    render_h_override: int | None = None,
    samples: int = 16,
    tts_engine_override: str | None = None,
    ref_audio_override: str | None = None,
) -> Path:
    script_path = script_path.resolve()
    cfg = json.loads(script_path.read_text(encoding="utf-8"))
    root_dir = Path.cwd()
    blender_exe = blender_bin or _discover_blender_bin()
    render_script = Path(__file__).resolve().parent.parent / "blender_3d" / "render_movie.py"

    aspect = aspect_override or cfg.get("aspect_ratio", "16:9")
    if aspect not in ASPECT_RENDER_SIZES:
        raise ValueError(f"Unsupported aspect_ratio '{aspect}', expected {list(ASPECT_RENDER_SIZES)}")
    if engine == "EEVEE":
        chosen_engine, cmd_prefix, run_env = _probe_eevee_cmd(blender_exe)
    else:
        chosen_engine, cmd_prefix, run_env = "CYCLES", [], os.environ.copy()

    (cycles_rw, cycles_rh), (out_w, out_h) = ASPECT_RENDER_SIZES[aspect]
    def_rw, def_rh = (out_w, out_h) if chosen_engine == "EEVEE" else (cycles_rw, cycles_rh)
    render_w = render_w_override or def_rw
    render_h = render_h_override or def_rh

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
    frames_dir = build_dir / "frames"
    build_dir.mkdir(parents=True, exist_ok=True)
    frames_dir.mkdir(parents=True, exist_ok=True)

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

    print(f"[{slug}] 1/5 Synthesizing multi-voice Vietnamese dialogue ({tts_engine})...")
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

    print(f"[{slug}] 2/5 Building {fps}fps 3D Movie Timeline & Audio Lip-Sync Curves ({aspect})...")
    timeline: list[dict[str, Any]] = []
    lipsync_segments: list[dict[str, Any]] = []
    cur_frame = 0

    for s_i, (sc, sp_res) in enumerate(zip(scenes, speech_results)):
        sid = sc.get("id", s_i + 1)
        speech_dur = float(sp_res["speech_dur"])
        lead_pause = float(sc.get("lead_pause", 0.22))
        tail_pause = float(sc.get("tail_pause", 0.32))
        j_cut_sec = float(sc.get("j_cut_sec", 0.0)) if s_i > 0 else 0.0

        raw_dur = max(1.5, lead_pause + speech_dur + tail_pause - j_cut_sec)
        frame_count = max(fps, int(round(raw_dur * fps)))
        f_start = cur_frame + 1
        f_end = cur_frame + frame_count
        start_sec = cur_frame / float(fps)
        end_sec = f_end / float(fps)
        cur_frame = f_end

        speech_origin_sec = max(0.0, start_sec + lead_pause - j_cut_sec)
        for l_i, lt in enumerate(sp_res["line_timings"]):
            spk = lt["speaker"]
            rig_role = (cast.get(spk) or {}).get("rig_role")
            if not rig_role:
                continue
            line_mp3 = tts_dir / f"line_{sid:02d}_{l_i + 1:02d}.mp3"
            l_frames = max(1, int(round(float(lt["dur"]) * fps)))
            l_start_frame = max(1, int(round((speech_origin_sec + float(lt["rel_start"])) * fps)) + 1)
            curve = _compute_lipsync_rms_curve(line_mp3, l_frames, fps)
            lipsync_segments.append(
                {"rig_role": rig_role, "frame_start": l_start_frame, "rms_curve": curve}
            )

        timeline.append(
            {
                **sc,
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

    movie_timeline_path = build_dir / "movie_timeline.json"
    movie_timeline_path.write_text(
        json.dumps(
            {
                "fps": fps,
                "total_frames": total_frames,
                "scenes": timeline,
                "lipsync_segments": lipsync_segments,
            },
            ensure_ascii=False,
            indent=2,
        ),
        encoding="utf-8",
    )

    print(f"[{slug}] 3/5 Mixing horror BGM + SFX + multi-voice dialogue...")
    master_wav = build_dir / "master_audio.wav"
    mix_master_audio(timeline, total_sec, master_wav)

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

    print(f"[{slug}] 4/5 Rendering 3D animated film in Blender ({chosen_engine}, {render_w}x{render_h}, {samples} samples)...")
    blender_cmd = [
        *cmd_prefix,
        blender_exe,
        "--background",
        "--python",
        str(render_script),
        "--",
        "--timeline",
        str(movie_timeline_path),
        "--out",
        str(frames_dir),
        "--engine",
        chosen_engine,
        "--width",
        str(render_w),
        "--height",
        str(render_h),
        "--samples",
        str(samples),
    ]
    subprocess.run(blender_cmd, env=run_env, check=True)

    print(f"[{slug}] 5/5 Encoding final {out_w}x{out_h} MP4 with speaker captions...")
    ffmpeg_cmd = [
        "ffmpeg",
        "-y",
        "-v",
        "error",
        "-framerate",
        str(fps),
        "-i",
        "frames/%05d.jpg",
        "-i",
        master_wav.name,
        "-vf",
        f"scale={out_w}:{out_h}:flags=lanczos,unsharp=3:3:0.45:3:3:0.0,ass={ass_path.name}",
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
    subprocess.run(ffmpeg_cmd, cwd=str(build_dir), check=True)
    print(f"[{slug}] DONE -> {out_video}")
    return out_video


def main() -> int:
    parser = argparse.ArgumentParser(description="End-to-End 3D Horror Movie Pipeline (v5).")
    parser.add_argument("script", nargs="?", help="Single 3D movie JSON script path")
    parser.add_argument("--batch", help="Directory of 3D movie JSON scripts")
    parser.add_argument("--pattern", default="*_3d_movie.json", help="Glob pattern in --batch mode")
    parser.add_argument("--blender-bin", help="Path to blender executable")
    parser.add_argument("--vieneu-python", help="Path to VieNeu-TTS virtualenv python")
    parser.add_argument("--engine", choices=["CYCLES", "EEVEE"], default="EEVEE")
    parser.add_argument("--aspect", choices=["16:9", "9:16"], help="Override script aspect_ratio")
    parser.add_argument("--width", type=int, help="Override Blender render width")
    parser.add_argument("--height", type=int, help="Override Blender render height")
    parser.add_argument("--samples", type=int, default=16)
    parser.add_argument("--tts-engine", help="Override TTS engine")
    parser.add_argument("--ref-audio", help="Override narrator reference WAV")
    parser.add_argument("--gpu", help="Pin CUDA GPU index (e.g. 1)")
    args = parser.parse_args()

    if args.gpu is not None:
        os.environ["CUDA_DEVICE_ORDER"] = "PCI_BUS_ID"
        os.environ["CUDA_VISIBLE_DEVICES"] = str(args.gpu)

    targets: list[Path]
    if args.batch:
        targets = sorted(Path(args.batch).glob(args.pattern))
        if not targets:
            print(f"No scripts matching {args.pattern} in {args.batch}", file=sys.stderr)
            return 1
    elif args.script:
        targets = [Path(args.script)]
    else:
        parser.print_help()
        return 1

    for sp in targets:
        render_3d_movie(
            sp,
            blender_bin=args.blender_bin,
            vieneu_python=args.vieneu_python,
            engine=args.engine,
            aspect_override=args.aspect,
            render_w_override=args.width,
            render_h_override=args.height,
            samples=args.samples,
            tts_engine_override=args.tts_engine,
            ref_audio_override=args.ref_audio,
        )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
