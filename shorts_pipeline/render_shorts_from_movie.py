#!/usr/bin/env python3
"""Split a 2D horror movie timeline into standalone native 9:16 YouTube Shorts (<=58s each).

Renders each Short part ONE AT A TIME via Remotion 2D Studio (1080x1920) using the
undistorted virtual-stage vertical camera so characters, doors, windows, and backdrops
never crop or stretch. Reuses output/_shorts_cache/<script_stem>/ from Phase 1 to skip
redundant TTS synthesis; if the cache is missing, automatically builds it once.
"""

from __future__ import annotations

import argparse
import copy
import json
import math
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path
from typing import Any


def _discover_node_bin(repo_root: Path) -> str:
    local_node = repo_root / "tools" / "node" / "bin" / "node"
    if local_node.exists():
        return str(local_node)
    found = shutil.which("node")
    if found:
        return found
    raise FileNotFoundError("Node.js binary not found in PATH or tools/node/bin/node")


def _short_folder_slug(script_stem: str) -> str:
    return re.sub(r"_\d+min_2d_movie$|_2d_movie$", "", script_stem)


def _extract_episode_label(script_stem: str, cfg: dict[str, Any]) -> tuple[str, str]:
    m_s2 = re.match(r"s2_(\d+)", script_stem)
    m = re.match(r"movie_(\d+)", script_stem)
    if m_s2:
        ep_prefix = f"MÙA 2 · TẬP {m_s2.group(1)}"
    elif m:
        ep_prefix = f"TẬP {m.group(1)}"
    else:
        ep_prefix = "TRUYỆN MA"
    ep_title = ""
    for sc in cfg.get("scenes") or []:
        if sc.get("environment") == "intro_title_card" and sc.get("title_main"):
            ep_title = str(sc["title_main"]).strip()
            break
    if not ep_title:
        raw_title = str(cfg.get("title") or script_stem)
        ep_title = raw_title.split("—")[0].split("-")[0].strip().upper()
    return ep_prefix, ep_title


def _split_long_scene(sc: dict[str, Any], fps: int, max_sec: float) -> list[dict[str, Any]]:
    """If a single scene exceeds max_sec, split cleanly on line_timings boundaries (never mid-sentence)."""
    s0 = float(sc.get("start_sec", (int(sc["frame_start"]) - 1) / fps))
    s1 = float(sc.get("end_sec", int(sc["frame_end"]) / fps))
    dur = s1 - s0
    if dur <= max_sec:
        return [sc]

    timings = sc.get("line_timings") or []
    if len(timings) < 2:
        return [sc]

    lead = float(sc.get("lead_pause", 0.22))
    jcut = float(sc.get("j_cut_sec", 0.0))
    speech_origin = max(0.0, s0 + lead - jcut)

    groups: list[list[dict[str, Any]]] = []
    cur: list[dict[str, Any]] = []
    cur_start = s0

    for lt in timings:
        lt_abs_end = speech_origin + float(lt["rel_start"]) + float(lt["dur"]) + 0.28
        if cur and (lt_abs_end - cur_start) > max_sec:
            groups.append(cur)
            cur = [lt]
            cur_start = speech_origin + float(lt["rel_start"])
        else:
            cur.append(lt)
    if cur:
        groups.append(cur)

    if len(groups) <= 1:
        return [sc]

    pieces: list[dict[str, Any]] = []
    for gi, grp in enumerate(groups):
        p_start = s0 if gi == 0 else max(s0, speech_origin + float(grp[0]["rel_start"]) - 0.12)
        if gi < len(groups) - 1:
            next_first = speech_origin + float(groups[gi + 1][0]["rel_start"])
            p_end = max(p_start + 1.0, next_first - 0.12)
        else:
            p_end = s1

        sub = copy.deepcopy(sc)
        sub["start_sec"] = p_start
        sub["end_sec"] = p_end
        sub["scene_dur"] = max(1.0, p_end - p_start)
        sub["frame_start"] = int(round(p_start * fps)) + 1
        sub["frame_end"] = max(sub["frame_start"], int(round(p_end * fps)))
        sub["frame_count"] = sub["frame_end"] - sub["frame_start"] + 1
        if gi > 0:
            sub["lead_pause"] = 0.12
            sub["j_cut_sec"] = 0.0
            sub["transition"] = "cut"
            sub.pop("rule_card", None)
            new_origin = p_start + 0.12
            new_timings = []
            for lt in grp:
                nl = dict(lt)
                abs_s = speech_origin + float(lt["rel_start"])
                nl["rel_start"] = max(0.0, abs_s - new_origin)
                new_timings.append(nl)
            sub["line_timings"] = new_timings
        else:
            sub["line_timings"] = [dict(lt) for lt in grp]
        pieces.append(sub)
    return pieces


