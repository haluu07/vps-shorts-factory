#!/usr/bin/env bash
set -euo pipefail

# Dual-GPU parallel full pipeline (GPU 0 RTX A4000 + GPU 1 RTX 2070 SUPER)
# Usage:
#   ./run_dual_gpu_pipeline.sh                                  # Default: dreamshaper_3d parallel (~1-2 min/video)
#   VISUAL_MODE=wan_t2v ./run_dual_gpu_pipeline.sh              # Wan2.1 parallel
#   ./run_dual_gpu_pipeline.sh scripts/my_story.json            # Single script on both GPUs

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PIPELINE_DIR="$ROOT_DIR/shorts_pipeline"
GPU_A="${GPU_A:-0}"
GPU_B="${GPU_B:-1}"
VISUAL_MODE="${VISUAL_MODE:-dreamshaper_3d}"
SD_MODEL="${SD_MODEL:-Lykon/dreamshaper-xl-v2-turbo}"
TTS_ENGINE="${TTS_ENGINE:-vieneu}"
WAN_FRAMES="${WAN_FRAMES:-41}"
WAN_STEPS="${WAN_STEPS:-20}"
REF_AUDIO="${REF_AUDIO:-}"

if [ -z "${HF_HOME:-}" ] && [ -d "/mnt/hdd2/qtech/hf_cache" ]; then
  export HF_HOME="/mnt/hdd2/qtech/hf_cache"
  echo "=== Using HF_HOME=$HF_HOME ==="
fi

export CUDA_DEVICE_ORDER=PCI_BUS_ID
export PYTORCH_CUDA_ALLOC_CONF="expandable_segments:True"

if [ ! -x "$ROOT_DIR/venvs/shorts/bin/python" ] || { [ "$VISUAL_MODE" != "existing" ] && [ ! -x "$ROOT_DIR/venvs/wangp/bin/python" ]; }; then
  echo "=== [0/3] Virtualenvs missing -> running bootstrap_vps.sh ==="
  bash "$ROOT_DIR/bootstrap_vps.sh"
fi

if command -v nvidia-smi >/dev/null 2>&1; then
  echo "=== GPU Status ==="
  nvidia-smi --query-gpu=index,name,memory.used,memory.free,memory.total --format=csv,noheader || true
fi
free -h | sed -n '1,2p' || true

TARGET_ARGS=("--batch" "scripts/")
if [ "$#" -gt 0 ]; then
  TARGET_ARGS=("$@")
fi

cd "$PIPELINE_DIR"

DF_BIN="$ROOT_DIR/venvs/depthflow/bin/depthflow"
if [ ! -x "$DF_BIN" ]; then
  DF_BIN=""
fi

if [ "$VISUAL_MODE" = "dreamshaper_3d" ] || [ "$VISUAL_MODE" = "sdxl_depthflow" ] || [ "$VISUAL_MODE" = "wan_t2v" ]; then
  echo "=== [1/3] Stage 1: Dual-GPU Parallel Visuals (mode=$VISUAL_MODE, GPU $GPU_A + GPU $GPU_B) ==="
  PID_A=""
  PID_B=""
  cleanup_workers() {
    for p in "$PID_A" "$PID_B"; do
      if [ -n "$p" ] && kill -0 "$p" >/dev/null 2>&1; then
        kill "$p" >/dev/null 2>&1 || true
      fi
    done
  }
  trap cleanup_workers EXIT INT TERM

  CUDA_VISIBLE_DEVICES="$GPU_A" "$ROOT_DIR/venvs/wangp/bin/python" -u generate_assets_local.py \
    "${TARGET_ARGS[@]}" \
    --mode "$VISUAL_MODE" \
    --sd-model "$SD_MODEL" \
    --gpu "$GPU_A" \
    --num-frames "$WAN_FRAMES" \
    --steps "$WAN_STEPS" \
    --shard-index 0 \
    --shard-total 2 \
    ${DF_BIN:+--depthflow-bin "$DF_BIN"} \
    > >(awk -v tag="[GPU${GPU_A}] " '{print tag $0; fflush()}') 2>&1 &
  PID_A=$!

  CUDA_VISIBLE_DEVICES="$GPU_B" "$ROOT_DIR/venvs/wangp/bin/python" -u generate_assets_local.py \
    "${TARGET_ARGS[@]}" \
    --mode "$VISUAL_MODE" \
    --sd-model "$SD_MODEL" \
    --gpu "$GPU_B" \
    --num-frames "$WAN_FRAMES" \
    --steps "$WAN_STEPS" \
    --shard-index 1 \
    --shard-total 2 \
    ${DF_BIN:+--depthflow-bin "$DF_BIN"} \
    > >(awk -v tag="[GPU${GPU_B}] " '{print tag $0; fflush()}') 2>&1 &
  PID_B=$!

  RC_A=0
  RC_B=0
  wait "$PID_A" || RC_A=$?
  wait "$PID_B" || RC_B=$?
  trap - EXIT INT TERM

  if [ "$RC_A" -ne 0 ] || [ "$RC_B" -ne 0 ]; then
    echo "ERROR: Dual-GPU visual worker failed (GPU $GPU_A exit=$RC_A, GPU $GPU_B exit=$RC_B)." >&2
    exit 1
  fi
elif [ "$VISUAL_MODE" = "existing" ]; then
  "$ROOT_DIR/venvs/shorts/bin/python" generate_assets_local.py "${TARGET_ARGS[@]}" --mode existing --gpu "$GPU_B"
else
  echo "ERROR: Dual-GPU runner supports dreamshaper_3d, sdxl_depthflow, wan_t2v, or existing." >&2
  exit 1
fi

echo "=== [2/3] Stage 2 & 3: Multi-Voice ($TTS_ENGINE) + Audio Mix + Pro Cuts + CapCut Captions ==="
if [ -z "$REF_AUDIO" ] && [ -f "$PIPELINE_DIR/voices/narrator.wav" ]; then
  REF_AUDIO="$PIPELINE_DIR/voices/narrator.wav"
fi

"$ROOT_DIR/venvs/shorts/bin/python" -u generate_shorts.py \
  "${TARGET_ARGS[@]}" \
  --gpu "$GPU_B" \
  --tts-engine "$TTS_ENGINE" \
  --vieneu-python "$ROOT_DIR/venvs/vieneu/bin/python" \
  ${DF_BIN:+--depthflow-bin "$DF_BIN"} \
  ${REF_AUDIO:+--ref-audio "$REF_AUDIO"}

echo "=== [3/3] Dual-GPU Pipeline Finished! Output Shorts ==="
ls -lh "$PIPELINE_DIR/output/"*.mp4 2>/dev/null || true
