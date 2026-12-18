#!/usr/bin/env bash
set -euo pipefail

# One-command v6 2D/2.5D Vector Cutout Horror Movie Engine (@truyenkydi style)
# Usage:
#   ./run_2d_movie_pipeline.sh                                            # 6-7 min 16:9 folk horror movie
#   ASPECT_RATIO=9:16 ./run_2d_movie_pipeline.sh                          # Vertical 9:16 for TikTok / Shorts / FB Reels
#   ./run_2d_movie_pipeline.sh scripts/movie_phong_tro_cuoi_ngo_2d_movie.json
#   ./run_2d_movie_pipeline.sh --batch scripts/

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PIPELINE_DIR="$ROOT_DIR/shorts_pipeline"
GPU_ID="${GPU_ID:-1}"
ASPECT_RATIO="${ASPECT_RATIO:-}"
TTS_ENGINE="${TTS_ENGINE:-vieneu}"
REF_AUDIO="${REF_AUDIO:-}"

if [ -z "${HF_HOME:-}" ] && [ -d "/mnt/hdd2/qtech/hf_cache" ]; then
  export HF_HOME="/mnt/hdd2/qtech/hf_cache"
fi

export CUDA_DEVICE_ORDER=PCI_BUS_ID
export CUDA_VISIBLE_DEVICES="$GPU_ID"
export TMPDIR="$ROOT_DIR/tools/.tmp"
mkdir -p "$TMPDIR"
export PATH="$ROOT_DIR/tools/node/bin:$PATH"

if [ ! -d "$ROOT_DIR/cutout_2d/node_modules/@napi-rs/canvas" ] || ! command -v node >/dev/null 2>&1; then
  echo "=== [0/2] Node / 2D canvas missing -> running setup_2d_vps.sh ==="
  bash "$ROOT_DIR/setup_2d_vps.sh"
fi

if [ ! -x "$ROOT_DIR/venvs/shorts/bin/python" ] || [ ! -x "$ROOT_DIR/venvs/vieneu/bin/python" ]; then
  echo "=== [0/2] Python virtualenvs missing -> running bootstrap_vps.sh --minimal ==="
  bash "$ROOT_DIR/bootstrap_vps.sh" --minimal
fi

TARGET_ARGS=("scripts/movie_tram_gac_deo_suong_10min_2d_movie.json")
if [ "$#" -gt 0 ]; then
  TARGET_ARGS=("$@")
fi

cd "$PIPELINE_DIR"
if [ -z "$REF_AUDIO" ] && [ -f "$PIPELINE_DIR/voices/narrator.wav" ]; then
  REF_AUDIO="$PIPELINE_DIR/voices/narrator.wav"
fi

"$ROOT_DIR/venvs/shorts/bin/python" -u run_2d_movie.py   "${TARGET_ARGS[@]}"   --vieneu-python "$ROOT_DIR/venvs/vieneu/bin/python"   --tts-engine "$TTS_ENGINE"   --gpu "$GPU_ID"   ${ASPECT_RATIO:+--aspect "$ASPECT_RATIO"}   ${REF_AUDIO:+--ref-audio "$REF_AUDIO"}

echo "=== 2D Movie Output ==="
ls -lh "$PIPELINE_DIR/output/"*.mp4 2>/dev/null || true
