"""Scene-aware movie splitter for rendered 2D/3D horror MP4 files.

Splits a rendered movie into N balanced parts on scene boundaries using
``movie_timeline.json`` (with automatic audio-silence fallback when no matching
timeline is found). Designed for both local use and Linux VPS execution.
"""

from __future__ import annotations

import argparse
import json
import math
import re
import shutil
import subprocess
import sys
from pathlib import Path
from typing import Any


def _ensure_utf8_stdio() -> None:
    for stream_name in ("stdout", "stderr"):
        stream = getattr(sys, stream_name, None)
        if stream and hasattr(stream, "reconfigure"):
            try:
                stream.reconfigure(encoding="utf-8", errors="replace")
            except Exception:
                pass


def slugify(name: str) -> str:
    """Match generate_shorts.py slugification for build directory discovery."""
    s = re.sub(r"[^a-zA-Z0-9_-]+", "_", name.strip().lower()).strip("_")
    return s or "shorts"


def format_ts(sec: float) -> str:
    """Format seconds as MM:SS.d or H:MM:SS.d."""
    sec = max(0.0, float(sec))
    total_tenths = int(round(sec * 10.0))
    tenths = total_tenths % 10
    total_secs = total_tenths // 10
    hours = total_secs // 3600
    mins = (total_secs % 3600) // 60
    secs = total_secs % 60
    if hours > 0:
        return f"{hours}:{mins:02d}:{secs:02d}.{tenths}"
    return f"{mins:02d}:{secs:02d}.{tenths}"


def parse_time_str(val: str) -> float:
    """Parse seconds ('180', '180.5') or clock strings ('03:00', '1:02:30.5')."""
    raw = val.strip()
    if not raw:
        raise ValueError("Empty timestamp value.")
    if ":" not in raw:
        sec = float(raw)
        if sec < 0:
            raise ValueError(f"Negative timestamp: {val}")
        return sec
    parts = raw.split(":")
    if len(parts) not in (2, 3):
        raise ValueError(f"Invalid timestamp format: {val}")
    nums = [float(p) for p in parts]
    if any(n < 0 for n in nums):
        raise ValueError(f"Negative timestamp component: {val}")
    if len(nums) == 2:
        return nums[0] * 60.0 + nums[1]
    return nums[0] * 3600.0 + nums[1] * 60.0 + nums[2]


def _require_tool(name: str) -> str:
    exe = shutil.which(name)
    if not exe:
        raise FileNotFoundError(f"Required executable '{name}' not found on PATH.")
    return exe


def probe_video(video_path: Path) -> dict[str, Any]:
    """Probe duration, resolution, and audio presence via ffprobe."""
    ffprobe = _require_tool("ffprobe")
    res = subprocess.run(
        [
            ffprobe,
            "-v",
            "error",
            "-show_format",
            "-show_streams",
            "-of",
            "json",
            str(video_path),
        ],
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
        check=True,
    )
    info = json.loads(res.stdout)
    fmt = info.get("format", {})
    streams = info.get("streams", [])
    v_stream = next((s for s in streams if s.get("codec_type") == "video"), None)
    a_stream = next((s for s in streams if s.get("codec_type") == "audio"), None)

    duration = float(fmt.get("duration") or (v_stream or {}).get("duration") or 0.0)
    if duration <= 0.0:
        raise RuntimeError(f"Could not determine duration for video: {video_path}")
    width = int((v_stream or {}).get("width") or 0)
    height = int((v_stream or {}).get("height") or 0)
    return {
        "duration": duration,
        "width": width,
        "height": height,
        "has_audio": a_stream is not None,
    }


def detect_silences(video_path: Path, start_sec: float, end_sec: float) -> list[float]:
    """Return silence midpoint timestamps (in seconds) within [start_sec, end_sec]."""
    ffmpeg = _require_tool("ffmpeg")
    dur = max(0.5, end_sec - start_sec)
    res = subprocess.run(
        [
            ffmpeg,
            "-hide_banner",
            "-nostats",
            "-ss",
            f"{start_sec:.3f}",
            "-t",
            f"{dur:.3f}",
            "-i",
            str(video_path),
            "-af",
            "silencedetect=noise=-32dB:d=0.25",
            "-f",
            "null",
            "-",
        ],
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
        check=False,
    )
    midpoints: list[float] = []
    cur_start: float | None = None
    for line in res.stderr.splitlines():
        m_start = re.search(r"silence_start:\s*([0-9.]+)", line)
        if m_start:
            cur_start = float(m_start.group(1))
            continue
        m_end = re.search(r"silence_end:\s*([0-9.]+)", line)
        if m_end:
            s_end = float(m_end.group(1))
            s_start = cur_start if cur_start is not None else max(0.0, s_end - 0.25)
            midpoints.append(start_sec + (s_start + s_end) / 2.0)
            cur_start = None
    return midpoints


