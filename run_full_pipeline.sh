#!/usr/bin/env bash
set -euo pipefail

# One-command full pipeline on VPS GPU (default: GPU 1 = NVIDIA RTX 2070 8GB Turing)
# Usage:
#   ./run_full_pipeline.sh                                  # Full batch in scripts/ (wan_t2v + VieNeu-TTS + CapCut Shorts)
#   ./run_full_pipeline.sh scripts/my_story.json            # Single script
#   VISUAL_MODE=sdxl_depthflow ./run_full_pipeline.sh       # Fast 3D parallax mode (lighter VRAM)
#   VISUAL_MODE=existing ./run_full_pipeline.sh             # Use pre-existing Roblox clips in assets/
#   VISUAL_MODE=comfyui COMFY_WORKFLOW=wf.json ./run_full_pipeline.sh

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PIPELINE_DIR="$ROOT_DIR/shorts_pipeline"
GPU_ID="${GPU_ID:-1}"
VISUAL_MODE="${VISUAL_MODE:-wan_t2v}"
TTS_ENGINE="${TTS_ENGINE:-vieneu}"
WAN_FRAMES="${WAN_FRAMES:-65}"
WAN_STEPS="${WAN_STEPS:-28}"
REF_AUDIO="${REF_AUDIO:-}"

export CUDA_DEVICE_ORDER=PCI_BUS_ID
export CUDA_VISIBLE_DEVICES="$GPU_ID"
export PYTORCH_CUDA_ALLOC_CONF="expandable_segments:True"

# Auto-bootstrap if virtualenvs do not exist yet
if [ ! -x "$ROOT_DIR/venvs/shorts/bin/python" ] || { [ "$VISUAL_MODE" != "existing" ] && [ ! -x "$ROOT_DIR/venvs/wangp/bin/python" ]; }; then
  echo "=== [0/3] Virtualenvs missing -> running bootstrap_vps.sh ==="
  bash "$ROOT_DIR/bootstrap_vps.sh"
fi

if command -v nvidia-smi >/dev/null 2>&1; then
  GPU_INFO="$(nvidia-smi --id="$GPU_ID" --query-gpu=name,memory.used,memory.free,memory.total --format=csv,noheader 2>/dev/null || true)"
  echo "=== Target GPU [$GPU_ID]: $GPU_INFO ==="
  FREE_MB="$(nvidia-smi --id="$GPU_ID" --query-gpu=memory.free --format=csv,noheader,nounits 2>/dev/null | tr -d '[:space:]' || echo 0)"
  if [ "$VISUAL_MODE" = "wan_t2v" ] && [ -n "$FREE_MB" ] && [ "$FREE_MB" -lt 5000 ] 2>/dev/null; then
    echo "WARNING: Only ${FREE_MB} MiB free on GPU $GPU_ID. Wan2.1 sequential offload will run tightly; if OOM occurs, re-run with VISUAL_MODE=sdxl_depthflow."
  fi
fi

TARGET_ARGS=("--batch" "scripts/")
if [ "$#" -gt 0 ]; then
  TARGET_ARGS=("$@")
fi

cd "$PIPELINE_DIR"

echo "=== [1/3] Stage 1: Visual Assets (mode=$VISUAL_MODE, GPU=$GPU_ID) ==="
DF_BIN="$ROOT_DIR/venvs/depthflow/bin/depthflow"
if [ ! -x "$DF_BIN" ]; then
  DF_BIN=""
fi

if [ "$VISUAL_MODE" = "wan_t2v" ] || [ "$VISUAL_MODE" = "sdxl_depthflow" ]; then
  "$ROOT_DIR/venvs/wangp/bin/python" generate_assets_local.py \
    "${TARGET_ARGS[@]}" \
    --mode "$VISUAL_MODE" \
    --gpu "$GPU_ID" \
    --num-frames "$WAN_FRAMES" \
    --steps "$WAN_STEPS" \
    ${DF_BIN:+--depthflow-bin "$DF_BIN"}
elif [ "$VISUAL_MODE" = "comfyui" ]; then
  if [ -z "${COMFY_WORKFLOW:-}" ] || [ ! -f "$COMFY_WORKFLOW" ]; then
    echo "ERROR: VISUAL_MODE=comfyui requires COMFY_WORKFLOW=<path/to/workflow_api.json>" >&2
    exit 1
  fi
  COMFY_PID=""
  cleanup_comfy() {
    if [ -n "$COMFY_PID" ] && kill -0 "$COMFY_PID" >/dev/null 2>&1; then
      kill "$COMFY_PID" >/dev/null 2>&1 || true
      wait "$COMFY_PID" >/dev/null 2>&1 || true
    fi
  }
  trap cleanup_comfy EXIT

  "$ROOT_DIR/venvs/comfyui/bin/python" "$ROOT_DIR/repos/ComfyUI/main.py" \
    --lowvram --force-fp16 --use-pytorch-cross-attention \
    --listen 127.0.0.1 --port 8188 >/tmp/comfyui_gpu${GPU_ID}.log 2>&1 &
  COMFY_PID=$!

  echo "Waiting for ComfyUI API on 127.0.0.1:8188..."
  for _ in $(seq 1 60); do
    if curl -fsS http://127.0.0.1:8188/system_stats >/dev/null 2>&1; then
      break
    fi
    sleep 2
  done

  if [ "$#" -gt 0 ]; then
    for sp in "$@"; do
      "$ROOT_DIR/venvs/shorts/bin/python" generate_clips_comfyui.py "$sp" --workflow "$COMFY_WORKFLOW"
    done
  else
    for sp in scripts/*.json; do
      "$ROOT_DIR/venvs/shorts/bin/python" generate_clips_comfyui.py "$sp" --workflow "$COMFY_WORKFLOW"
    done
  fi
  cleanup_comfy
  trap - EXIT
elif [ "$VISUAL_MODE" = "existing" ]; then
  "$ROOT_DIR/venvs/shorts/bin/python" generate_assets_local.py "${TARGET_ARGS[@]}" --mode existing --gpu "$GPU_ID"
else
  echo "Unknown VISUAL_MODE: $VISUAL_MODE (expected wan_t2v | sdxl_depthflow | comfyui | existing)" >&2
  exit 1
fi

echo "=== [2/3] Stage 2 & 3: Voiceover ($TTS_ENGINE) + Audio Mix + CapCut Captions + Render ==="
if [ -z "$REF_AUDIO" ] && [ -f "$PIPELINE_DIR/voices/narrator.wav" ]; then
  REF_AUDIO="$PIPELINE_DIR/voices/narrator.wav"
  echo "Detected narrator voice sample: $REF_AUDIO"
fi

"$ROOT_DIR/venvs/shorts/bin/python" generate_shorts.py \
  "${TARGET_ARGS[@]}" \
  --gpu "$GPU_ID" \
  --tts-engine "$TTS_ENGINE" \
  --vieneu-python "$ROOT_DIR/venvs/vieneu/bin/python" \
  ${DF_BIN:+--depthflow-bin "$DF_BIN"} \
  ${REF_AUDIO:+--ref-audio "$REF_AUDIO"}

echo "=== [3/3] Pipeline Finished! Output Shorts ==="
ls -lh "$PIPELINE_DIR/output/"*.mp4 2>/dev/null || true