def split_scenes_into_parts(
    scenes: list[dict[str, Any]],
    fps: int,
    max_sec: float = 175.0,
    min_sec: float = 90.0,
) -> list[list[dict[str, Any]]]:
    """Partition scenes into the minimum number of evenly balanced YouTube Shorts <= max_sec.

    Uses exact dynamic programming minimizing squared deviation from the ideal part length
    (total_dur / K) under the hard cap <= max_sec, so every Short lands smoothly near 2m30s-2m55s
    with zero stubby 30-40s fragments and zero mid-sentence cuts.
    """
    expanded: list[dict[str, Any]] = []
    for sc in scenes:
        expanded.extend(_split_long_scene(sc, fps, max_sec))

    n = len(expanded)
    if n == 0:
        return []

    durs = [
        max(
            0.5,
            float(s.get("end_sec", int(s["frame_end"]) / fps))
            - float(s.get("start_sec", (int(s["frame_start"]) - 1) / fps)),
        )
        for s in expanded
    ]
    prefix = [0.0] * (n + 1)
    for i, d in enumerate(durs):
        prefix[i + 1] = prefix[i] + d
    total = prefix[n]

    min_k = max(1, int(math.ceil(total / max_sec)))
    for k_parts in range(min_k, n + 1):
        target = total / float(k_parts)
        inf = float("inf")
        dp = [[inf] * (n + 1) for _ in range(k_parts + 1)]
        parent = [[-1] * (n + 1) for _ in range(k_parts + 1)]
        dp[0][0] = 0.0

        for k in range(1, k_parts + 1):
            for i in range(k, n - (k_parts - k) + 1):
                best_cost = inf
                best_j = -1
                for j in range(i - 1, k - 2, -1):
                    seg = prefix[i] - prefix[j]
                    if seg > max_sec + 1e-6:
                        break
                    prev = dp[k - 1][j]
                    if prev == inf:
                        continue
                    cost = prev + (seg - target) ** 2
                    if cost < best_cost:
                        best_cost = cost
                        best_j = j
                dp[k][i] = best_cost
                parent[k][i] = best_j

        if dp[k_parts][n] < inf:
            bounds: list[tuple[int, int]] = []
            cur_i = n
            for k in range(k_parts, 0, -1):
                j = parent[k][cur_i]
                bounds.append((j, cur_i))
                cur_i = j
            bounds.reverse()
            return [expanded[a:b] for a, b in bounds]

    # Fallback if a single un-splittable scene somehow exceeds max_sec
    return [[s] for s in expanded]