def _resolve_existing_path(raw: str, pipeline_dir: Path) -> Path:
    p = Path(raw)
    if p.is_absolute():
        return p
    cand_cwd = (Path.cwd() / p).resolve()
    if cand_cwd.exists():
        return cand_cwd
    cand_pipe = (pipeline_dir / p).resolve()
    if cand_pipe.exists():
        return cand_pipe
    return cand_cwd


def _candidate_output_bases(output_file: str, pipeline_dir: Path) -> list[Path]:
    raw_out = Path(output_file)
    if raw_out.is_absolute():
        return [raw_out]
    bases: list[Path] = []
    for root in (pipeline_dir, Path.cwd()):
        cand = (root / raw_out).resolve()
        if cand not in bases:
            bases.append(cand)
    return bases


def _find_timeline_for_script(
    script_path: Path, aspect_tag: str, pipeline_dir: Path
) -> Path | None:
    slug = slugify(f"{script_path.stem}_{aspect_tag}")
    for root in (pipeline_dir, Path.cwd()):
        cand = root / "build" / slug / "movie_timeline.json"
        if cand.exists():
            return cand.resolve()
    return None


def _auto_discover_timeline_from_video(
    video_path: Path, aspect_tag: str, pipeline_dir: Path
) -> Path | None:
    v_stem = video_path.stem
    stripped_stem = re.sub(r"_(16x9|9x16)$", "", v_stem)
    scripts_dir = pipeline_dir / "scripts"
    if not scripts_dir.exists():
        return None
    for sp in sorted(scripts_dir.glob("*_2d_movie.json")):
        try:
            cfg = json.loads(sp.read_text(encoding="utf-8"))
        except Exception:
            continue
        out_raw = cfg.get("output_file")
        if not out_raw:
            continue
        out_stem = Path(out_raw).stem
        if out_stem in (v_stem, stripped_stem):
            tl = _find_timeline_for_script(sp, aspect_tag, pipeline_dir)
            if tl:
                return tl
    return None


def _load_valid_timeline(
    timeline_path: Path | None, video_dur: float, force_timeline: bool
) -> tuple[list[dict[str, Any]] | None, str]:
    if not timeline_path:
        return None, "no timeline found (using audio-silence fallback)"
    if not timeline_path.exists():
        return None, f"timeline missing at {timeline_path} (using audio-silence fallback)"

    data = json.loads(timeline_path.read_text(encoding="utf-8"))
    raw_scenes = data.get("scenes") or []
    if not raw_scenes:
        return None, f"timeline {timeline_path} has 0 scenes (using audio-silence fallback)"

    scenes: list[dict[str, Any]] = []
    for idx, sc in enumerate(raw_scenes, start=1):
        scenes.append(
            {
                "id": int(sc.get("id", idx)),
                "start_sec": float(sc.get("start_sec", 0.0)),
                "end_sec": float(sc.get("end_sec", 0.0)),
                "lines": sc.get("lines") or [],
            }
        )

    tl_dur = scenes[-1]["end_sec"]
    diff = abs(tl_dur - video_dur)
    if diff > 5.0 and not force_timeline:
        print(
            f"[WARN] Timeline duration ({tl_dur:.2f}s) differs from MP4 duration ({video_dur:.2f}s) "
            f"by {diff:.2f}s (e.g., stale dry-preview). Falling back to audio-silence splitting. "
            f"Pass --force-timeline to override."
        )
        return None, f"timeline mismatch ({tl_dur:.1f}s vs {video_dur:.1f}s, silence-fallback)"
    return scenes, f"matched ({timeline_path})"


