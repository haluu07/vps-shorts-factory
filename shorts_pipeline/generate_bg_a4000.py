"""RTX A4000 / Auto-GPU Per-Scene 2D Graphic-Novel Background Generator (v7 Hybrid Studio).

Generates one cohesive, story-exact empty 2D background illustration per scene using local
diffusers (default: Lykon/dreamshaper-8 fp16 on CUDA) so every scene matches the narrative beat
with zero character distortion and zero scene repetition. Automatically picks the GPU with the
most free VRAM if the requested GPU is busy, and drops cleanly to CPU offload under low VRAM.
"""

from __future__ import annotations

import argparse
import json
import os
import shutil
import subprocess
from pathlib import Path

STYLE_PREFIX = (
    "dark moody 2D graphic novel background illustration, stylized Vietnamese comic noir art, "
    "hand-drawn ink lines, atmospheric volumetric night lighting, cinematic depth, "
    "empty scene, no people, no humans, no characters"
)

NEGATIVE_PROMPT = (
    "person, human, man, woman, face, character, figure, crowd, silhouette of person, "
    "text, watermark, subtitle, logo, UI, blurry, photorealistic photo, bright daylight, cheerful, cartoon 3d"
)


def _check_free_gb(path: Path) -> float:
    probe = path if path.exists() else path.parent
    while not probe.exists() and probe != probe.parent:
        probe = probe.parent
    usage = shutil.disk_usage(probe)
    return usage.free / (1024.0 ** 3)


def _model_is_cached(model_id: str, hf_home: Path) -> bool:
    slug = "models--" + model_id.replace("/", "--")
    hub_dir = hf_home / "hub" / slug
    return hub_dir.exists() and any(hub_dir.rglob("*.safetensors"))


def _pick_best_gpu(preferred_gpu: int) -> tuple[int, int]:
    """Query nvidia-smi and pick the GPU with most free VRAM if preferred_gpu has < 3500 MiB free."""
    try:
        out = subprocess.check_output(
            ["nvidia-smi", "--query-gpu=index,memory.free", "--format=csv,noheader,nounits"],
            text=True,
            stderr=subprocess.DEVNULL,
        )
        gpus: list[tuple[int, int]] = []
        for line in out.strip().splitlines():
            parts = [p.strip() for p in line.split(",")]
            if len(parts) == 2 and parts[0].isdigit() and parts[1].isdigit():
                gpus.append((int(parts[0]), int(parts[1])))
        if not gpus:
            return preferred_gpu, 8192
        pref_free = dict(gpus).get(preferred_gpu, 0)
        if pref_free >= 3500:
            return preferred_gpu, pref_free
        best_gpu, best_free = max(gpus, key=lambda kv: kv[1])
        if best_free > pref_free and best_gpu != preferred_gpu:
            print(
                f"[bg_a4000] GPU {preferred_gpu} has only {pref_free} MiB free -> "
                f"auto-switching to GPU {best_gpu} ({best_free} MiB free)."
            )
            return best_gpu, best_free
        return preferred_gpu, pref_free
    except Exception:
        return preferred_gpu, 8192