def build_rebased_part_timeline(
    full_tl: dict[str, Any],
    part_scenes: list[dict[str, Any]],
    part_idx: int,
    total_parts: int,
    ep_prefix: str,
    ep_title: str,
    out_w: int = 1080,
    out_h: int = 1920,
) -> tuple[dict[str, Any], float, float]:
    """Rebase scene frame/time coordinates and lipsync segments cleanly to frame 1 (0.0s)."""
    fps = int(full_tl.get("fps", 24))
    part_start_sec = float(part_scenes[0].get("start_sec", (int(part_scenes[0]["frame_start"]) - 1) / fps))
    part_end_sec = float(part_scenes[-1].get("end_sec", int(part_scenes[-1]["frame_end"]) / fps))
    orig_frame_offset = int(part_scenes[0]["frame_start"]) - 1

    rebased_scenes: list[dict[str, Any]] = []
    cur_f = 0
    for idx, sc in enumerate(part_scenes):
        ns = copy.deepcopy(sc)
        orig_s0 = float(sc.get("start_sec", (int(sc["frame_start"]) - 1) / fps))
        orig_s1 = float(sc.get("end_sec", int(sc["frame_end"]) / fps))
        f_count = max(1, int(sc["frame_end"]) - int(sc["frame_start"]) + 1)

        new_f_start = cur_f + 1
        new_f_end = cur_f + f_count
        new_s0 = cur_f / float(fps)
        new_s1 = new_f_end / float(fps)
        cur_f = new_f_end

        # Preserve exact speech timing alignment relative to local scene start
        if idx == 0 and part_idx > 1:
            ns["j_cut_sec"] = 0.0
            ns["transition"] = "crossfade"
        ns["frame_start"] = new_f_start
        ns["frame_end"] = new_f_end
        ns["frame_count"] = f_count
        ns["start_sec"] = new_s0
        ns["end_sec"] = new_s1
        ns["scene_dur"] = f_count / float(fps)

        # Keep line_timings aligned with new speechOrigin = new_s0 + lead - jcut
        old_lead = float(sc.get("lead_pause", 0.22))
        old_jcut = float(sc.get("j_cut_sec", 0.0))
        new_jcut = float(ns.get("j_cut_sec", 0.0))
        if old_jcut != new_jcut and ns.get("line_timings"):
            delta = new_jcut - old_jcut
            adjusted = []
            for lt in ns["line_timings"]:
                nl = dict(lt)
                nl["rel_start"] = max(0.0, float(lt["rel_start"]) + delta)
                adjusted.append(nl)
            ns["line_timings"] = adjusted

        rebased_scenes.append(ns)

    total_frames = cur_f
    orig_f_lo = orig_frame_offset + 1
    orig_f_hi = orig_frame_offset + total_frames

    rebased_lipsync: list[dict[str, Any]] = []
    for seg in full_tl.get("lipsync_segments") or []:
        sf0 = int(seg.get("frame_start", 1))
        curve = seg.get("rms_curve") or []
        sf1 = sf0 + len(curve) - 1
        if sf1 < orig_f_lo or sf0 > orig_f_hi:
            continue
        trim_left = max(0, orig_f_lo - sf0)
        trim_right = max(0, sf1 - orig_f_hi)
        sub_curve = curve[trim_left : len(curve) - trim_right if trim_right > 0 else len(curve)]
        if not sub_curve:
            continue
        rebased_lipsync.append(
            {
                **seg,
                "frame_start": max(1, (sf0 + trim_left) - orig_frame_offset),
                "rms_curve": sub_curve,
            }
        )

    part_tl = {
        "fps": fps,
        "total_frames": total_frames,
        "width": out_w,
        "height": out_h,
        "characters": full_tl.get("characters", {}),
        "scenes": rebased_scenes,
        "lipsync_segments": rebased_lipsync,
        "short_header": f"{ep_prefix} · PHẦN {part_idx:02d}/{total_parts:02d}",
        "short_episode": ep_title,
    }
    return part_tl, part_start_sec, part_end_sec


def _audio_is_valid(path: Path) -> bool:
    if not path.exists() or path.stat().st_size < 16_000:
        return False
    res = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", str(path)],
        capture_output=True,
        text=True,
    )
    if res.returncode != 0:
        return False
    try:
        return float((res.stdout or "0").strip()) > 5.0
    except ValueError:
        return False


def _ensure_cache(
    script_path: Path,
    pipeline_dir: Path,
    vieneu_python: str | None,
    tts_engine: str,
    gpu_id: int,
    unified_dir: Path | None = None,
) -> tuple[Path, Path]:
    cache_dir = pipeline_dir / "output" / "_shorts_cache" / script_path.stem
    tl_path = cache_dir / "movie_timeline.json"
    audio_m4a = cache_dir / "master_audio.m4a"
    audio_wav = cache_dir / "master_audio.wav"

    if tl_path.exists():
        if _audio_is_valid(audio_m4a):
            return tl_path, audio_m4a
        if _audio_is_valid(audio_wav):
            return tl_path, audio_wav

        # Fast recovery: if cached audio was truncated (e.g. interrupted write), recover audio directly from completed 16:9 MP4 in ~1s!
        cfg = json.loads(script_path.read_text(encoding="utf-8"))
        recovery_candidates: list[Path] = []
        if unified_dir:
            recovery_candidates.append(unified_dir / "full_16x9.mp4")
        out_raw = cfg.get("output_file")
        if out_raw:
            p_raw = Path(out_raw)
            if not p_raw.is_absolute():
                p_raw = pipeline_dir / p_raw
            recovery_candidates.append(p_raw)
            recovery_candidates.append(p_raw.with_stem(f"{p_raw.stem}_16x9"))
        for p16 in recovery_candidates:
            if _audio_is_valid(p16):
                print(f"[shorts] Recovering intact audio for {script_path.stem} directly from {p16.name}...")
                tmp_m4a = cache_dir / "master_audio.tmp.m4a"
                res = subprocess.run(
                    ["ffmpeg", "-y", "-v", "error", "-i", str(p16), "-vn", "-c:a", "copy", str(tmp_m4a)],
                    capture_output=True,
                )
                if res.returncode == 0 and _audio_is_valid(tmp_m4a):
                    tmp_m4a.replace(audio_m4a)
                    return tl_path, audio_m4a
                tmp_m4a.unlink(missing_ok=True)

    print(f"[shorts] Cache missing or invalid for {script_path.stem} -> building TTS & master audio cache once...")
    cmd = [
        sys.executable,
        "-u",
        str(pipeline_dir / "run_2d_movie.py"),
        str(script_path),
        "--aspect",
        "16:9",
        "--tts-engine",
        tts_engine,
        "--gpu",
        str(gpu_id),
        "--cache-only",
    ]
    if vieneu_python:
        cmd.extend(["--vieneu-python", vieneu_python])
    subprocess.run(cmd, cwd=str(pipeline_dir), check=True)

    if not tl_path.exists():
        raise FileNotFoundError(f"Expected cached timeline at {tl_path}")
    audio_path = audio_m4a if audio_m4a.exists() else audio_wav
    if not audio_path.exists():
        raise FileNotFoundError(f"Expected cached audio at {audio_m4a} or {audio_wav}")
    return tl_path, audio_path