def resolve_inputs(
    target_raw: str,
    aspect_override: str | None,
    timeline_override: str | None,
    force_timeline: bool,
    pipeline_dir: Path,
) -> tuple[Path, dict[str, Any], list[dict[str, Any]] | None, str]:
    """Resolve target video, ffprobe info, and optional validated timeline."""
    target = _resolve_existing_path(target_raw, pipeline_dir)
    if not target.exists():
        raise FileNotFoundError(f"Target not found: {target_raw} (checked {target})")

    script_path: Path | None = None
    if target.suffix.lower() == ".json":
        script_path = target
        cfg = json.loads(script_path.read_text(encoding="utf-8"))
        out_raw = cfg.get("output_file")
        if not out_raw:
            raise ValueError(f"Script JSON missing 'output_file': {script_path}")
        script_aspect = cfg.get("aspect_ratio", "16:9")
        bases = _candidate_output_bases(out_raw, pipeline_dir)

        checked: list[Path] = []
        found: list[Path] = []
        for base in bases:
            if aspect_override:
                tag = aspect_override.replace(":", "x")
                cands = [base.with_stem(f"{base.stem}_{tag}")]
                if aspect_override == script_aspect:
                    cands.append(base)
            else:
                cands = [
                    base,
                    base.with_stem(f"{base.stem}_16x9"),
                    base.with_stem(f"{base.stem}_9x16"),
                ]
            for c in cands:
                if c not in checked:
                    checked.append(c)
                if c.exists() and c not in found:
                    found.append(c)

        if not found:
            checked_str = "\n  - ".join(str(p) for p in checked)
            raise FileNotFoundError(
                f"No rendered MP4 found for script {script_path.name}. Expected one of:\n  - {checked_str}"
            )

        if len(found) > 1:
            found.sort(key=lambda p: p.stat().st_mtime, reverse=True)
            others = ", ".join(p.name for p in found[1:])
            print(
                f"[INFO] Multiple rendered MP4s found; picking newest: {found[0].name} "
                f"(others: {others}). Use --aspect 16:9 or --aspect 9:16 to choose explicitly."
            )
        video_path = found[0]
    else:
        video_path = target

    probe = probe_video(video_path)
    aspect_tag = "9x16" if probe["height"] > probe["width"] else "16x9"

    tl_path: Path | None = None
    if timeline_override:
        tl_path = _resolve_existing_path(timeline_override, pipeline_dir)
    elif script_path is not None:
        tl_path = _find_timeline_for_script(script_path, aspect_tag, pipeline_dir)
    else:
        tl_path = _auto_discover_timeline_from_video(video_path, aspect_tag, pipeline_dir)

    scenes, tl_status = _load_valid_timeline(tl_path, probe["duration"], force_timeline)
    return video_path, probe, scenes, tl_status


def _line_snippet(scene: dict[str, Any], index: int) -> str:
    lines = scene.get("lines") or []
    if not lines:
        return "(no dialogue)"
    line = lines[index]
    spk = str(line.get("speaker") or "").strip()
    txt = re.sub(r"\s+", " ", str(line.get("text") or "").strip())
    prefix = f"[{spk}] " if spk else ""
    full = f"{prefix}{txt}"
    if len(full) > 88:
        return full[:85] + "..."
    return full


def _dp_balanced_scene_cuts(scenes: list[dict[str, Any]], n_parts: int) -> list[int]:
    """Return 0-based end indices (exclusive, len == n_parts - 1) minimizing squared duration error."""
    total_scenes = len(scenes)
    if n_parts <= 1:
        return []
    if n_parts > total_scenes:
        raise ValueError(f"Cannot split {total_scenes} scenes into {n_parts} parts.")

    prefix_end = [0.0] + [float(sc["end_sec"]) for sc in scenes]
    total_dur = prefix_end[-1]
    ideal = total_dur / float(n_parts)

    inf = float("inf")
    dp = [[inf] * (total_scenes + 1) for _ in range(n_parts + 1)]
    parent = [[-1] * (total_scenes + 1) for _ in range(n_parts + 1)]
    dp[0][0] = 0.0

    for k in range(1, n_parts + 1):
        for i in range(k, total_scenes - (n_parts - k) + 1):
            for prev in range(k - 1, i):
                seg_dur = prefix_end[i] - prefix_end[prev]
                cost = dp[k - 1][prev] + (seg_dur - ideal) ** 2
                if cost < dp[k][i]:
                    dp[k][i] = cost
                    parent[k][i] = prev

    boundaries: list[int] = []
    cur = total_scenes
    for k in range(n_parts, 1, -1):
        prev = parent[k][cur]
        boundaries.append(prev)
        cur = prev
    boundaries.reverse()
    return boundaries


