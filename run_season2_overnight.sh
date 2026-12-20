#!/usr/bin/env bash
set -euo pipefail

# Season 2 — Diverse Horror Sequential Overnight Factory (6 Radically Different Sub-Genres)
# Renders ONE movie at a time into a SINGLE UNIFIED FOLDER per movie:
#   shorts_pipeline/output/season2/<movie_slug>/
#     ├── full_16x9.mp4            (1920x1080 YouTube Long-form ~12-15 min)
#     ├── short_part_01_9x16.mp4   (1080x1920 pixel-perfect YouTube Short <= 3 min)
#     ├── short_part_02_9x16.mp4
#     ├── ...
#     └── shorts_manifest.json
#
# Frees RAM, VRAM, build/ intermediates, and _shorts_cache after EACH movie completes!
#
# Usage:
#   GPU_ID=0 REMOTION_CONCURRENCY=2 ./run_season2_overnight.sh
#   GEN_SHORTS=0 GPU_ID=0 ./run_season2_overnight.sh   # render 16:9 movies only

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PIPELINE_DIR="$ROOT_DIR/shorts_pipeline"
GPU_ID="${GPU_ID:-0}"
ENGINE="${ENGINE:-remotion}"
export REMOTION_CONCURRENCY="${REMOTION_CONCURRENCY:-2}"
TTS_ENGINE="${TTS_ENGINE:-vieneu}"
CLEAN_BUILD="${CLEAN_BUILD:-1}"
FAIL_FAST="${FAIL_FAST:-0}"
GEN_SHORTS="${GEN_SHORTS:-1}"
SHORT_MAX_SEC="${SHORT_MAX_SEC:-175}"
SHORT_MIN_SEC="${SHORT_MIN_SEC:-90}"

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
fi

if [ ! -x "$ROOT_DIR/venvs/shorts/bin/python" ] || [ ! -x "$ROOT_DIR/venvs/vieneu/bin/python" ]; then
  echo "=== [0/2] Python virtualenvs missing -> running bootstrap_vps.sh --minimal ==="
  bash "$ROOT_DIR/bootstrap_vps.sh" --minimal
fi

SCRIPTS=(
  "scripts/season2/s2_01_dich_xac_song_chung_cu_c9_2d_movie.json"
  "scripts/season2/s2_02_lop_hoc_dem_truong_noi_tru_2d_movie.json"
  "scripts/season2/s2_03_phong_tuc_dam_cuoi_lang_go_2d_movie.json"
  "scripts/season2/s2_04_ke_gia_dang_trong_nha_go_2d_movie.json"
  "scripts/season2/s2_05_livestream_biet_thu_so_19_2d_movie.json"
  "scripts/season2/s2_06_chuyen_di_hang_da_cam_2d_movie.json"
)

cd "$PIPELINE_DIR"
mkdir -p "$PIPELINE_DIR/output/season2"