def render_movie_shorts(
    script_path: Path,
    *,
    max_sec: float = 175.0,
    min_sec: float = 90.0,
    out_root: Path | None = None,
    unified_dir: Path | None = None,
    vieneu_python: str | None = None,
    tts_engine: str = "vieneu",
    gpu_id: int = 0,
    limit_parts: int = 0,
) -> Path:
    script_path = script_path.resolve()
    pipeline_dir = Path(__file__).resolve().parent
    repo_root = pipeline_dir.parent
    remotion_mjs = repo_root / "remotion_studio" / "render_remotion.mjs"
    node_exe = _discover_node_bin(repo_root)

    cfg = json.loads(script_path.read_text(encoding="utf-8"))
    tl_path, audio_src = _ensure_cache(script_path, pipeline_dir, vieneu_python, tts_engine, gpu_id, unified_dir=unified_dir)
    full_tl = json.loads(tl_path.read_text(encoding="utf-8"))
    fps = int(full_tl.get("fps", 24))

    folder_slug = _short_folder_slug(script_path.stem)
    ep_prefix, ep_title = _extract_episode_label(script_path.stem, cfg)
    if unified_dir is not None:
        out_dir = unified_dir if unified_dir.is_absolute() else (pipeline_dir / unified_dir)
        part_prefix = "short"
    else:
        out_dir = (out_root or (pipeline_dir / "output" / "shorts_9x16")) / folder_slug
        part_prefix = folder_slug
    out_dir.mkdir(parents=True, exist_ok=True)
    tmp_dir = pipeline_dir / "build" / f"_short_tmp_{folder_slug}"
    tmp_dir.mkdir(parents=True, exist_ok=True)

    parts = split_scenes_into_parts(full_tl["scenes"], fps=fps, max_sec=max_sec, min_sec=min_sec)
    total_parts = len(parts)
    print(f"[shorts:{folder_slug}] Split into {total_parts} YouTube Shorts parts (max {max_sec:.0f}s, native 1080x1920 9:16)")

    # Clear stale parts if previous run used a different max_sec / part count (e.g. 58s -> 175s)
    manifest_path = out_dir / "shorts_manifest.json"
    part_glob = f"{part_prefix}_part_*_9x16.mp4"
    stale_run = False
    if manifest_path.exists():
        try:
            prev_m = json.loads(manifest_path.read_text(encoding="utf-8"))
            if abs(float(prev_m.get("max_sec", 0)) - float(max_sec)) > 1.0 or int(prev_m.get("total_parts", 0)) != total_parts:
                stale_run = True
        except Exception:
            stale_run = True
    elif any(out_dir.glob(part_glob)):
        # Incomplete prior run without manifest: clear if extra parts beyond total_parts exist
        existing_parts = list(out_dir.glob(part_glob))
        if len(existing_parts) > total_parts:
            stale_run = True
    if stale_run:
        print(f"[shorts:{folder_slug}] Clearing old Shorts from previous split setting before rendering {total_parts} balanced parts...")
        for old_mp4 in out_dir.glob(part_glob):
            old_mp4.unlink(missing_ok=True)
        manifest_path.unlink(missing_ok=True)

    manifest_items: list[dict[str, Any]] = []
    render_limit = limit_parts if limit_parts > 0 else total_parts

    for p_idx, part_scenes in enumerate(parts, start=1):
        part_tl, p_start, p_end = build_rebased_part_timeline(
            full_tl, part_scenes, p_idx, total_parts, ep_prefix, ep_title, 1080, 1920
        )
        p_dur = max(0.5, part_tl["total_frames"] / float(fps))
        part_file = out_dir / f"{part_prefix}_part_{p_idx:02d}_9x16.mp4"
        scene_ids = sorted({int(s.get("id", 0)) for s in part_scenes})
        yt_title = f"{ep_title} — Phần {p_idx}/{total_parts} | Truyện Ma Đêm Khuya #shorts"

        manifest_items.append(
            {
                "part": p_idx,
                "total_parts": total_parts,
                "file": part_file.name,
                "duration_sec": round(p_dur, 2),
                "scene_ids": scene_ids,
                "youtube_title": yt_title,
            }
        )

        if p_idx > render_limit:
            continue

        if part_file.exists() and part_file.stat().st_size > 500_000:
            print(f"[shorts:{folder_slug}] Skip part {p_idx:02d}/{total_parts:02d} (exists: {part_file.name})")
            continue

        part_tl_path = tmp_dir / f"part_{p_idx:02d}_timeline.json"
        part_wav_path = tmp_dir / f"part_{p_idx:02d}_audio.wav"
        part_tl_path.write_text(json.dumps(part_tl, ensure_ascii=False), encoding="utf-8")

        fade_out_st = max(0.0, p_dur - 0.14)
        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-v",
                "error",
                "-ss",
                f"{p_start:.3f}",
                "-t",
                f"{p_dur:.3f}",
                "-i",
                str(audio_src),
                "-af",
                f"afade=t=in:st=0:d=0.04,afade=t=out:st={fade_out_st:.3f}:d=0.12",
                "-ar",
                "44100",
                "-ac",
                "2",
                str(part_wav_path),
            ],
            check=True,
        )

        print(f"[shorts:{folder_slug}] Rendering part {p_idx:02d}/{total_parts:02d} ({p_dur:.1f}s, scenes {scene_ids[0]}..{scene_ids[-1]}) -> {part_file.name}")
        subprocess.run(
            [
                node_exe,
                str(remotion_mjs),
                "--timeline",
                str(part_tl_path),
                "--width",
                "1080",
                "--height",
                "1920",
                "--audio",
                str(part_wav_path),
                "--out",
                str(part_file),
            ],
            check=True,
        )

        part_tl_path.unlink(missing_ok=True)
        part_wav_path.unlink(missing_ok=True)

    manifest_path = out_dir / "shorts_manifest.json"
    manifest_path.write_text(
        json.dumps(
            {
                "script": script_path.name,
                "episode": ep_title,
                "total_parts": total_parts,
                "max_sec": max_sec,
                "aspect": "9:16",
                "parts": manifest_items,
            },
            ensure_ascii=False,
            indent=2,
        ),
        encoding="utf-8",
    )
    shutil.rmtree(tmp_dir, ignore_errors=True)
    print(f"[shorts:{folder_slug}] DONE -> {out_dir} ({total_parts} parts, manifest saved)")
    return out_dir