def _build_segments_from_scene_indices(
    scenes: list[dict[str, Any]], cut_indices: list[int], video_dur: float
) -> list[dict[str, Any]]:
    bounds = [0, *cut_indices, len(scenes)]
    segments: list[dict[str, Any]] = []
    total_parts = len(bounds) - 1
    for idx in range(total_parts):
        a, b = bounds[idx], bounds[idx + 1]
        first_sc = scenes[a]
        last_sc = scenes[b - 1]
        start_sec = 0.0 if idx == 0 else float(first_sc["start_sec"])
        end_sec = video_dur if idx == total_parts - 1 else min(video_dur, float(last_sc["end_sec"]))
        segments.append(
            {
                "part_idx": idx + 1,
                "start_sec": start_sec,
                "end_sec": end_sec,
                "start_scene_id": first_sc["id"],
                "end_scene_id": last_sc["id"],
                "first_line": _line_snippet(first_sc, 0),
                "last_line": _line_snippet(last_sc, -1),
            }
        )
    return segments


def _build_segments_from_times(
    cut_times: list[float], video_dur: float
) -> list[dict[str, Any]]:
    points = [0.0, *cut_times, video_dur]
    segments: list[dict[str, Any]] = []
    for idx in range(len(points) - 1):
        segments.append(
            {
                "part_idx": idx + 1,
                "start_sec": points[idx],
                "end_sec": points[idx + 1],
                "start_scene_id": None,
                "end_scene_id": None,
                "first_line": "",
                "last_line": "",
            }
        )
    return segments


def _silence_snapped_cuts(
    video_path: Path, video_dur: float, n_parts: int
) -> list[float]:
    cuts: list[float] = []
    for k in range(1, n_parts):
        target_t = video_dur * (float(k) / float(n_parts))
        win_start = max(0.5, target_t - 15.0)
        win_end = min(video_dur - 0.5, target_t + 15.0)
        silences = detect_silences(video_path, win_start, win_end) if win_end > win_start else []
        prev_cut = cuts[-1] if cuts else 0.0
        valid = [t for t in silences if prev_cut + 1.0 < t < video_dur - 1.0]
        if valid:
            best = min(valid, key=lambda t: abs(t - target_t))
            cuts.append(best)
        else:
            cuts.append(target_t)
    return cuts


def compute_segments(
    video_path: Path,
    video_dur: float,
    scenes: list[dict[str, Any]] | None,
    *,
    parts: int,
    split_after_scenes: str | None,
    split_times: str | None,
    max_sec: float | None,
) -> list[dict[str, Any]]:
    """Compute part segments using explicit scenes, explicit times, max-sec, or balanced N parts."""
    if split_after_scenes:
        if not scenes:
            raise ValueError(
                "--split-after-scene requires a valid movie_timeline.json matching the video."
            )
        raw_ids = [int(x.strip()) for x in split_after_scenes.split(",") if x.strip()]
        if not raw_ids:
            raise ValueError("--split-after-scene cannot be empty.")
        id_to_idx = {sc["id"]: i for i, sc in enumerate(scenes)}
        last_scene_id = scenes[-1]["id"]
        cut_indices: list[int] = []
        prev_idx = -1
        for sid in raw_ids:
            if sid not in id_to_idx:
                raise ValueError(
                    f"Scene ID {sid} not found in timeline (available: {scenes[0]['id']}..{last_scene_id})."
                )
            idx = id_to_idx[sid]
            if idx >= len(scenes) - 1:
                raise ValueError(
                    f"Cannot split after final scene {sid}; choose a scene before {last_scene_id}."
                )
            if idx <= prev_idx:
                raise ValueError("--split-after-scene IDs must be strictly increasing.")
            cut_indices.append(idx + 1)
            prev_idx = idx
        return _build_segments_from_scene_indices(scenes, cut_indices, video_dur)

    if split_times:
        raw_times = [parse_time_str(x) for x in split_times.split(",") if x.strip()]
        if not raw_times:
            raise ValueError("--split-times cannot be empty.")
        prev_t = 0.0
        for t in raw_times:
            if t <= prev_t or t >= video_dur:
                raise ValueError(
                    f"Split time {t:.2f}s must satisfy 0 < prev ({prev_t:.2f}s) < t < duration ({video_dur:.2f}s)."
                )
            prev_t = t
        return _build_segments_from_times(raw_times, video_dur)

    if max_sec is not None:
        if max_sec <= 1.0:
            raise ValueError("--max-sec must be > 1.0.")
        n_parts = max(2, math.ceil(video_dur / max_sec))
        if scenes:
            while n_parts <= len(scenes):
                cuts = _dp_balanced_scene_cuts(scenes, n_parts)
                segs = _build_segments_from_scene_indices(scenes, cuts, video_dur)
                if all((s["end_sec"] - s["start_sec"]) <= max_sec for s in segs):
                    return segs
                n_parts += 1
            return _build_segments_from_scene_indices(
                scenes, list(range(1, len(scenes))), video_dur
            )
        cuts = _silence_snapped_cuts(video_path, video_dur, n_parts)
        while any((b - a) > max_sec for a, b in zip([0.0, *cuts], [*cuts, video_dur])) and n_parts < 100:
            n_parts += 1
            cuts = _silence_snapped_cuts(video_path, video_dur, n_parts)
        return _build_segments_from_times(cuts, video_dur)

    if parts < 2:
        raise ValueError("--parts must be >= 2.")
    if scenes:
        cut_indices = _dp_balanced_scene_cuts(scenes, parts)
        return _build_segments_from_scene_indices(scenes, cut_indices, video_dur)
    cut_times = _silence_snapped_cuts(video_path, video_dur, parts)
    return _build_segments_from_times(cut_times, video_dur)


