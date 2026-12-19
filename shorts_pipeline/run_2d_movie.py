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
    compute_vieneu_cache_key,
    inspect_cast_voice_cloning,
    probe_duration,
    resolve_line_voice_config,
    resolve_rvc_model_paths,
    scan_ref_voices_dir,
    slugify,
    synthesize_dialogue_scenes,
)
from sound_design import SAMPLE_RATE, decode_audio_to_stereo_f32, mix_master_audio
from validate_2d_movie import (
    audit_tts_loudness,
    validate_movie_script,
    validate_streamer_doc_script,
    validate_urban_script,
)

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
                for extra_k in ("actor_overrides", "stage_slide", "emphasis_pop", "phone_alert", "photo_card", "meme_intercut"):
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
    default_header = f"{cfg.get('short_prefix', 'TUI TÊN BÔ')} · PHẦN 01/04" if out_h > out_w else ""
    default_episode = cfg.get("short_title") or "HÀNH TRÌNH STREAMER TUI TÊN BÔ" if out_h > out_w else ""
    return {
        "fps": fps,
        "total_frames": cur,
        "width": out_w,
        "height": out_h,
        "characters": cfg.get("characters", {}),
        "scenes": timeline_scenes,
        "lipsync_segments": lipsync_segments,
        "short_header": cfg.get("short_header") or default_header,
        "short_episode": cfg.get("short_episode") or default_episode,
    }