def main() -> int:
    parser = argparse.ArgumentParser(description="Split & render native 9:16 YouTube Shorts from a 2D horror movie.")
    parser.add_argument("script", help="Path to movie JSON script")
    parser.add_argument("--max-sec", type=float, default=175.0, help="Max duration per YouTube Short in seconds (default: 175, <3 min YT Shorts limit)")
    parser.add_argument("--min-sec", type=float, default=90.0, help="Min duration target per Short part (default: 90)")
    parser.add_argument("--out-root", help="Root folder for 9:16 Shorts output (default: output/shorts_9x16)")
    parser.add_argument("--unified-dir", help="Write short_part_01..N_9x16.mp4 directly into this movie folder alongside full_16x9.mp4")
    parser.add_argument("--vieneu-python", help="Path to vieneu virtualenv python (used only if cache missing)")
    parser.add_argument("--tts-engine", default="vieneu", help="TTS engine fallback if cache missing")
    parser.add_argument("--gpu", type=int, default=0, help="GPU index fallback if cache missing")
    parser.add_argument("--limit-parts", type=int, default=0, help="Optional cap on number of parts to render (0 = all)")
    args = parser.parse_args()

    render_movie_shorts(
        Path(args.script),
        max_sec=args.max_sec,
        min_sec=args.min_sec,
        out_root=Path(args.out_root) if args.out_root else None,
        unified_dir=Path(args.unified_dir) if args.unified_dir else None,
        vieneu_python=args.vieneu_python,
        tts_engine=args.tts_engine,
        gpu_id=args.gpu,
        limit_parts=args.limit_parts,
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