def print_plan(
    video_path: Path,
    probe: dict[str, Any],
    tl_status: str,
    segments: list[dict[str, Any]],
    *,
    shorts: bool = False,
    shorts_layout: str = "blur",
) -> None:
    w, h = probe["width"], probe["height"]
    dur = probe["duration"]
    n = len(segments)
    if shorts:
        if w >= h:
            out_mode = f"YouTube Shorts 9:16 (1080x1920, layout={shorts_layout})"
        elif (w, h) == (1080, 1920):
            out_mode = "YouTube Shorts 9:16 (native 1080x1920)"
        else:
            out_mode = f"YouTube Shorts 9:16 (scaled {w}x{h} -> 1080x1920)"
    else:
        out_mode = f"Keep original ({w}x{h})"

    print("=" * 72)
    print(f"Input Video : {video_path}")
    print(f"Resolution  : {w}x{h} | Duration: {format_ts(dur)} ({dur:.2f}s)")
    print(f"Output Mode : {out_mode}")
    print(f"Timeline    : {tl_status}")
    print(f"Split Plan  : {n} parts")
    print("-" * 72)
    for seg in segments:
        s_t = seg["start_sec"]
        e_t = seg["end_sec"]
        d_t = e_t - s_t
        sc_tag = (
            f"Scenes {seg['start_scene_id']}..{seg['end_scene_id']}"
            if seg["start_scene_id"] is not None
            else "Audio-silence cut"
        )
        print(
            f"Part {seg['part_idx']}/{n} | {sc_tag:17s} | "
            f"{format_ts(s_t)} -> {format_ts(e_t)} (dur {format_ts(d_t)} / {d_t:.1f}s)"
        )
        if seg["first_line"]:
            print(f"   Start : {seg['first_line']}")
        if seg["last_line"]:
            print(f"   End   : {seg['last_line']}")
    if shorts or (h >= w and h > 0):
        over = [s for s in segments if (s["end_sec"] - s["start_sec"]) > 180.0]
        if over:
            over_desc = ", ".join(
                f"Part {s['part_idx']} ({format_ts(s['end_sec'] - s['start_sec'])})"
                for s in over
            )
            print("-" * 72)
            print(
                f"[WARNING - EXCEEDS SHORTS 3:00 LIMIT] {over_desc} > 180s! "
                "YouTube Shorts requires <= 3:00 (180s) per video. "
                "Re-run with --shorts (without --parts 2) or --max-sec 175 so every part fits."
            )
        else:
            print("-" * 72)
            print(
                "[YouTube Shorts OK] 9:16 vertical & every part <= 3:00 (180s) -> "
                "YouTube will auto-detect as Shorts."
            )
    print("=" * 72)