OK_COUNT=0
FAIL_COUNT=0
FAILED_SCRIPTS=()
TOTAL=${#SCRIPTS[@]}
IDX=0

echo "========================================================================="
echo "  SEASON 2 DIVERSE HORROR FACTORY (6 GENRES | UNIFIED MOVIE + SHORTS)"
echo "  Engine=$ENGINE | Concurrency=$REMOTION_CONCURRENCY | GPU=$GPU_ID | MaxShort=${SHORT_MAX_SEC}s"
echo "  Started: $(date '+%Y-%m-%d %H:%M:%S')"
echo "========================================================================="

for REL_SCRIPT in "${SCRIPTS[@]}"; do
  IDX=$((IDX + 1))
  BASENAME="$(basename "$REL_SCRIPT" .json)"
  MOVIE_SLUG="${BASENAME%_2d_movie}"
  MOVIE_DIR="$PIPELINE_DIR/output/season2/${MOVIE_SLUG}"
  FULL_MP4="$MOVIE_DIR/full_16x9.mp4"
  BUILD_DIR="$PIPELINE_DIR/build/${BASENAME}_16x9"
  CACHE_DIR="$PIPELINE_DIR/output/_shorts_cache/${BASENAME}"

  mkdir -p "$MOVIE_DIR"

  echo ""
  echo ">>> [$IDX/$TOTAL] $MOVIE_SLUG ($(date '+%H:%M:%S'))"
  echo "    Unified Folder: $MOVIE_DIR"

  if [ ! -f "$PIPELINE_DIR/$REL_SCRIPT" ]; then
    echo "!!! Missing script: $PIPELINE_DIR/$REL_SCRIPT"
    FAIL_COUNT=$((FAIL_COUNT + 1))
    FAILED_SCRIPTS+=("$MOVIE_SLUG (missing)")
    if [ "$FAIL_FAST" = "1" ]; then exit 1; fi
    continue
  fi

  # 1. Pre-render strict QA validation
  if ! "$ROOT_DIR/venvs/shorts/bin/python" validate_2d_movie.py "$REL_SCRIPT" --strict; then
    echo "!!! Strict QA validation failed for $REL_SCRIPT"
    FAIL_COUNT=$((FAIL_COUNT + 1))
    FAILED_SCRIPTS+=("$MOVIE_SLUG (qa)")
    if [ "$FAIL_FAST" = "1" ]; then exit 1; fi
    continue
  fi

  MOVIE_OK=1

  # 2. Phase A — Full 16:9 Movie into Unified Folder
  NEED_FULL=1
  if [ -f "$FULL_MP4" ]; then
    FILE_BYTES=$(stat -c%s "$FULL_MP4" 2>/dev/null || wc -c < "$FULL_MP4")
    if [ "${FILE_BYTES:-0}" -gt 5242880 ]; then
      echo "=== [Full 16:9] Skipping: valid full_16x9.mp4 already exists ($(du -h "$FULL_MP4" | cut -f1)) ==="
      NEED_FULL=0
    fi
  fi

  if [ "$NEED_FULL" = "1" ]; then
    if "$ROOT_DIR/venvs/shorts/bin/python" -u run_2d_movie.py \
      "$REL_SCRIPT" \
      --vieneu-python "$ROOT_DIR/venvs/vieneu/bin/python" \
      --tts-engine "$TTS_ENGINE" \
      --engine "$ENGINE" \
      --aspect "16:9" \
      --gpu "$GPU_ID" \
      --out-file "$FULL_MP4"; then
      if [ -f "$FULL_MP4" ]; then
        FILE_BYTES=$(stat -c%s "$FULL_MP4" 2>/dev/null || wc -c < "$FULL_MP4")
        if [ "${FILE_BYTES:-0}" -gt 5242880 ]; then
          DUR=$(ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "$FULL_MP4" 2>/dev/null || echo "?")
          echo "=== [Full 16:9] Verified: $FULL_MP4 (${DUR}s, $(du -h "$FULL_MP4" | cut -f1)) ==="
        else
          echo "!!! [Full 16:9] MP4 too small: ${FILE_BYTES}B"
          MOVIE_OK=0
        fi
      else
        echo "!!! [Full 16:9] Expected MP4 not created: $FULL_MP4"
        MOVIE_OK=0
      fi
    else
      echo "!!! [Full 16:9] Render failed for $MOVIE_SLUG"
      MOVIE_OK=0
    fi
  fi

  # Free intermediate 16:9 build dir right away (audio+timeline already cached in _shorts_cache)
  if [ "$CLEAN_BUILD" = "1" ] && [ -d "$BUILD_DIR" ]; then
    rm -rf "$BUILD_DIR"
  fi
  pkill -f "chrome-headless-shell|remotion.*chromium" 2>/dev/null || true
  rm -rf "$TMPDIR"/remotion-* "$TMPDIR"/tmp* 2>/dev/null || true

  # 3. Phase B — Pixel-Perfect 9:16 YouTube Shorts (<= 3 min) into the SAME Unified Folder
  if [ "$MOVIE_OK" = "1" ] && [ "$GEN_SHORTS" = "1" ]; then
    echo "=== [Shorts 9:16] Splitting & rendering <= ${SHORT_MAX_SEC}s parts into $MOVIE_DIR ==="
    if "$ROOT_DIR/venvs/shorts/bin/python" -u render_shorts_from_movie.py \
      "$REL_SCRIPT" \
      --max-sec "$SHORT_MAX_SEC" \
      --min-sec "$SHORT_MIN_SEC" \
      --unified-dir "$MOVIE_DIR" \
      --vieneu-python "$ROOT_DIR/venvs/vieneu/bin/python" \
      --tts-engine "$TTS_ENGINE" \
      --gpu "$GPU_ID"; then
      echo "=== [Shorts 9:16] Complete for $MOVIE_SLUG ==="
    else
      echo "!!! [Shorts 9:16] Failed for $MOVIE_SLUG"
      MOVIE_OK=0
    fi
  fi

  if [ "$MOVIE_OK" = "1" ]; then
    OK_COUNT=$((OK_COUNT + 1))
    if [ "$CLEAN_BUILD" = "1" ] && [ -d "$CACHE_DIR" ]; then
      rm -rf "$CACHE_DIR"
      echo "=== Cleaned temporary cache for $MOVIE_SLUG (unified folder preserved) ==="
    fi
    ls -lh "$MOVIE_DIR"
  else
    FAIL_COUNT=$((FAIL_COUNT + 1))
    FAILED_SCRIPTS+=("$MOVIE_SLUG")
    if [ "$FAIL_FAST" = "1" ]; then exit 1; fi
  fi

  # 4. Aggressive memory/temp cool-down before starting next movie
  pkill -f "chrome-headless-shell|remotion.*chromium" 2>/dev/null || true
  rm -rf "$TMPDIR"/remotion-* "$TMPDIR"/tmp* 2>/dev/null || true
  sync
  sleep 3
done

echo ""
echo "========================================================================="
echo "  SEASON 2 OVERNIGHT FACTORY COMPLETE: $(date '+%Y-%m-%d %H:%M:%S')"
echo "  Success: $OK_COUNT / $TOTAL | Failed: $FAIL_COUNT"
if [ "$FAIL_COUNT" -gt 0 ]; then
  echo "  Failed movies: ${FAILED_SCRIPTS[*]}"
fi
echo "  Unified output folders in: $PIPELINE_DIR/output/season2/"
ls -la "$PIPELINE_DIR/output/season2/" 2>/dev/null || true
echo "========================================================================="