def main() -> int:
    parser = argparse.ArgumentParser(description="Generate per-scene 2D backgrounds on VPS GPU.")
    parser.add_argument("--script", required=True, help="Path to 2D movie JSON script")
    parser.add_argument("--out-dir", required=True, help="Directory to save bg_sXX.png files")
    parser.add_argument("--aspect", choices=["16:9", "9:16"], default="16:9")
    parser.add_argument("--gpu", type=int, default=0)
    parser.add_argument("--model", default="Lykon/dreamshaper-8")
    parser.add_argument("--steps", type=int, default=18)
    args = parser.parse_args()

    script_path = Path(args.script).resolve()
    out_dir = Path(args.out_dir).resolve()
    out_dir.mkdir(parents=True, exist_ok=True)

    cfg = json.loads(script_path.read_text(encoding="utf-8"))
    scenes = cfg.get("scenes", [])
    width, height = (960, 544) if args.aspect == "16:9" else (544, 960)

    pending: list[tuple[int, str, Path]] = []
    for idx, sc in enumerate(scenes, start=1):
        sid = int(sc.get("id", idx))
        bg_prompt = (sc.get("bg_prompt") or "").strip()
        if not bg_prompt:
            continue
        out_png = out_dir / f"bg_s{sid:02d}.png"
        if out_png.exists() and out_png.stat().st_size > 20_000:
            continue
        pending.append((sid, bg_prompt, out_png))

    if not pending:
        print(f"[bg_a4000] All {len(scenes)} scene backgrounds already cached in {out_dir}")
        return 0

    hf_home = Path(os.environ.get("HF_HOME", str(Path.home() / ".cache" / "huggingface")))
    if not _model_is_cached(args.model, hf_home):
        free_hf = _check_free_gb(hf_home)
        free_out = _check_free_gb(out_dir)
        if free_hf < 3.0 or free_out < 0.5:
            print(
                f"[bg_a4000] WARNING: Low disk space (hf={free_hf:.2f}GB, out={free_out:.2f}GB) "
                f"and {args.model} not cached; skipping AI backgrounds (falling back to Canvas2D)."
            )
            return 0

    chosen_gpu, free_mib = _pick_best_gpu(args.gpu)
    os.environ["CUDA_DEVICE_ORDER"] = "PCI_BUS_ID"
    os.environ["CUDA_VISIBLE_DEVICES"] = str(chosen_gpu)
    os.environ.setdefault("PYTORCH_CUDA_ALLOC_CONF", "expandable_segments:True")

    import torch
    from diffusers import AutoPipelineForText2Image, DPMSolverMultistepScheduler, StableDiffusionPipeline

    has_cuda = torch.cuda.is_available()
    dtype = torch.float16 if has_cuda else torch.float32
    print(f"[bg_a4000] Loading {args.model} (target GPU {chosen_gpu}, {free_mib} MiB free) for {len(pending)} scenes...")

    if "xl" in args.model.lower():
        pipe = AutoPipelineForText2Image.from_pretrained(
            args.model,
            torch_dtype=dtype,
            use_safetensors=True,
        )
    else:
        pipe = StableDiffusionPipeline.from_pretrained(
            args.model,
            torch_dtype=dtype,
            use_safetensors=True,
            safety_checker=None,
            requires_safety_checker=False,
        )
    try:
        pipe.scheduler = DPMSolverMultistepScheduler.from_config(
            pipe.scheduler.config,
            use_karras_sigmas=True,
        )
    except Exception:
        pass

    for slicer in ("enable_attention_slicing", "enable_vae_slicing"):
        try:
            getattr(pipe, slicer)()
        except Exception:
            pass

    offload_mode = False
    if has_cuda and free_mib >= 4500:
        try:
            pipe = pipe.to("cuda")
        except torch.cuda.OutOfMemoryError:
            torch.cuda.empty_cache()
            pipe.enable_model_cpu_offload()
            offload_mode = True
    elif has_cuda:
        print(f"[bg_a4000] Low VRAM ({free_mib} MiB) -> enabling model CPU offload (~1.5 GiB VRAM).")
        pipe.enable_model_cpu_offload()
        offload_mode = True

    gen_device = "cpu" if (offload_mode or not has_cuda) else "cuda"

    for idx, (sid, prompt_body, out_png) in enumerate(pending, start=1):
        full_prompt = f"{STYLE_PREFIX}, {prompt_body}"
        gen = torch.Generator(device=gen_device).manual_seed(4200 + sid * 17)
        print(f"[bg_a4000] ({idx}/{len(pending)}) Scene {sid:02d} -> {out_png.name}")
        try:
            res = pipe(
                prompt=full_prompt,
                negative_prompt=NEGATIVE_PROMPT,
                width=width,
                height=height,
                num_inference_steps=args.steps,
                guidance_scale=7.0,
                generator=gen,
            )
        except torch.cuda.OutOfMemoryError:
            print("[bg_a4000] CUDA OOM during inference -> switching to sequential CPU offload & retrying...")
            torch.cuda.empty_cache()
            pipe.enable_sequential_cpu_offload()
            gen_device = "cpu"
            gen = torch.Generator(device="cpu").manual_seed(4200 + sid * 17)
            res = pipe(
                prompt=full_prompt,
                negative_prompt=NEGATIVE_PROMPT,
                width=width,
                height=height,
                num_inference_steps=args.steps,
                guidance_scale=7.0,
                generator=gen,
            )
        res.images[0].save(str(out_png), format="PNG")

    print(f"[bg_a4000] Generated {len(pending)} scene backgrounds -> {out_dir}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