def export_part(
    video_path: Path,
    out_path: Path,
    seg: dict[str, Any],
    total_parts: int,
    has_audio: bool,
    *,
    src_w: int,
    src_h: int,
    shorts: bool,
    shorts_layout: str,
    fast_copy: bool,
    fade_sec: float,
    preset: str,
    crf: int,
) -> None:
    ffmpeg = _require_tool("ffmpeg")
    start_sec = seg["start_sec"]
    part_dur = max(0.1, seg["end_sec"] - start_sec)
    part_idx = seg["part_idx"]

    if out_path.resolve() == video_path.resolve():
        raise RuntimeError(f"Refusing to overwrite input video: {out_path}")
    out_path.parent.mkdir(parents=True, exist_ok=True)

    if fast_copy:
        cmd = [
            ffmpeg,
            "-y",
            "-hide_banner",
            "-loglevel",
            "error",
            "-ss",
            f"{start_sec:.3f}",
            "-i",
            str(video_path),
            "-t",
            f"{part_dur:.3f}",
            "-c",
            "copy",
            "-avoid_negative_ts",
            "make_zero",
            "-movflags",
            "+faststart",
            str(out_path),
        ]
        subprocess.run(cmd, check=True)
        return

    fade = min(max(0.0, fade_sec), part_dur / 4.0)
    vf_filters: list[str] = []
    af_filters: list[str] = []
    if fade > 0.0:
        if part_idx > 1:
            vf_filters.append(f"fade=t=in:st=0:d={fade:.3f}")
            if has_audio:
                af_filters.append(f"afade=t=in:st=0:d={fade:.3f}")
        if part_idx < total_parts:
            out_st = max(0.0, part_dur - fade)
            vf_filters.append(f"fade=t=out:st={out_st:.3f}:d={fade:.3f}")
            if has_audio:
                af_filters.append(f"afade=t=out:st={out_st:.3f}:d={fade:.3f}")

    cmd = [
        ffmpeg,
        "-y",
        "-hide_banner",
        "-loglevel",
        "error",
        "-ss",
        f"{start_sec:.3f}",
        "-i",
        str(video_path),
        "-t",
        f"{part_dur:.3f}",
    ]

    use_filter_complex = False
    if shorts:
        is_horizontal = src_w >= src_h
        if is_horizontal:
            if shorts_layout == "blur":
                use_filter_complex = True
                fade_suffix = f",{','.join(vf_filters)}" if vf_filters else ""
                fc = (
                    "[0:v]split=2[bg][fg];"
                    "[bg]scale=1080:1920:force_original_aspect_ratio=increase,"
                    "crop=1080:1920,boxblur=25:4,eq=brightness=-0.18:saturation=0.85[bg_b];"
                    "[fg]scale=1080:-2:flags=lanczos[fg_s];"
                    f"[bg_b][fg_s]overlay=(W-w)/2:(H-h)/2{fade_suffix}[v_final]"
                )
                cmd.extend(["-filter_complex", fc, "-map", "[v_final]"])
                if has_audio:
                    cmd.extend(["-map", "0:a:0"])
            else:
                vf_filters = [
                    "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920",
                    *vf_filters,
                ]
        elif (src_w, src_h) != (1080, 1920):
            vf_filters = ["scale=1080:1920:flags=lanczos", *vf_filters]

    if not use_filter_complex and vf_filters:
        cmd.extend(["-vf", ",".join(vf_filters)])
    if has_audio and af_filters:
        cmd.extend(["-af", ",".join(af_filters)])
    cmd.extend(
        [
            "-c:v",
            "libx264",
            "-preset",
            preset,
            "-crf",
            str(crf),
            "-pix_fmt",
            "yuv420p",
        ]
    )
    if has_audio:
        cmd.extend(["-c:a", "aac", "-b:a", "192k"])
    cmd.extend(["-movflags", "+faststart", str(out_path)])
    subprocess.run(cmd, check=True)