def run_tts_speaker_test(
    cfg: dict[str, Any],
    script_path: Path,
    build_dir: Path,
    *,
    repo_root: Path,
    pipeline_dir: Path,
    tts_engine: str,
    ref_audio: str | None,
    ref_text: str | None,
    vieneu_python: str | None,
    dry_run: bool = False,
    auto_ref_text: bool = True,
    use_rvc: bool = False,
    rvc_models_dir: Path | None = None,
    rvc_python: str | None = None,
) -> Path:
    """Synthesize (or dry-run) 1 short sample line per speaker and print resolved ref_audio/RVC paths."""
    cast = cfg.get("cast") or {}
    scenes = cfg.get("scenes") or []
    default_voice = str(cfg.get("voice", "Thiện Minh"))
    lang = str(cfg.get("lang", "vi"))
    atempo = float(cfg.get("tts_tempo", 1.0))

    print(f"[tts-test] Auditing cast voice cloning for: {script_path.name}")
    inspect_cast_voice_cloning(
        cfg,
        root_dir=repo_root,
        pipeline_dir=pipeline_dir,
        script_dir=script_path.parent,
        cli_ref_audio=ref_audio,
        cli_ref_text=ref_text,
        use_rvc=use_rvc,
        rvc_models_dir=rvc_models_dir,
    )

    sample_by_speaker: dict[str, tuple[dict[str, Any], dict[str, Any]]] = {}
    for sc in scenes:
        for ln in sc.get("lines") or []:
            spk = ln.get("speaker", "narrator")
            if spk not in sample_by_speaker and (ln.get("text") or "").strip():
                sample_by_speaker[spk] = (sc, ln)

    ordered_speakers = list(cast.keys()) + [s for s in sample_by_speaker if s not in cast]
    test_scenes: list[dict[str, Any]] = []
    sample_cache_keys: list[str] = []
    hash_cache: dict[str, str] = {}
    warned_keys: set[str] = set()

    print("[tts-test] Per-speaker sample resolution:")
    for idx, spk in enumerate(ordered_speakers, start=1):
        spk_cfg = cast.get(spk) or {}
        if spk in sample_by_speaker:
            src_sc, src_ln = sample_by_speaker[spk]
            sample_ln = dict(src_ln)
            env = src_sc.get("environment", "")
        else:
            sample_ln = {
                "speaker": spk,
                "text": f"Xin chào, đây là câu thoại thử nghiệm của {spk}.",
                "pause_after": 0.15,
            }
            env = ""

        # Keep test render short (first sentence/clause when long)
        raw_txt = str(sample_ln["text"]).strip()
        sample_ln["text"] = raw_txt
        vcfg = resolve_line_voice_config(
            sample_ln,
            spk,
            spk_cfg,
            default_voice,
            ref_audio,
            ref_text,
            root_dir=repo_root,
            pipeline_dir=pipeline_dir,
            script_dir=script_path.parent,
            hash_cache=hash_cache,
            warned_keys=warned_keys,
            scene_ctx=f"test #{idx}",
        )
        delivery = str(sample_ln.get("delivery") or spk_cfg.get("delivery") or "storyteller")
        ref_denoise = bool(sample_ln.get("ref_denoise", spk_cfg.get("ref_denoise", False)))
        ckey = compute_vieneu_cache_key(
            spk,
            vcfg["mode"],
            vcfg["voice"],
            vcfg["ref_audio_hash"],
            vcfg["ref_text"],
            delivery,
            raw_txt,
            ref_denoise=ref_denoise,
        )
        sample_cache_keys.append(ckey)
        rvc_pth, _rvc_idx = resolve_rvc_model_paths(
            spk,
            spk_cfg,
            root_dir=repo_root,
            pipeline_dir=pipeline_dir,
            rvc_models_dir=rvc_models_dir,
            auto_discover=use_rvc,
        )
        rvc_info = f" rvc={rvc_pth.name}" if rvc_pth else ""
        rt_preview = f" ref_text={vcfg['ref_text'][:32]!r}" if vcfg["ref_text"] else ""
        print(
            f"  [{idx}/{len(ordered_speakers)}] speaker={spk:<10s} mode={vcfg['mode'].upper():<6s} "
            f"source={vcfg['ref_source']:<6s} ref_audio={vcfg['ref_audio'] or 'NONE'} "
            f"denoise={ref_denoise}{rt_preview}{rvc_info} voice={vcfg['voice']} key={ckey[:12]} text={raw_txt[:52]!r}"
        )
        test_scenes.append(
            {
                "id": idx,
                "environment": env,
                "lead_pause": 0.1,
                "tail_pause": 0.1,
                "lines": [sample_ln],
            }
        )

    tts_test_dir = build_dir / "tts_test"
    results = asyncio.run(
        synthesize_dialogue_scenes(
            test_scenes,
            cast,
            tts_test_dir,
            tts_engine=tts_engine,
            default_voice=default_voice,
            lang=lang,
            atempo=atempo,
            default_ref_audio=ref_audio,
            default_ref_text=ref_text,
            vieneu_python=vieneu_python,
            root_dir=repo_root,
            pipeline_dir=pipeline_dir,
            script_dir=script_path.parent,
            dry_run=dry_run,
            auto_ref_text=auto_ref_text,
            use_rvc=use_rvc,
            rvc_models_dir=rvc_models_dir,
            rvc_python=rvc_python,
        )
    )
    if not dry_run:
        print(f"[tts-test] Synthesized samples saved under: {tts_test_dir}")
        for idx, (spk, res, ckey) in enumerate(zip(ordered_speakers, results, sample_cache_keys), start=1):
            line_mp3 = tts_test_dir / f"line_{idx:02d}_01.mp3"
            raw_wav = tts_test_dir / "vieneu_cache" / f"{slugify(spk)}_{ckey}.wav"
            dur = float(res.get("speech_dur") or (probe_duration(line_mp3) if line_mp3.exists() else 0.0))
            raw_tag = f" | raw_wav={raw_wav}" if raw_wav.exists() else ""
            print(f"  [OK] speaker={spk:<10s} dur={dur:.2f}s -> {line_mp3}{raw_tag}")
    return tts_test_dir


_AUDITION_PREFIX_ALIASES: dict[str, str] = {
    "do_mixi": "domixi",
    "pino": "thayonip",
}


