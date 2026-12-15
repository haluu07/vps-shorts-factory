#!/usr/bin/env bash
set -euo pipefail

# One-command v5 Studio 3D Movie Engine on GPU VPS (default: EEVEE-Next fast + 6-7 min multi-voice horror)
# Usage:
#   ./run_3d_movie_pipeline.sh                                      # Render 6-7 min 16:9 3D horror movie
#   ASPECT_RATIO=9:16 ./run_3d_movie_pipeline.sh                    # Render vertical 9:16 for TikTok / Shorts / FB Reels
#   ./run_3d_movie_pipeline.sh scripts/my_3d_movie.json             # Render a specific 3D movie script
#   ./run_3d_movie_pipeline.sh --batch scripts/                     # Batch render all *_3d_movie.json scripts
#   BLENDER_ENGINE=CYCLES ./run_3d_movie_pipeline.sh                # Force Cycles OPTIX/CUDA ray-tracing
#   GPU_ID=0 ./run_3d_movie_pipeline.sh                             # Run on GPU 0 (RTX A4000)

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PIPELINE_DIR="$ROOT_DIR/shorts_pipeline"
GPU_ID="${GPU_ID:-1}"
BLENDER_ENGINE="${BLENDER_ENGINE:-EEVEE}"
SAMPLES="${SAMPLES:-16}"
ASPECT_RATIO="${ASPECT_RATIO:-}"
TTS_ENGINE="${TTS_ENGINE:-vieneu}"
REF_AUDIO="${REF_AUDIO:-}"

if [ -z "${HF_HOME:-}" ] && [ -d "/mnt/hdd2/qtech/hf_cache" ]; then
  export HF_HOME="/mnt/hdd2/qtech/hf_cache"
fi

export CUDA_DEVICE_ORDER=PCI_BUS_ID
export CUDA_VISIBLE_DEVICES="$GPU_ID"
export NVIDIA_DRIVER_CAPABILITIES="${NVIDIA_DRIVER_CAPABILITIES:-compute,graphics,utility}"

if [ ! -x "$ROOT_DIR/tools/blender/blender" ]; then
  echo "=== [0/2] Blender missing -> running setup_blender_vps.sh ==="
  GPU_ID="$GPU_ID" bash "$ROOT_DIR/setup_blender_vps.sh"
fi

if [ ! -x "$ROOT_DIR/venvs/shorts/bin/python" ] || [ ! -x "$ROOT_DIR/venvs/vieneu/bin/python" ]; then
  echo "=== [0/2] Python virtualenvs missing -> running bootstrap_vps.sh --minimal ==="
  bash "$ROOT_DIR/bootstrap_vps.sh" --minimal
fi

if command -v nvidia-smi >/dev/null 2>&1; then
  echo "=== Target GPU [$GPU_ID]: $(nvidia-smi --id="$GPU_ID" --query-gpu=name,memory.used,memory.free,memory.total --format=csv,noheader 2>/dev/null || true) ==="
fi

TARGET_ARGS=("scripts/movie_o_thi_tran_nay_6min_3d_movie.json")
if [ "$#" -gt 0 ]; then
  TARGET_ARGS=("$@")
fi

cd "$PIPELINE_DIR"
if [ -z "$REF_AUDIO" ] && [ -f "$PIPELINE_DIR/voices/narrator.wav" ]; then
  REF_AUDIO="$PIPELINE_DIR/voices/narrator.wav"
fi

"$ROOT_DIR/venvs/shorts/bin/python" -u run_3d_movie.py \
  "${TARGET_ARGS[@]}" \
  --blender-bin "$ROOT_DIR/tools/blender/blender" \
  --vieneu-python "$ROOT_DIR/venvs/vieneu/bin/python" \
  --engine "$BLENDER_ENGINE" \
  --samples "$SAMPLES" \
  --tts-engine "$TTS_ENGINE" \
  --gpu "$GPU_ID" \
  ${ASPECT_RATIO:+--aspect "$ASPECT_RATIO"} \
  ${REF_AUDIO:+--ref-audio "$REF_AUDIO"}

echo "=== 3D Movie Output ==="
ls -lh "$PIPELINE_DIR/output/"*.mp4 2>/dev/null || true
