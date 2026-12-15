"""Local zero-API visual asset generator for VPS GPUs (RTX 2070 / RTX A4000).

Modes:
  - dreamshaper_3d : HD stylized 3D/dark-anime keyframes (Lykon/dreamshaper-xl-v2-turbo)
                     with Character Bible + Location Arc continuity chaining + DepthFlow 3D
  - sdxl_depthflow : Fast SDXL-Turbo keyframes + DepthFlow 3D parallax
  - wan_t2v        : Wan-AI/Wan2.1-T2V-1.3B-Diffusers direct T2V clips
  - existing       : Verify pre-existing local MP4/PNG assets in assets_dir
"""

from __future__ import annotations

import argparse
import json
import os
import shutil
import subprocess
from pathlib import Path
from typing import Any

DEFAULT_NEGATIVE_PROMPT = (
    "text, watermark, subtitle, logo, UI, blurry, distorted face, bad anatomy, extra fingers, "
    "extra limbs, blocky, minecraft, roblox, lowres, jpeg artifacts, flat lighting, ugly"
)


def _configure_cuda_env(gpu_id: str | None) -> None:
    if gpu_id is not None:
        os.environ["CUDA_DEVICE_ORDER"] = "PCI_BUS_ID"
        os.environ["CUDA_VISIBLE_DEVICES"] = str(gpu_id)
    os.environ.setdefault("PYTORCH_CUDA_ALLOC_CONF", "expandable_segments:True")


def _resolve_scripts(script: str | None, batch: str | None) -> list[Path]:
    if batch:
        scripts = sorted(Path(batch).glob("*.json"))
        if not scripts:
            raise FileNotFoundError(f"No .json scripts found in {batch}")
        return scripts
    if script:
        return [Path(script)]
    raise ValueError("Specify either a script path or --batch <dir>")


def _build_cohesive_prompt(cfg: dict[str, Any], sc: dict[str, Any]) -> str:
    """Assemble art style + location anchor + character bible + specific shot prompt."""
    parts: list[str] = []
    style = (cfg.get("art_style_prompt") or "").strip()
    if style:
        parts.append(style)

    locations = cfg.get("locations") or {}
    loc_key = sc.get("location")
    if loc_key and loc_key in locations:
        parts.append(str(locations[loc_key]).strip())

    char_bible = cfg.get("character_bible") or {}
    for ch_key in sc.get("characters") or []:
        if ch_key in char_bible:
            parts.append(str(char_bible[ch_key]).strip())

    shot = (sc.get("shot_prompt") or sc.get("visual_prompt") or "").strip()
    if shot:
        parts.append(shot)

    return ", ".join(p.rstrip(",. ") for p in parts if p)


