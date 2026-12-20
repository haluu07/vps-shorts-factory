#!/usr/bin/env bash
set -euo pipefail

# Dedicated VPS Runner for "Tổ Dân Phố Số 9" Vietnamese Urban Chibi Shorts (9:16, ~3 min)
# Outputs cleanly into shorts_pipeline/output/urban_shorts_vn/ — isolated from horror movies.
# Uses a per-PID isolated TMPDIR so concurrent horror batch cleanups can never wipe our bundle.
#
# Usage:
#   GPU_ID=0 ./run_urban_short.sh scripts/urban_shorts/m1_ep03_bang_can_doi_404_ra_toa_9x16.json
#   GPU_ID=0 ./run_urban_short.sh scripts/urban_shorts/m1_ep02_banh_ve_tai_cau_truc_9x16.json
#   GPU_ID=0 ./run_urban_short.sh scripts/urban_shorts/m1_ep01_de_che_ca_map_9x16.json

SCRIPT_ARG="${1:-scripts/urban_shorts/m1_ep03_bang_can_doi_404_ra_toa_9x16.json}"
SCRIPT_ARG="${SCRIPT_ARG#shorts_pipeline/}"
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PIPELINE_DIR="$ROOT_DIR/shorts_pipeline"
GPU_ID="${GPU_ID:-0}"
TTS_ENGINE="${TTS_ENGINE:-vieneu}"
export REMOTION_CONCURRENCY="${REMOTION_CONCURRENCY:-2}"

if [ -z "${HF_HOME:-}" ] && [ -d "/mnt/hdd2/qtech/hf_cache" ]; then
  export HF_HOME="/mnt/hdd2/qtech/hf_cache"
fi

export CUDA_DEVICE_ORDER=PCI_BUS_ID
export CUDA_VISIBLE_DEVICES="$GPU_ID"
export TMPDIR="$ROOT_DIR/tools/.tmp_urban_$$"
mkdir -p "$TMPDIR"
trap 'rm -rf "$TMPDIR" 2>/dev/null || true' EXIT

export PATH="$ROOT_DIR/tools/node/bin:$PATH"
export REMOTION_CACHE="$ROOT_DIR/tools/.remotion_cache"

if [ ! -d "$ROOT_DIR/remotion_studio/node_modules/remotion" ]; then
  echo "=== [0/2] Remotion Studio missing -> running setup_remotion_vps.sh ==="
  bash "$ROOT_DIR/setup_remotion_vps.sh"
fi

if [ ! -x "$ROOT_DIR/venvs/shorts/bin/python" ] || [ ! -x "$ROOT_DIR/venvs/vieneu/bin/python" ]; then
  echo "=== [0/2] Python virtualenvs missing -> running bootstrap_vps.sh --minimal ==="
  bash "$ROOT_DIR/bootstrap_vps.sh" --minimal
fi

cd "$PIPELINE_DIR"
mkdir -p "$PIPELINE_DIR/output/urban_shorts_vn"

echo "================================================================="
echo "  TO DAN PHO SO 9 — URBAN CHIBI 9:16 SHORT (GPU=$GPU_ID | TTS=$TTS_ENGINE)"
echo "  Script: $SCRIPT_ARG"
echo "  Isolated TMPDIR: $TMPDIR"
echo "  Output dir: $PIPELINE_DIR/output/urban_shorts_vn/"
echo "================================================================="

"$ROOT_DIR/venvs/shorts/bin/python" -u run_2d_movie.py \
  "$SCRIPT_ARG" \
  --engine remotion \
  --tts-engine "$TTS_ENGINE" \
  --vieneu-python "$ROOT_DIR/venvs/vieneu/bin/python" \
  --gpu "$GPU_ID"

echo "=== DONE! Check $PIPELINE_DIR/output/urban_shorts_vn/ ==="
ls -lh "$PIPELINE_DIR/output/urban_shorts_vn/" 2>/dev/null || true
