"""Headless ComfyUI batch clip generator for VPS Shorts pipelines.

Reads a story script JSON (with `visual_prompt` and `motion_prompt` per scene),
injects prompts into a ComfyUI API-format workflow JSON containing placeholders:
    {{POSITIVE_PROMPT}}, {{MOTION_PROMPT}}, {{SEED}}, {{OUTPUT_PREFIX}}
queues each scene via ComfyUI's local HTTP API (default http://127.0.0.1:8188),
and saves generated video/image files directly into the story's `assets_dir`.
"""

from __future__ import annotations

import argparse
import json
import sys
import time
import urllib.parse
from pathlib import Path
from typing import Any

import requests


def _inject_placeholders(template_text: str, mapping: dict[str, Any]) -> dict[str, Any]:
    out = template_text
    for key, val in mapping.items():
        if isinstance(val, int):
            # Support unquoted numeric placeholder "{{SEED}}" -> 12345 or quoted "{{SEED}}"
            out = out.replace(f'"{{{{{key}}}}}"', str(val))
        escaped = json.dumps(str(val), ensure_ascii=False)[1:-1]
        out = out.replace(f"{{{{{key}}}}}", escaped)
    return json.loads(out)


def _queue_and_wait(server: str, prompt_graph: dict[str, Any], timeout_sec: int = 900) -> dict[str, Any]:
    resp = requests.post(f"{server}/prompt", json={"prompt": prompt_graph}, timeout=30)
    resp.raise_for_status()
    prompt_id = resp.json()["prompt_id"]

    deadline = time.time() + timeout_sec
    while time.time() < deadline:
        hist = requests.get(f"{server}/history/{prompt_id}", timeout=30).json()
        if prompt_id in hist:
            return hist[prompt_id]
        time.sleep(2.5)
    raise TimeoutError(f"ComfyUI job {prompt_id} timed out after {timeout_sec}s")


def _download_first_output(server: str, history_entry: dict[str, Any], dest_dir: Path, stem: str) -> Path:
    outputs = history_entry.get("outputs", {})
    for _node_id, node_out in outputs.items():
        for bucket in ("gifs", "videos", "images"):
            items = node_out.get(bucket) or []
            if not items:
                continue
            item = items[0]
            filename = item["filename"]
            subfolder = item.get("subfolder", "")
            ftype = item.get("type", "output")
            qs = urllib.parse.urlencode({"filename": filename, "subfolder": subfolder, "type": ftype})
            r = requests.get(f"{server}/view?{qs}", timeout=120)
            r.raise_for_status()
            ext = Path(filename).suffix or ".mp4"
            out_path = dest_dir / f"{stem}{ext}"
            out_path.write_bytes(r.content)
            return out_path
    raise RuntimeError("No image/video outputs returned by ComfyUI workflow.")


def process_script(
    script_path: Path,
    workflow_path: Path,
    server: str,
    base_seed: int,
    timeout_sec: int,
) -> None:
    cfg = json.loads(script_path.read_text(encoding="utf-8"))
    template_text = workflow_path.read_text(encoding="utf-8")

    assets_dir = Path(cfg["assets_dir"])
    if not assets_dir.is_absolute():
        assets_dir = Path.cwd() / assets_dir
    assets_dir.mkdir(parents=True, exist_ok=True)

    for i, sc in enumerate(cfg["scenes"]):
        idx = sc.get("id", i + 1)
        target_name = sc.get("video") or sc.get("image") or f"clip_{idx:02d}.mp4"
        target_stem = Path(target_name).stem
        existing = assets_dir / target_name
        if existing.exists() and existing.stat().st_size > 10_000:
            print(f"[skip] Scene {idx:02d} already exists: {existing.name}")
            continue

        pos_prompt = sc.get("visual_prompt", "")
        mot_prompt = sc.get("motion_prompt", "")
        if not pos_prompt:
            print(f"[skip] Scene {idx:02d} has no visual_prompt")
            continue

        graph = _inject_placeholders(
            template_text,
            {
                "POSITIVE_PROMPT": pos_prompt,
                "MOTION_PROMPT": mot_prompt,
                "SEED": base_seed + idx,
                "OUTPUT_PREFIX": f"{script_path.stem}_{target_stem}",
            },
        )
        print(f"[queue] Scene {idx:02d} -> {target_name}")
        entry = _queue_and_wait(server.rstrip("/"), graph, timeout_sec=timeout_sec)
        saved = _download_first_output(server.rstrip("/"), entry, assets_dir, target_stem)
        print(f"[saved] {saved}")


def main() -> int:
    parser = argparse.ArgumentParser(description="Headless ComfyUI batch clip generator.")
    parser.add_argument("script", help="Story JSON file (e.g. scripts/shorts_o_thi_tran_nay_v2.json)")
    parser.add_argument("--workflow", required=True, help="ComfyUI API workflow JSON template")
    parser.add_argument("--server", default="http://127.0.0.1:8188", help="ComfyUI server URL")
    parser.add_argument("--seed", type=int, default=42000, help="Base seed")
    parser.add_argument("--timeout", type=int, default=900, help="Per-scene timeout in seconds")
    args = parser.parse_args()

    process_script(
        Path(args.script),
        Path(args.workflow),
        server=args.server,
        base_seed=args.seed,
        timeout_sec=args.timeout,
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