def main() -> int:
    _ensure_utf8_stdio()
    parser = argparse.ArgumentParser(
        description="Split a rendered 2D horror movie MP4 into N scene-aligned parts."
    )
    parser.add_argument(
        "target",
        help="Path to movie script JSON (e.g. scripts/movie_*.json) or rendered MP4",
    )
    parser.add_argument(
        "--parts",
        type=int,
        default=None,
        help="Number of parts (default: 2, or auto <= 175s when --shorts is set without --parts)",
    )
    parser.add_argument(
        "--shorts",
        action="store_true",
        help="Export as YouTube Shorts (1080x1920 9:16 vertical, checks/enforces <= 180s)",
    )
    parser.add_argument(
        "--shorts-layout",
        choices=["blur", "crop"],
        default="blur",
        help="How to fit 16:9 into 9:16 for --shorts: blur (default, keeps full frame & subs) | crop",
    )
    parser.add_argument(
        "--aspect",
        choices=["16:9", "9:16"],
        help="Select rendered aspect variant when passing a script JSON",
    )
    parser.add_argument(
        "--split-after-scene",
        "--split-after-scenes",
        dest="split_after_scenes",
        help="Comma-separated scene ID(s) to cut after (e.g. '16' or '11,21')",
    )
    parser.add_argument(
        "--split-times",
        help="Comma-separated cut timestamps (e.g. '300' or '04:30,08:15')",
    )
    parser.add_argument(
        "--max-sec",
        type=float,
        help="Automatically split so every part is <= MAX_SEC seconds (e.g. 175 for Shorts)",
    )
    parser.add_argument("--timeline", help="Explicit path to movie_timeline.json")
    parser.add_argument(
        "--force-timeline",
        action="store_true",
        help="Use timeline even if duration differs from MP4 by > 5s",
    )
    parser.add_argument("--out-dir", help="Output directory (defaults to input video's folder)")
    parser.add_argument("--prefix", help="Output filename prefix (defaults to input video stem)")
    parser.add_argument(
        "--fast-copy",
        action="store_true",
        help="Stream-copy (-c copy) instead of re-encoding (instant, keyframe-snapped, no fade)",
    )
    parser.add_argument(
        "--fade",
        type=float,
        default=0.4,
        help="Fade-in/out duration in seconds at split boundaries (default: 0.4, 0 disables)",
    )
    parser.add_argument("--preset", default="fast", help="x264 preset (default: fast)")
    parser.add_argument("--crf", type=int, default=18, help="x264 CRF quality (default: 18)")
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Print the scene-aligned split plan without exporting files",
    )
    args = parser.parse_args()

    pipeline_dir = Path(__file__).resolve().parent
    video_path, probe, scenes, tl_status = resolve_inputs(
        args.target,
        args.aspect,
        args.timeline,
        args.force_timeline,
        pipeline_dir,
    )

    effective_max_sec = args.max_sec
    if (
        args.shorts
        and args.parts is None
        and not args.split_after_scenes
        and not args.split_times
        and args.max_sec is None
    ):
        effective_max_sec = 175.0
    effective_parts = args.parts if args.parts is not None else 2

    segments = compute_segments(
        video_path,
        probe["duration"],
        scenes,
        parts=effective_parts,
        split_after_scenes=args.split_after_scenes,
        split_times=args.split_times,
        max_sec=effective_max_sec,
    )
    print_plan(
        video_path,
        probe,
        tl_status,
        segments,
        shorts=args.shorts,
        shorts_layout=args.shorts_layout,
    )

    if args.dry_run:
        return 0

    fast_copy = args.fast_copy
    if args.shorts and fast_copy and (
        probe["width"] >= probe["height"] or (probe["width"], probe["height"]) != (1080, 1920)
    ):
        print("[INFO] --shorts requires re-encoding to 1080x1920 9:16; ignoring --fast-copy.")
        fast_copy = False

    out_dir = Path(args.out_dir).resolve() if args.out_dir else video_path.parent
    if args.prefix:
        prefix = args.prefix
    elif args.shorts and probe["width"] >= probe["height"]:
        prefix = f"{video_path.stem}_shorts"
    else:
        prefix = video_path.stem

    exported: list[Path] = []
    for seg in segments:
        out_path = out_dir / f"{prefix}_part{seg['part_idx']}.mp4"
        print(
            f"[Exporting {seg['part_idx']}/{len(segments)}] {out_path.name} "
            f"({format_ts(seg['start_sec'])} -> {format_ts(seg['end_sec'])})..."
        )
        export_part(
            video_path,
            out_path,
            seg,
            len(segments),
            probe["has_audio"],
            src_w=probe["width"],
            src_h=probe["height"],
            shorts=args.shorts,
            shorts_layout=args.shorts_layout,
            fast_copy=fast_copy,
            fade_sec=args.fade,
            preset=args.preset,
            crf=args.crf,
        )
        exported.append(out_path)

    print("=== Export Complete ===")
    for out_path in exported:
        out_probe = probe_video(out_path)
        size_mb = out_path.stat().st_size / (1024.0 * 1024.0)
        print(
            f"  {out_path} | {out_probe['width']}x{out_probe['height']} | "
            f"{format_ts(out_probe['duration'])} ({out_probe['duration']:.2f}s) | {size_mb:.2f} MB"
        )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
