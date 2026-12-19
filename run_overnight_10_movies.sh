#!/usr/bin/env bash
set -euo pipefail

# Sequential Overnight Batch Generator for 10 Unique 12-15 min 2D Horror Movies
# Strictly excludes watchtower (tram gac) & railway (chuyen tau) episodes.
# Renders ONE movie at a time, frees RAM/VRAM, and cleans intermediate build/<slug>/ folders
# after verifying the finished MP4 so overnight unattended VPS runs do not hit OOM or ENOSPC.
#
# Usage:
#   GPU_ID=0 ./run_overnight_10_movies.sh
#   ASPECT_RATIO=9:16 GPU_ID=0 ./run_overnight_10_movies.sh
#   CLEAN_BUILD=0 ./run_overnight_10_movies.sh   # keep build artifacts

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PIPELINE_DIR="$ROOT_DIR/shorts_pipeline"
GPU_ID="${GPU_ID:-0}"
AI_BG="${AI_BG:-0}"
ENGINE="${ENGINE:-remotion}"
export REMOTION_CONCURRENCY="${REMOTION_CONCURRENCY:-2}"
BG_MODEL="${BG_MODEL:-Lykon/dreamshaper-8}"
ASPECT_RATIO="${ASPECT_RATIO:-16:9}"
TTS_ENGINE="${TTS_ENGINE:-vieneu}"
CLEAN_BUILD="${CLEAN_BUILD:-1}"
FAIL_FAST="${FAIL_FAST:-0}"
GEN_SHORTS="${GEN_SHORTS:-1}"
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

ASPECT_SUFFIX="16x9"
if [ "$ASPECT_RATIO" = "9:16" ]; then
  ASPECT_SUFFIX="9x16"
fi

cd "$PIPELINE_DIR"
mkdir -p "$PIPELINE_DIR/output"

