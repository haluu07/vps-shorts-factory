#!/usr/bin/env bash
set -euo pipefail

# One-command v7 Hybrid 2D/2.5D Graphic-Novel Horror Studio (RTX A4000 AI BGs + 2D Cutout Characters + VieNeu-TTS)
# Usage:
#   ./run_2d_movie_pipeline.sh                                            # 9-11 min 16:9 horror movie (GPU 0 A4000)
#   ASPECT_RATIO=9:16 ./run_2d_movie_pipeline.sh                          # Vertical 9:16 for TikTok / Shorts / FB Reels
#   AI_BG=0 ./run_2d_movie_pipeline.sh                                    # Disable AI backgrounds (pure Canvas2D)
#   ./run_2d_movie_pipeline.sh --batch scripts/

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PIPELINE_DIR="$ROOT_DIR/shorts_pipeline"
GPU_ID="${GPU_ID:-0}"
AI_BG="${AI_BG:-0}"
ENGINE="${ENGINE:-canvas2d}"
BG_MODEL="${BG_MODEL:-Lykon/dreamshaper-8}"
ASPECT_RATIO="${ASPECT_RATIO:-}"
TTS_ENGINE="${TTS_ENGINE:-vieneu}"
REF_AUDIO="${REF_AUDIO:-}"
AUTO_SHORTS="${AUTO_SHORTS:-1}"
SHORT_MAX_SEC="${SHORT_MAX_SEC:-175}"

if [ -z "${HF_HOME:-}" ] && [ -d "/mnt/hdd2/qtech/hf_cache" ]; then
  export HF_HOME="/mnt/hdd2/qtech/hf_cache"
fi

export CUDA_DEVICE_ORDER=PCI_BUS_ID
export CUDA_VISIBLE_DEVICES="$GPU_ID"
export TMPDIR="$ROOT_DIR/tools/.tmp"
mkdir -p "$TMPDIR"
export PATH="$ROOT_DIR/tools/node/bin:$PATH"

if [ "$ENGINE" = "remotion" ]; then
  if [ ! -d "$ROOT_DIR/remotion_studio/node_modules/remotion" ]; then
    echo "=== [0/2] Remotion Studio missing -> running setup_remotion_vps.sh ==="
    bash "$ROOT_DIR/setup_remotion_vps.sh"
  fi
  export REMOTION_CACHE="$ROOT_DIR/tools/.remotion_cache"
elif [ ! -d "$ROOT_DIR/cutout_2d/node_modules/@napi-rs/canvas" ] || ! command -v node >/dev/null 2>&1; then
  echo "=== [0/2] Node / 2D canvas missing -> running setup_2d_vps.sh ==="
  bash "$ROOT_DIR/setup_2d_vps.sh"
fi

if [ ! -x "$ROOT_DIR/venvs/shorts/bin/python" ] || [ ! -x "$ROOT_DIR/venvs/vieneu/bin/python" ]; then
  echo "=== [0/2] Python virtualenvs missing -> running bootstrap_vps.sh --minimal ==="
  bash "$ROOT_DIR/bootstrap_vps.sh" --minimal
fi

BG_FLAGS=()
if [ "$AI_BG" = "1" ]; then
  if [ -x "$ROOT_DIR/venvs/wangp/bin/python" ]; then
    BG_FLAGS=(--generate-bg --bg-model "$BG_MODEL" --bg-python "$ROOT_DIR/venvs/wangp/bin/python")
  else
    echo "=== Note: venvs/wangp missing; falling back to built-in Canvas2D backgrounds ==="
  fi
fi

TARGET_ARGS=("scripts/movie_tram_gac_deo_suong_10min_2d_movie.json")
if [ "$#" -gt 0 ]; then
  TARGET_ARGS=("$@")
fi
if [ "${#TARGET_ARGS[@]}" -gt 0 ]; then
  TARGET_ARGS[0]="${TARGET_ARGS[0]#shorts_pipeline/}"
fi

cd "$PIPELINE_DIR"

SHORTS_FLAGS=()
if [ "$AUTO_SHORTS" = "1" ] && { [ -z "$ASPECT_RATIO" ] || [ "$ASPECT_RATIO" = "16:9" ]; }; then
  SHORTS_FLAGS=(--auto-shorts --short-max-sec "$SHORT_MAX_SEC")
fi

"$ROOT_DIR/venvs/shorts/bin/python" -u run_2d_movie.py \
  "${TARGET_ARGS[@]}" \
  --vieneu-python "$ROOT_DIR/venvs/vieneu/bin/python" \
  --tts-engine "$TTS_ENGINE" \
  --engine "$ENGINE" \
  --gpu "$GPU_ID" \
  "${BG_FLAGS[@]}" \
  "${SHORTS_FLAGS[@]}" \
  ${ASPECT_RATIO:+--aspect "$ASPECT_RATIO"} \
  ${REF_AUDIO:+--ref-audio "$REF_AUDIO"}

echo "=== 2D Movie Output ==="
ls -lh "$PIPELINE_DIR/output/"*.mp4 2>/dev/null || true
ls -lh "$PIPELINE_DIR/output/shorts_9x16/"*/*.mp4 2>/dev/null || true
