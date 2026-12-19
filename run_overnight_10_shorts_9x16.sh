#!/usr/bin/env bash
set -euo pipefail

# Phase 2: Sequential Native 9:16 YouTube Shorts Generator for All 10 Movies
# Splits each movie into evenly balanced <=175s (~2m45s, <3 min YouTube Shorts limit) parts
# using Remotion's undistorted virtual-stage vertical camera (zero cropped actors/backdrops).
# Each movie is saved in its own subfolder under shorts_pipeline/output/shorts_9x16/<movie>/
# with separate MP4 files per part (part_01, part_02, ...).
#
# Usage:
#   GPU_ID=0 ./run_overnight_10_shorts_9x16.sh
#   SHORT_MAX_SEC=175 REMOTION_CONCURRENCY=2 GPU_ID=0 ./run_overnight_10_shorts_9x16.sh

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PIPELINE_DIR="$ROOT_DIR/shorts_pipeline"
GPU_ID="${GPU_ID:-0}"
export REMOTION_CONCURRENCY="${REMOTION_CONCURRENCY:-2}"
TTS_ENGINE="${TTS_ENGINE:-vieneu}"
SHORT_MAX_SEC="${SHORT_MAX_SEC:-175}"
SHORT_MIN_SEC="${SHORT_MIN_SEC:-90}"
FAIL_FAST="${FAIL_FAST:-0}"

if [ -z "${HF_HOME:-}" ] && [ -d "/mnt/hdd2/qtech/hf_cache" ]; then
  export HF_HOME="/mnt/hdd2/qtech/hf_cache"
fi

export CUDA_DEVICE_ORDER=PCI_BUS_ID
export CUDA_VISIBLE_DEVICES="$GPU_ID"
export TMPDIR="$ROOT_DIR/tools/.tmp"
mkdir -p "$TMPDIR"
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

SCRIPTS=(
  "scripts/movie_01_tram_can_18_tan_14min_2d_movie.json"
  "scripts/movie_02_tiem_giat_say_may_so_9_14min_2d_movie.json"
  "scripts/movie_03_ham_gui_xe_tang_b5_14min_2d_movie.json"
  "scripts/movie_04_kho_lanh_cuc_trang_14min_2d_movie.json"
  "scripts/movie_05_ho_boi_dem_lan_so_6_14min_2d_movie.json"
  "scripts/movie_06_rap_chieu_phim_hang_g_14min_2d_movie.json"
  "scripts/movie_07_xuong_manocanh_con_thu_13_14min_2d_movie.json"
  "scripts/movie_08_hai_dang_dao_da_den_14min_2d_movie.json"
  "scripts/movie_09_tiem_cat_toc_sau_0_gio_14min_2d_movie.json"
  "scripts/movie_10_ben_pha_dem_song_duc_14min_2d_movie.json"
)

cd "$PIPELINE_DIR"
mkdir -p "$PIPELINE_DIR/output/shorts_9x16"

OK_COUNT=0
FAIL_COUNT=0
FAILED_SCRIPTS=()
TOTAL=${#SCRIPTS[@]}
IDX=0

echo "================================================================="
echo "  PHASE 2: 9:16 YOUTUBE SHORTS BATCH (MAX=${SHORT_MAX_SEC}s | CONCURRENCY=$REMOTION_CONCURRENCY | GPU=$GPU_ID)"
echo "  Started: $(date '+%Y-%m-%d %H:%M:%S')"
echo "================================================================="

for REL_SCRIPT in "${SCRIPTS[@]}"; do
  IDX=$((IDX + 1))
  echo ""
  echo ">>> [SHORTS $IDX/$TOTAL] $REL_SCRIPT ($(date '+%H:%M:%S'))"

  if "$ROOT_DIR/venvs/shorts/bin/python" -u render_shorts_from_movie.py \
    "$REL_SCRIPT" \
    --max-sec "$SHORT_MAX_SEC" \
    --min-sec "$SHORT_MIN_SEC" \
    --vieneu-python "$ROOT_DIR/venvs/vieneu/bin/python" \
    --tts-engine "$TTS_ENGINE" \
    --gpu "$GPU_ID"; then
    OK_COUNT=$((OK_COUNT + 1))
  else
    echo "!!! Shorts batch failed for $REL_SCRIPT"
    FAIL_COUNT=$((FAIL_COUNT + 1))
    FAILED_SCRIPTS+=("$REL_SCRIPT")
    if [ "$FAIL_FAST" = "1" ]; then exit 1; fi
  fi

  pkill -f "chrome-headless-shell|remotion.*chromium" 2>/dev/null || true
  rm -rf "$TMPDIR"/remotion-* "$TMPDIR"/tmp* 2>/dev/null || true
  sync
  sleep 3
done

echo ""
echo "================================================================="
echo "  9:16 YOUTUBE SHORTS BATCH COMPLETE: $(date '+%Y-%m-%d %H:%M:%S')"
echo "  Movies processed: $OK_COUNT/$TOTAL | Failed: $FAIL_COUNT"
if [ "$FAIL_COUNT" -gt 0 ]; then
  echo "  Failed scripts: ${FAILED_SCRIPTS[*]}"
fi
echo "  Shorts folders in $PIPELINE_DIR/output/shorts_9x16/:"
ls -lh "$PIPELINE_DIR/output/shorts_9x16/" 2>/dev/null || true
echo "================================================================="
