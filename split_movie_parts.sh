#!/usr/bin/env bash
set -euo pipefail

# Split a finished 2D horror movie MP4 into N scene-aligned parts (supports YouTube Shorts 9:16).
# Examples:
#   ./split_movie_parts.sh scripts/movie_chuyen_tau_dem_so_7_10min_2d_movie.json --shorts --parts 2
#   ./split_movie_parts.sh scripts/movie_chuyen_tau_dem_so_7_10min_2d_movie.json --shorts
#   ./split_movie_parts.sh scripts/movie_chuyen_tau_dem_so_7_10min_2d_movie.json --shorts --shorts-layout crop --split-after-scene 16
#   ./split_movie_parts.sh scripts/movie_chuyen_tau_dem_so_7_10min_2d_movie.json --parts 2
#   ./split_movie_parts.sh output/movie_chuyen_tau_dem_so_7_v8_2d.mp4 --shorts --parts 2

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PIPELINE_DIR="$ROOT_DIR/shorts_pipeline"

PY_BIN="python3"
if [ -x "$ROOT_DIR/venvs/shorts/bin/python" ]; then
  PY_BIN="$ROOT_DIR/venvs/shorts/bin/python"
fi

if [ "$#" -eq 0 ]; then
  echo "Usage: $0 <script.json | video.mp4> [--shorts] [--shorts-layout blur|crop] [--parts N] [--aspect 16:9|9:16] [--split-after-scene ID] [--max-sec 175] [--dry-run]"
  exit 1
fi

cd "$PIPELINE_DIR"
exec "$PY_BIN" -u split_movie_parts.py "$@"