def _run_depthflow_headless(
    image_path: Path,
    out_mp4: Path,
    duration_sec: float,
    out_w: int,
    out_h: int,
    fps: int,
    df_bin: str | None,
) -> bool:
    """Run DepthFlow in headless EGL mode to convert HD keyframe -> smooth forward-only 3D clip."""
    if not df_bin:
        return False
    if out_mp4.exists() and out_mp4.stat().st_size > 10_000:
        return True

    tmp_mp4 = out_mp4.with_suffix(".tmp.mp4")
    env = os.environ.copy()
    env.pop("DISPLAY", None)
    env.pop("WAYLAND_DISPLAY", None)
    env["WINDOW_EGL"] = "1"

    cmd = [
        df_bin,
        "main",
        "--image",
        str(image_path),
        "--output",
        str(tmp_mp4),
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
    if res.returncode == 0 and tmp_mp4.exists() and tmp_mp4.stat().st_size > 10_000:
        tmp_mp4.replace(out_mp4)
        return True
    tmp_mp4.unlink(missing_ok=True)
    return False


def _run_dreamshaper_3d(
    scripts: list[Path],
    sd_model: str,
    depthflow_bin: str | None,
    seed_base: int,
    shard_index: int = 0,
    shard_total: int = 1,
) -> None:
    import torch
    from diffusers import (
        AutoPipelineForImage2Image,
        AutoPipelineForText2Image,
        DPMSolverMultistepScheduler,
    )
    from PIL import Image

    print(f"[dreamshaper_3d] Loading {sd_model} (fp16 + model CPU offload + shared Img2Img)...")
    load_kwargs: dict[str, Any] = {"torch_dtype": torch.float16, "use_safetensors": True}
    if "turbo" in sd_model.lower():
        load_kwargs["variant"] = "fp16"

    try:
        t2i_pipe = AutoPipelineForText2Image.from_pretrained(sd_model, **load_kwargs)
    except Exception:
        load_kwargs.pop("variant", None)
        t2i_pipe = AutoPipelineForText2Image.from_pretrained(sd_model, **load_kwargs)

    if "turbo" in sd_model.lower():
        t2i_pipe.scheduler = DPMSolverMultistepScheduler.from_config(t2i_pipe.scheduler.config)
        default_steps, default_cfg = 6, 2.0
    else:
        default_steps, default_cfg = 24, 6.5

    if hasattr(t2i_pipe, "vae") and hasattr(t2i_pipe.vae, "enable_tiling"):
        t2i_pipe.vae.enable_tiling()
    t2i_pipe.enable_model_cpu_offload()

    i2i_pipe = AutoPipelineForImage2Image.from_pipe(t2i_pipe)
    i2i_pipe.enable_model_cpu_offload()

    df_bin = depthflow_bin or shutil.which("depthflow")
    root_dir = Path.cwd()

    for sp in scripts:
        cfg = json.loads(sp.read_text(encoding="utf-8"))
        aspect = cfg.get("aspect_ratio", "9:16")
        img_w, img_h = (832, 1216) if aspect == "9:16" else (1216, 832)
        out_w, out_h = (1080, 1920) if aspect == "9:16" else (1920, 1080)
        neg_prompt = cfg.get("negative_prompt", DEFAULT_NEGATIVE_PROMPT)
        locations = list((cfg.get("locations") or {}).keys())

        assets_dir = Path(cfg["assets_dir"])
        if not assets_dir.is_absolute():
            assets_dir = root_dir / assets_dir
        assets_dir.mkdir(parents=True, exist_ok=True)

        # Note: if chain_from_prev is used, run scenes sequentially on shard 0 or resolve prev image if present
        prev_img_by_loc: dict[str, Path] = {}
        for i, sc in enumerate(cfg["scenes"]):
            idx = sc.get("id", i + 1)
            img_name = sc.get("image") or f"scene_{idx:02d}.png"
            out_img = assets_dir / img_name
            loc_key = sc.get("location") or "_default"

            if shard_total > 1 and (idx % shard_total) != shard_index:
                if out_img.exists():
                    prev_img_by_loc[loc_key] = out_img
                continue

            if not (out_img.exists() and out_img.stat().st_size > 10_000):
                prompt = _build_cohesive_prompt(cfg, sc)
                if not prompt:
                    raise ValueError(f"{sp.name} scene {idx} missing shot_prompt/visual_prompt")

                loc_idx = locations.index(loc_key) if loc_key in locations else 0
                scene_seed = seed_base + loc_idx * 100 + (idx if not sc.get("chain_from_prev") else 1)
                gen = torch.Generator(device="cpu").manual_seed(scene_seed)

                prev_path = prev_img_by_loc.get(loc_key)
                use_chain = bool(sc.get("chain_from_prev")) and prev_path is not None and prev_path.exists()

                if use_chain:
                    strength = float(sc.get("chain_strength", 0.65))
                    print(
                        f"[dreamshaper_i2i][shard {shard_index}/{shard_total}] "
                        f"{sp.stem} scene {idx:02d} (chain<-{prev_path.name}, s={strength:.2f})"
                    )
                    init_img = Image.open(prev_path).convert("RGB").resize((img_w, img_h))
                    img = i2i_pipe(
                        prompt=prompt,
                        negative_prompt=neg_prompt,
                        image=init_img,
                        strength=strength,
                        num_inference_steps=max(default_steps, int(round(default_steps / max(0.3, strength)))),
                        guidance_scale=default_cfg,
                        generator=gen,
                    ).images[0]
                else:
                    print(
                        f"[dreamshaper_t2i][shard {shard_index}/{shard_total}] "
                        f"{sp.stem} scene {idx:02d} ({img_w}x{img_h})"
                    )
                    img = t2i_pipe(
                        prompt=prompt,
                        negative_prompt=neg_prompt,
                        width=img_w,
                        height=img_h,
                        num_inference_steps=default_steps,
                        guidance_scale=default_cfg,
                        generator=gen,
                    ).images[0]

                tmp_img = out_img.with_suffix(".tmp.png")
                img.save(tmp_img)
                tmp_img.replace(out_img)
                if torch.cuda.is_available():
                    torch.cuda.empty_cache()

            prev_img_by_loc[loc_key] = out_img

            vid_name = sc.get("video")
            if vid_name and df_bin:
                out_mp4 = assets_dir / vid_name
                if not (out_mp4.exists() and out_mp4.stat().st_size > 10_000):
                    dur = float(sc.get("clip_duration", 5.5))
                    print(f"[depthflow] {out_img.name} -> {out_mp4.name} ({dur:.1f}s)")
                    ok = _run_depthflow_headless(out_img, out_mp4, dur, out_w, out_h, 30, df_bin)
                    if not ok:
                        print(f"[depthflow] Headless EGL skipped/failed for {out_img.name}; will use crisp OpenCV motion.")


def _run_sdxl_depthflow(
    scripts: list[Path],
    depthflow_bin: str | None,
    seed_base: int,
    shard_index: int = 0,
    shard_total: int = 1,
) -> None:
    import torch
    from diffusers import AutoPipelineForText2Image

    model_id = "stabilityai/sdxl-turbo"
    print(f"[sdxl_depthflow] Loading {model_id} (fp16 + model CPU offload)...")
    pipe = AutoPipelineForText2Image.from_pretrained(model_id, torch_dtype=torch.float16, variant="fp16")
    pipe.enable_model_cpu_offload()

    df_bin = depthflow_bin or shutil.which("depthflow")
    root_dir = Path.cwd()

    for sp in scripts:
        cfg = json.loads(sp.read_text(encoding="utf-8"))
        aspect = cfg.get("aspect_ratio", "9:16")
        img_w, img_h = (768, 1344) if aspect == "9:16" else (1344, 768)
        out_w, out_h = (1080, 1920) if aspect == "9:16" else (1920, 1080)
        neg_prompt = cfg.get("negative_prompt", DEFAULT_NEGATIVE_PROMPT)

        assets_dir = Path(cfg["assets_dir"])
        if not assets_dir.is_absolute():
            assets_dir = root_dir / assets_dir
        assets_dir.mkdir(parents=True, exist_ok=True)

        for i, sc in enumerate(cfg["scenes"]):
            idx = sc.get("id", i + 1)
            if shard_total > 1 and (idx % shard_total) != shard_index:
                continue
            img_name = sc.get("image") or f"scene_{idx:02d}.png"
            out_img = assets_dir / img_name
            if not (out_img.exists() and out_img.stat().st_size > 10_000):
                prompt = _build_cohesive_prompt(cfg, sc)
                print(f"[sdxl][shard {shard_index}/{shard_total}] {sp.stem} scene {idx:02d} -> {out_img.name}")
                gen = torch.Generator(device="cpu").manual_seed(seed_base + idx)
                img = pipe(
                    prompt=prompt,
                    negative_prompt=neg_prompt,
                    width=img_w,
                    height=img_h,
                    num_inference_steps=4,
                    guidance_scale=0.0,
                    generator=gen,
                ).images[0]
                tmp_img = out_img.with_suffix(".tmp.png")
                img.save(tmp_img)
                tmp_img.replace(out_img)
                if torch.cuda.is_available():
                    torch.cuda.empty_cache()

            vid_name = sc.get("video")
            if vid_name and df_bin:
                out_mp4 = assets_dir / vid_name
                _run_depthflow_headless(out_img, out_mp4, 5.5, out_w, out_h, 30, df_bin)


def _run_wan_t2v(
    scripts: list[Path],
    num_frames: int,
    steps: int,
    seed_base: int,
    shard_index: int = 0,
    shard_total: int = 1,
) -> None:
    import torch
    from diffusers import AutoencoderKLWan, WanPipeline
    from diffusers.utils import export_to_video

    model_id = "Wan-AI/Wan2.1-T2V-1.3B-Diffusers"
    print(f"[wan_t2v] Loading {model_id} (VAE float32 + DiT fp16 + sequential CPU offload)...")
    vae = AutoencoderKLWan.from_pretrained(model_id, subfolder="vae", torch_dtype=torch.float32)
    if hasattr(vae, "enable_tiling"):
        vae.enable_tiling()
    pipe = WanPipeline.from_pretrained(model_id, vae=vae, torch_dtype=torch.float16)
    pipe.enable_sequential_cpu_offload()

    root_dir = Path.cwd()
    for sp in scripts:
        cfg = json.loads(sp.read_text(encoding="utf-8"))
        aspect = cfg.get("aspect_ratio", "9:16")
        w, h = (480, 832) if aspect == "9:16" else (832, 480)
        assets_dir = Path(cfg["assets_dir"])
        if not assets_dir.is_absolute():
            assets_dir = root_dir / assets_dir
        assets_dir.mkdir(parents=True, exist_ok=True)

        for i, sc in enumerate(cfg["scenes"]):
            idx = sc.get("id", i + 1)
            if shard_total > 1 and (idx % shard_total) != shard_index:
                continue
            vid_name = sc.get("video") or f"clip_{idx:02d}.mp4"
            out_mp4 = assets_dir / vid_name
            if out_mp4.exists() and out_mp4.stat().st_size > 10_000:
                print(f"[skip] {sp.stem} scene {idx:02d} -> {out_mp4.name}")
                continue

            prompt = _build_cohesive_prompt(cfg, sc)
            mot = (sc.get("motion_prompt") or "").strip()
            if mot:
                prompt = f"{prompt}. Motion: {mot}"

            print(f"[wan_t2v][shard {shard_index}/{shard_total}] {sp.stem} scene {idx:02d} ({w}x{h}, {num_frames}f @ {steps} steps)...")
            gen = torch.Generator(device="cpu").manual_seed(seed_base + idx)
            frames = pipe(
                prompt=prompt,
                negative_prompt=DEFAULT_NEGATIVE_PROMPT,
                width=w,
                height=h,
                num_frames=num_frames,
                num_inference_steps=steps,
                guidance_scale=5.0,
                generator=gen,
            ).frames[0]
            tmp_mp4 = out_mp4.with_suffix(".tmp.mp4")
            export_to_video(frames, str(tmp_mp4), fps=16)
            tmp_mp4.replace(out_mp4)
            print(f"[saved] {out_mp4}")
            if torch.cuda.is_available():
                torch.cuda.empty_cache()


def _check_existing(scripts: list[Path]) -> None:
    root_dir = Path.cwd()
    for sp in scripts:
        cfg = json.loads(sp.read_text(encoding="utf-8"))
        assets_dir = Path(cfg["assets_dir"])
        if not assets_dir.is_absolute():
            assets_dir = root_dir / assets_dir
        missing: list[str] = []
        for i, sc in enumerate(cfg["scenes"]):
            idx = sc.get("id", i + 1)
            vp = (assets_dir / sc["video"]) if sc.get("video") else None
            ip = (assets_dir / sc["image"]) if sc.get("image") else None
            if not (vp and vp.exists()) and not (ip and ip.exists()):
                missing.append(f"scene {idx:02d} ({sc.get('video') or sc.get('image')})")
        if missing:
            raise FileNotFoundError(
                f"{sp.name} missing local assets in {assets_dir}: " + ", ".join(missing)
            )
        print(f"[existing] OK: {sp.name} ({len(cfg['scenes'])} scenes verified)")


def main() -> int:
    parser = argparse.ArgumentParser(description="Local zero-API visual asset generator for VPS GPU.")
    parser.add_argument("script", nargs="?", help="Single story JSON path")
    parser.add_argument("--batch", help="Directory of *.json story scripts")
    parser.add_argument(
        "--mode",
        choices=["dreamshaper_3d", "sdxl_depthflow", "wan_t2v", "existing"],
        default="dreamshaper_3d",
        help="Generation mode (default: dreamshaper_3d)",
    )
    parser.add_argument(
        "--sd-model",
        default="Lykon/dreamshaper-xl-v2-turbo",
        help="HF Diffusers model for dreamshaper_3d mode (e.g. Lykon/dreamshaper-xl-v2-turbo or cagliostrolab/animagine-xl-3.1)",
    )
    parser.add_argument("--gpu", default="1", help="CUDA GPU index (default: 1)")
    parser.add_argument("--depthflow-bin", help="Path to depthflow CLI")
    parser.add_argument("--num-frames", type=int, default=41, help="Wan2.1 frames per clip")
    parser.add_argument("--steps", type=int, default=20, help="Wan2.1 inference steps")
    parser.add_argument("--seed", type=int, default=42000, help="Base seed")
    parser.add_argument("--shard-index", type=int, default=0, help="Worker shard index (0-based)")
    parser.add_argument("--shard-total", type=int, default=1, help="Total parallel GPU workers")
    args = parser.parse_args()

    _configure_cuda_env(args.gpu)
    scripts = _resolve_scripts(args.script, args.batch)

    if args.mode == "dreamshaper_3d":
        _run_dreamshaper_3d(
            scripts,
            sd_model=args.sd_model,
            depthflow_bin=args.depthflow_bin,
            seed_base=args.seed,
            shard_index=args.shard_index,
            shard_total=args.shard_total,
        )
    elif args.mode == "sdxl_depthflow":
        _run_sdxl_depthflow(
            scripts,
            depthflow_bin=args.depthflow_bin,
            seed_base=args.seed,
            shard_index=args.shard_index,
            shard_total=args.shard_total,
        )
    elif args.mode == "wan_t2v":
        _run_wan_t2v(
            scripts,
            num_frames=args.num_frames,
            steps=args.steps,
            seed_base=args.seed,
            shard_index=args.shard_index,
            shard_total=args.shard_total,
        )
    else:
        _check_existing(scripts)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