OK_COUNT=0
SKIP_COUNT=0
FAIL_COUNT=0
FAILED_SCRIPTS=()
TOTAL=${#SCRIPTS[@]}
IDX=0

echo "================================================================="
echo "  OVERNIGHT 10-MOVIE SEQUENTIAL BATCH (ENGINE=$ENGINE | CONCURRENCY=$REMOTION_CONCURRENCY | GPU=$GPU_ID | ASPECT=$ASPECT_RATIO)"
echo "  Started: $(date '+%Y-%m-%d %H:%M:%S')"
echo "================================================================="

for REL_SCRIPT in "${SCRIPTS[@]}"; do
  IDX=$((IDX + 1))
  BASENAME="$(basename "$REL_SCRIPT" .json)"
  SLUG="${BASENAME}_${ASPECT_SUFFIX}"
  OUT_MP4="$("$ROOT_DIR/venvs/shorts/bin/python" -c "import json, pathlib, sys; p=pathlib.Path(json.load(open(sys.argv[1], encoding='utf-8'))['output_file']); p=p.with_stem(p.stem+'_'+sys.argv[2]); print(p if p.is_absolute() else (pathlib.Path.cwd()/p))" "$PIPELINE_DIR/$REL_SCRIPT" "$ASPECT_SUFFIX")"
  BUILD_DIR="$PIPELINE_DIR/build/${SLUG}"

  echo ""
  echo ">>> [$IDX/$TOTAL] $REL_SCRIPT ($(date '+%H:%M:%S'))"

  if [ ! -f "$PIPELINE_DIR/$REL_SCRIPT" ]; then
    echo "!!! Missing script file: $PIPELINE_DIR/$REL_SCRIPT"
    FAIL_COUNT=$((FAIL_COUNT + 1))
    FAILED_SCRIPTS+=("$REL_SCRIPT (missing)")
    if [ "$FAIL_FAST" = "1" ]; then exit 1; fi
    continue
  fi

  # Resume-safe check: skip if finished MP4 exists and > 5MB
  if [ -f "$OUT_MP4" ]; then
    FILE_BYTES=$(stat -c%s "$OUT_MP4" 2>/dev/null || wc -c < "$OUT_MP4")
    if [ "${FILE_BYTES:-0}" -gt 5242880 ]; then
      echo "=== Skipping [$IDX/$TOTAL]: valid output already exists ($(du -h "$OUT_MP4" | cut -f1)) ==="
      SKIP_COUNT=$((SKIP_COUNT + 1))
      continue
    fi
  fi

  # 1. Pre-render strict QA validation
  if ! "$ROOT_DIR/venvs/shorts/bin/python" validate_2d_movie.py "$REL_SCRIPT" --strict; then
    echo "!!! Strict QA validation failed for $REL_SCRIPT"
    FAIL_COUNT=$((FAIL_COUNT + 1))
    FAILED_SCRIPTS+=("$REL_SCRIPT (qa)")
    if [ "$FAIL_FAST" = "1" ]; then exit 1; fi
    continue
  fi

  # 2. Sequential single-movie render (skip thumbnail gen; film first)
  if "$ROOT_DIR/venvs/shorts/bin/python" -u run_2d_movie.py \
    "$REL_SCRIPT" \
    --vieneu-python "$ROOT_DIR/venvs/vieneu/bin/python" \
    --tts-engine "$TTS_ENGINE" \
    --engine "$ENGINE" \
    --aspect "$ASPECT_RATIO" \
    --gpu "$GPU_ID" \
    "${BG_FLAGS[@]}"; then

    if [ -f "$OUT_MP4" ]; then
      FILE_BYTES=$(stat -c%s "$OUT_MP4" 2>/dev/null || wc -c < "$OUT_MP4")
      if [ "${FILE_BYTES:-0}" -gt 5242880 ]; then
        if command -v ffprobe >/dev/null 2>&1; then
          DUR=$(ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "$OUT_MP4" 2>/dev/null || echo "?")
          echo "=== Verified [$IDX/$TOTAL]: $OUT_MP4 (${DUR}s, $(du -h "$OUT_MP4" | cut -f1)) ==="
        else
          echo "=== Verified [$IDX/$TOTAL]: $OUT_MP4 ($(du -h "$OUT_MP4" | cut -f1)) ==="
        fi
        OK_COUNT=$((OK_COUNT + 1))
        if [ "$CLEAN_BUILD" = "1" ] && [ -d "$BUILD_DIR" ]; then
          rm -rf "$BUILD_DIR"
          echo "=== Cleaned intermediate build dir: $BUILD_DIR ==="
        fi
      else
        echo "!!! Output MP4 too small ($OUT_MP4: ${FILE_BYTES}B)"
        FAIL_COUNT=$((FAIL_COUNT + 1))
        FAILED_SCRIPTS+=("$REL_SCRIPT (small_mp4)")
      fi
    else
      echo "!!! Expected MP4 not created: $OUT_MP4"
      FAIL_COUNT=$((FAIL_COUNT + 1))
      FAILED_SCRIPTS+=("$REL_SCRIPT (no_mp4)")
    fi
  else
    echo "!!! Render failed for $REL_SCRIPT"
    FAIL_COUNT=$((FAIL_COUNT + 1))
    FAILED_SCRIPTS+=("$REL_SCRIPT (render)")
    if [ "$FAIL_FAST" = "1" ]; then exit 1; fi
  fi

  # 3. Ensure stray Chromium/Node/TMP cleanup and cool-down between runs
  pkill -f "chrome-headless-shell|remotion.*chromium" 2>/dev/null || true
  rm -rf "$TMPDIR"/remotion-* "$TMPDIR"/tmp* 2>/dev/null || true
  sync
  sleep 3
done

echo ""
echo "================================================================="
echo "  OVERNIGHT BATCH COMPLETE: $(date '+%Y-%m-%d %H:%M:%S')"
echo "  Rendered: $OK_COUNT | Skipped (already done): $SKIP_COUNT | Failed: $FAIL_COUNT"
if [ "$FAIL_COUNT" -gt 0 ]; then
  echo "  Failed scripts: ${FAILED_SCRIPTS[*]}"
fi
echo "  Outputs in $PIPELINE_DIR/output/:"
ls -lh "$PIPELINE_DIR/output/"*.mp4 2>/dev/null || true
echo "================================================================="

if [ "$GEN_SHORTS" = "1" ] && [ "$ASPECT_RATIO" = "16:9" ]; then
  echo ""
  echo "=== Phase 1 complete -> starting Phase 2 (9:16 YouTube Shorts per movie) ==="
  GPU_ID="$GPU_ID" REMOTION_CONCURRENCY="$REMOTION_CONCURRENCY" TTS_ENGINE="$TTS_ENGINE" SHORT_MAX_SEC="$SHORT_MAX_SEC" FAIL_FAST="$FAIL_FAST" \
    bash "$ROOT_DIR/run_overnight_10_shorts_9x16.sh"
fi
