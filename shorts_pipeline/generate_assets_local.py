"""Local zero-API visual asset generator tuned for NVIDIA RTX 2070 (8GB Turing FP16).

Modes:
  - wan_t2v        : Wan-AI/Wan2.1-T2V-1.3B-Diffusers (real animated MP4 per scene)
  - sdxl_depthflow : stabilityai/sdxl-turbo + optional DepthFlow 3D parallax MP4
  - existing       : Verify pre-existing local MP4/PNG clips in assets_dir
"""

from __future__ import annotations

import argparse
import json
import os
import shutil
import subprocess
import sys
from pathlib import Path
from typing import Any

NEGATIVE_PROMPT = (
    "text, watermark, subtitle, logo, UI, blurry, distorted anatomy, extra limbs, "
    "overexposed, flat lighting, static picture, low quality, jpeg artifacts"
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


def _scene_prompt(sc: dict[str, Any]) -> str:
    vis = (sc.get("visual_prompt") or "").strip()
    mot = (sc.get("motion_prompt") or "").strip()
    if vis and mot:
        return f"{vis} Motion: {mot}"
    return vis or mot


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

            prompt = _scene_prompt(sc)
            if not prompt:
                raise ValueError(f"{sp.name} scene {idx} missing visual_prompt/motion_prompt")

            print(f"[wan_t2v][shard {shard_index}/{shard_total}] {sp.stem} scene {idx:02d} ({w}x{h}, {num_frames}f @ {steps} steps)...")
            gen = torch.Generator(device="cpu").manual_seed(seed_base + idx)
            frames = pipe(
                prompt=prompt,
                negative_prompt=NEGATIVE_PROMPT,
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
    pipe = AutoPipelineForText2Image.from_pretrained(
        model_id, torch_dtype=torch.float16, variant="fp16"
    )
    pipe.enable_model_cpu_offload()

    df_bin = depthflow_bin or shutil.which("depthflow")
    root_dir = Path.cwd()

    for sp in scripts:
        cfg = json.loads(sp.read_text(encoding="utf-8"))
        aspect = cfg.get("aspect_ratio", "9:16")
        img_w, img_h = (768, 1344) if aspect == "9:16" else (1344, 768)
        out_w, out_h = (1080, 1920) if aspect == "9:16" else (1920, 1080)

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
                prompt = (sc.get("visual_prompt") or _scene_prompt(sc)).strip()
                if not prompt:
                    raise ValueError(f"{sp.name} scene {idx} missing visual_prompt")
                print(f"[sdxl][shard {shard_index}/{shard_total}] {sp.stem} scene {idx:02d} -> {out_img.name}")
                gen = torch.Generator(device="cpu").manual_seed(seed_base + idx)
                img = pipe(
                    prompt=prompt,
                    negative_prompt=NEGATIVE_PROMPT,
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
                if not (out_mp4.exists() and out_mp4.stat().st_size > 10_000):
                    print(f"[depthflow][shard {shard_index}/{shard_total}] {out_img.name} -> {out_mp4.name}")
                    tmp_mp4 = out_mp4.with_suffix(".tmp.mp4")
                    cmd = [
                        df_bin,
                        "main",
                        "--image",
                        str(out_img),
                        "--output",
                        str(tmp_mp4),
                        "--time",
                        "5.0",
                        "--fps",
                        "30",
                        "--width",
                        str(out_w),
                        "--height",
                        str(out_h),
                    ]
                    res = subprocess.run(cmd, check=False)
                    if res.returncode == 0 and tmp_mp4.exists() and tmp_mp4.stat().st_size > 10_000:
                        tmp_mp4.replace(out_mp4)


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
        choices=["wan_t2v", "sdxl_depthflow", "existing"],
        default="wan_t2v",
        help="Generation mode",
    )
    parser.add_argument("--gpu", default="1", help="CUDA GPU index (default: 1 for RTX 2070)")
    parser.add_argument("--depthflow-bin", help="Path to depthflow CLI")
    parser.add_argument("--num-frames", type=int, default=65, help="Wan2.1 frames per clip (default: 65)")
    parser.add_argument("--steps", type=int, default=28, help="Wan2.1 inference steps (default: 28)")
    parser.add_argument("--seed", type=int, default=42000, help="Base seed")
    parser.add_argument("--shard-index", type=int, default=0, help="Worker shard index (0-based)")
    parser.add_argument("--shard-total", type=int, default=1, help="Total parallel GPU workers")
    args = parser.parse_args()

    _configure_cuda_env(args.gpu)
    scripts = _resolve_scripts(args.script, args.batch)

    if args.mode == "wan_t2v":
        _run_wan_t2v(
            scripts,
            num_frames=args.num_frames,
            steps=args.steps,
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
    else:
        _check_existing(scripts)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