def run_tts_audition(
    cfg: dict[str, Any],
    script_path: Path,
    build_dir: Path,
    speakers: list[str],
    *,
    repo_root: Path,
    pipeline_dir: Path,
    tts_engine: str,
    vieneu_python: str | None,
    dry_run: bool = False,
    auto_ref_text: bool = True,
    max_refs: int = 5,
) -> Path:
    """Render one speaker's real script line against every `<prefix>_top*.wav` candidate in one VieNeu load."""
    cast = cfg.get("cast") or {}
    scenes = cfg.get("scenes") or []
    default_voice = str(cfg.get("voice", "Thiện Minh"))
    lang = str(cfg.get("lang", "vi"))
    atempo = float(cfg.get("tts_tempo", 1.0))

    ref_dir, ref_wavs = scan_ref_voices_dir(repo_root, pipeline_dir)
    if ref_dir is None or not ref_wavs:
        raise FileNotFoundError(
            f"ref_voices_vieneu/ with valid .wav files not found under {repo_root} or {pipeline_dir}."
        )

    sample_by_speaker: dict[str, tuple[dict[str, Any], dict[str, Any]]] = {}
    for sc in scenes:
        for ln in sc.get("lines") or []:
            spk = ln.get("speaker", "narrator")
            if spk not in sample_by_speaker and (ln.get("text") or "").strip():
                sample_by_speaker[spk] = (sc, ln)

    audition_scenes: list[dict[str, Any]] = []
    audition_meta: list[dict[str, Any]] = []
    idx = 0
    for raw_spk in speakers:
        s_low = raw_spk.strip().lower()
        # Accept both cast speaker name (do_mixi) and ref filename prefix (domixi)
        cast_key = s_low if s_low in cast else next(
            (ck for ck in cast if _AUDITION_PREFIX_ALIASES.get(ck.lower(), ck.lower()) == s_low),
            s_low,
        )
        prefix = _AUDITION_PREFIX_ALIASES.get(cast_key.lower(), cast_key.lower())
        matched = [
            p for p in ref_wavs
            if p.stem.lower().startswith(f"{prefix}_top")
        ][:max_refs]
        if not matched:
            print(f"[audition] WARNING: no {prefix}_top*.wav found in {ref_dir} for speaker='{cast_key}'")
            continue

        if cast_key in sample_by_speaker:
            src_sc, src_ln = sample_by_speaker[cast_key]
            base_ln = dict(src_ln)
            env = src_sc.get("environment", "")
        else:
            base_ln = {
                "speaker": cast_key,
                "text": f"Xin chào mọi người, mình đang test thử giọng mẫu của {cast_key}.",
                "pause_after": 0.15,
            }
            env = ""

        for wav_p in matched:
            idx += 1
            txt_p = wav_p.with_suffix(".txt")
            ref_txt_preview = txt_p.read_text(encoding="utf-8").strip()[:60] if txt_p.is_file() else ""
            ln = dict(base_ln)
            ln["speaker"] = cast_key
            ln["clone_from"] = str(wav_p.resolve())
            if ref_txt_preview and txt_p.is_file():
                ln["ref_text"] = txt_p.read_text(encoding="utf-8").strip()
            audition_scenes.append(
                {
                    "id": idx,
                    "environment": env,
                    "lead_pause": 0.1,
                    "tail_pause": 0.1,
                    "lines": [ln],
                }
            )
            audition_meta.append(
                {
                    "id": idx,
                    "speaker": cast_key,
                    "ref_wav": wav_p,
                    "ref_text_preview": ref_txt_preview,
                    "out_name": f"{cast_key}_from_{wav_p.stem}.mp3",
                }
            )

    if not audition_scenes:
        raise ValueError(f"No matching ref_voices_vieneu/<speaker>_top*.wav found for speakers={speakers}.")

    audition_dir = build_dir / "tts_test" / "audition"
    print(f"[audition] Rendering {len(audition_scenes)} audition clip(s) into {audition_dir}")
    for m in audition_meta:
        print(
            f"  [{m['id']}/{len(audition_meta)}] speaker={m['speaker']:<8s} ref={m['ref_wav'].name:<18s} "
            f"ref_text={m['ref_text_preview']!r} -> {m['out_name']}"
        )

    results = asyncio.run(
        synthesize_dialogue_scenes(
            audition_scenes,
            cast,
            audition_dir,
            tts_engine=tts_engine,
            default_voice=default_voice,
            lang=lang,
            atempo=atempo,
            default_ref_audio=None,
            default_ref_text=None,
            vieneu_python=vieneu_python,
            root_dir=repo_root,
            pipeline_dir=pipeline_dir,
            script_dir=script_path.parent,
            dry_run=dry_run,
            auto_ref_text=auto_ref_text,
        )
    )
    if not dry_run:
        print(f"[audition] DONE -> compare files inside {audition_dir}:")
        for m, res in zip(audition_meta, results):
            src_mp3 = audition_dir / f"line_{m['id']:02d}_01.mp3"
            dst_mp3 = audition_dir / m["out_name"]
            if src_mp3.exists():
                shutil.copy2(src_mp3, dst_mp3)
            dur = float(res.get("speech_dur") or (probe_duration(dst_mp3) if dst_mp3.exists() else 0.0))
            print(f"  [OK] {dst_mp3.name:<30s} dur={dur:.2f}s | ref={m['ref_wav'].name} | txt={m['ref_text_preview']!r}")
    return audition_dir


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
    auto_shorts: bool = False,
    short_max_sec: float = 175.0,
    test_tts: bool = False,
    dry_run_tts: bool = False,
    auto_ref_text: bool = True,
    use_rvc: bool = False,
    rvc_models_dir: str | None = None,
    rvc_python: str | None = None,
    audition_speakers: str | None = None,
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
    elif not skip_validate and remotion_comp == "StreamerDoc2D":
        repo_root_tmp = Path(__file__).resolve().parent.parent
        qa_errors, qa_warnings = validate_streamer_doc_script(cfg, repo_root_tmp)
        for w in qa_warnings:
            print(f"[DOC QA WARNING] {w}")
        if qa_errors:
            for e in qa_errors:
                print(f"[DOC QA ERROR]   {e}", file=sys.stderr)
            raise ValueError(f"StreamerDoc QA Linter blocked render with {len(qa_errors)} error(s). Fix script or pass --skip-validate.")

    root_dir = Path.cwd()
    pipeline_dir = Path(__file__).resolve().parent
    repo_root = pipeline_dir.parent
    render_mjs = repo_root / "cutout_2d" / "render_2d_movie.mjs"
    remotion_mjs = repo_root / "remotion_studio" / "render_remotion.mjs"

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

    scenes = cfg["scenes"]
    cast = cfg.get("cast", {})
    tts_engine = tts_engine_override or cfg.get("tts_engine", "vieneu")
    default_voice = cfg.get("voice", "Thiện Minh")
    lang = cfg.get("lang", "vi")
    atempo = float(cfg.get("tts_tempo", 1.0))
    ref_audio = ref_audio_override or cfg.get("ref_audio")
    ref_text = cfg.get("ref_text")

    eff_rvc_dir = Path(rvc_models_dir).resolve() if rvc_models_dir else None

    if audition_speakers:
        spk_list = [s.strip() for s in audition_speakers.split(",") if s.strip()]
        return run_tts_audition(
            cfg,
            script_path,
            build_dir,
            spk_list,
            repo_root=repo_root,
            pipeline_dir=pipeline_dir,
            tts_engine=tts_engine,
            vieneu_python=vieneu_python,
            dry_run=dry_run_tts,
            auto_ref_text=auto_ref_text,
        )

    if test_tts:
        return run_tts_speaker_test(
            cfg,
            script_path,
            build_dir,
            repo_root=repo_root,
            pipeline_dir=pipeline_dir,
            tts_engine=tts_engine,
            ref_audio=ref_audio,
            ref_text=ref_text,
            vieneu_python=vieneu_python,
            dry_run=dry_run_tts,
            auto_ref_text=auto_ref_text,
            use_rvc=use_rvc,
            rvc_models_dir=eff_rvc_dir,
            rvc_python=rvc_python,
        )

    if dry_run_tts:
        inspect_cast_voice_cloning(
            cfg,
            root_dir=repo_root,
            pipeline_dir=pipeline_dir,
            script_dir=script_path.parent,
            cli_ref_audio=ref_audio,
            cli_ref_text=ref_text,
            use_rvc=use_rvc,
            rvc_models_dir=eff_rvc_dir,
        )
        asyncio.run(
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
                root_dir=repo_root,
                pipeline_dir=pipeline_dir,
                script_dir=script_path.parent,
                dry_run=True,
                auto_ref_text=auto_ref_text,
                use_rvc=use_rvc,
                rvc_models_dir=eff_rvc_dir,
                rvc_python=rvc_python,
            )
        )
        return tts_dir

    node_exe = _discover_node_bin()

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

    print(f"[{slug}] 1/4 Synthesizing multi-voice Vietnamese dialogue ({tts_engine})...")
    inspect_cast_voice_cloning(
        cfg,
        root_dir=repo_root,
        pipeline_dir=pipeline_dir,
        script_dir=script_path.parent,
        cli_ref_audio=ref_audio,
        cli_ref_text=ref_text,
        use_rvc=use_rvc,
        rvc_models_dir=eff_rvc_dir,
    )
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
            root_dir=repo_root,
            pipeline_dir=pipeline_dir,
            script_dir=script_path.parent,
            auto_ref_text=auto_ref_text,
            use_rvc=use_rvc,
            rvc_models_dir=eff_rvc_dir,
            rvc_python=rvc_python,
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
    if (
        auto_shorts
        and aspect == "16:9"
        and not dry_preview
        and not preview_only
        and not cache_only
        and out_video.exists()
        and out_video.stat().st_size > 100_000
    ):
        print(f"[{slug}] 5/5 Full 16:9 complete -> auto-generating native 9:16 Shorts (<= {short_max_sec:.0f}s each)...")
        from render_shorts_from_movie import render_movie_shorts

        render_movie_shorts(
            script_path,
            max_sec=short_max_sec,
            vieneu_python=vieneu_python,
            tts_engine=tts_engine,
            gpu_id=gpu_id,
        )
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
    parser.add_argument("--auto-shorts", action="store_true", help="After full 16:9 MP4 succeeds, automatically render native 9:16 Shorts parts (<3 min each)")
    parser.add_argument("--short-max-sec", type=float, default=175.0, help="Max duration per auto-generated Short part in seconds (default: 175)")
    parser.add_argument("--test-tts", action="store_true", help="Synthesize 1 short sample line per speaker to verify voice cloning & ref_audio paths")
    parser.add_argument("--dry-run-tts", action="store_true", help="Resolve speaker voice-cloning paths, build vieneu_manifest.json, and log loaded ref_audio without running synthesis")
    parser.add_argument("--no-auto-ref-text", action="store_true", help="Disable automatic ASR transcription of ref_audio when sidecar .txt is missing")
    parser.add_argument("--use-rvc", action="store_true", help="Optional post-TTS RVC voice conversion pass using trained .pth/.index models (e.g. ../ai_film_rvc/models)")
    parser.add_argument("--rvc-models-dir", help="Directory containing per-speaker RVC model folders (<speaker>/<speaker>.pth)")
    parser.add_argument("--rvc-python", help="Path to Python executable with rvc-python / torch installed")
    parser.add_argument("--audition-speakers", help="Comma-separated speakers to audition against all <speaker>_top*.wav refs (e.g. rambo,nhism)")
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
            auto_shorts=args.auto_shorts,
            short_max_sec=args.short_max_sec,
            test_tts=args.test_tts,
            dry_run_tts=args.dry_run_tts,
            auto_ref_text=not args.no_auto_ref_text,
            use_rvc=args.use_rvc,
            rvc_models_dir=args.rvc_models_dir,
            rvc_python=args.rvc_python,
            audition_speakers=args.audition_speakers,
        )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
