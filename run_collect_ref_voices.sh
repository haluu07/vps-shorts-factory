#!/usr/bin/env bash
set -euo pipefail

# One-command Vietnamese voice reference collector + scorer + Whisper transcriber + VieNeu test.
# Usage:
#   ./run_collect_ref_voices.sh                       # Fetch up to 10 min/speaker, build top3 wav+txt, test TTS
#   FAST_EXISTING=1 ./run_collect_ref_voices.sh       # Re-score & transcribe existing audio only (no download)
#   TARGET_MINUTES=15 ./run_collect_ref_voices.sh     # Collect more clean solo audio for RVC training too
#   ./run_collect_ref_voices.sh --extra-url rambo=https://youtu.be/...

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PIPELINE_DIR="$ROOT_DIR/shorts_pipeline"
GPU_ID="${GPU_ID:-0}"
SPEAKERS="${SPEAKERS:-rambo,domixi,nhism,qnt,snake}"
TARGET_MINUTES="${TARGET_MINUTES:-10}"
TOP_K="${TOP_K:-3}"
SEPARATE="${SEPARATE:-auto}"
FAST_EXISTING="${FAST_EXISTING:-0}"
CLEAN_WORK="${CLEAN_WORK:-0}"
ALLOW_SEARCH="${ALLOW_SEARCH:-0}"
SKIP_PIP="${SKIP_PIP:-0}"
SKIP_TTS_TEST="${SKIP_TTS_TEST:-0}"
AUDITION="${AUDITION:-0}"

if [ -z "${HF_HOME:-}" ] && [ -d "/mnt/hdd2/qtech/hf_cache" ]; then
  export HF_HOME="/mnt/hdd2/qtech/hf_cache"
fi

export CUDA_DEVICE_ORDER=PCI_BUS_ID
export CUDA_VISIBLE_DEVICES="$GPU_ID"
export TMPDIR="$ROOT_DIR/tools/.tmp"
mkdir -p "$TMPDIR"

if [ -n "${COLLECT_PYTHON:-}" ] && [ -x "$COLLECT_PYTHON" ]; then
  PY_BIN="$COLLECT_PYTHON"
elif [ -x "$ROOT_DIR/venvs/vieneu/bin/python" ]; then
  PY_BIN="$ROOT_DIR/venvs/vieneu/bin/python"
elif [ -x "$ROOT_DIR/venvs/shorts/bin/python" ]; then
  PY_BIN="$ROOT_DIR/venvs/shorts/bin/python"
else
  PY_BIN="$(command -v python3 || command -v python)"
fi

echo "=== [1/3] Python env: $PY_BIN (GPU=$GPU_ID) ==="
if [ "$SKIP_PIP" != "1" ]; then
  "$PY_BIN" -c "import yt_dlp" >/dev/null 2>&1 || "$PY_BIN" -m pip install -U yt-dlp || echo "WARNING: yt-dlp install failed"
  "$PY_BIN" -c "import faster_whisper" >/dev/null 2>&1 || "$PY_BIN" -m pip install faster-whisper || echo "WARNING: faster-whisper install failed"
fi

EXTRA_FLAGS=()
if [ "$FAST_EXISTING" = "1" ]; then
  EXTRA_FLAGS+=(--skip-download)
fi
if [ "$CLEAN_WORK" = "1" ]; then
  EXTRA_FLAGS+=(--clean-work)
fi
if [ "$ALLOW_SEARCH" = "1" ]; then
  EXTRA_FLAGS+=(--allow-search)
fi

IS_DRY=0
for arg in "$@"; do
  if [ "$arg" = "--dry-run" ]; then
    IS_DRY=1
  fi
done

echo "=== [2/3] Collecting & scoring voice references ($SPEAKERS, target=${TARGET_MINUTES}m, top_k=$TOP_K, sep=$SEPARATE) ==="
"$PY_BIN" -u "$PIPELINE_DIR/collect_ref_voices.py" \
  --speakers "$SPEAKERS" \
  --out-dir "$ROOT_DIR/ref_voices_vieneu" \
  --target-minutes "$TARGET_MINUTES" \
  --top-k "$TOP_K" \
  --separate "$SEPARATE" \
  "${EXTRA_FLAGS[@]}" \
  "$@"

if [ "$SKIP_TTS_TEST" != "1" ] && [ "$IS_DRY" = "0" ] && [ -x "$ROOT_DIR/venvs/shorts/bin/python" ] && [ -x "$ROOT_DIR/venvs/vieneu/bin/python" ]; then
  cd "$PIPELINE_DIR"
  if [ "$AUDITION" = "1" ]; then
    echo "=== [3/3] Auditioning all top ref clips for: $SPEAKERS ==="
    "$ROOT_DIR/venvs/shorts/bin/python" -u run_2d_movie.py \
      scripts/movie_tui_ten_bo_10min_2d_movie.json \
      --vieneu-python "$ROOT_DIR/venvs/vieneu/bin/python" \
      --tts-engine vieneu \
      --audition-speakers "$SPEAKERS"
  fi
  echo "=== [3/3] Running VieNeu --test-tts verification with refreshed ref_voices_vieneu/ ==="
  "$ROOT_DIR/venvs/shorts/bin/python" -u run_2d_movie.py \
    scripts/movie_tui_ten_bo_10min_2d_movie.json \
    --vieneu-python "$ROOT_DIR/venvs/vieneu/bin/python" \
    --tts-engine vieneu \
    --test-tts
else
  echo "=== [3/3] Skipped --test-tts (dry-run or SKIP_TTS_TEST=1 or venv missing) ==="
fi
