#!/usr/bin/env bash
set -euo pipefail

# Render batch 9:16 Shorts pinned to GPU 1 (NVIDIA RTX 2070 8GB)
# Usage:
#   ./run_rtx2070_shorts.sh                           # runs --batch scripts/
#   ./run_rtx2070_shorts.sh scripts/my_story.json     # runs a single script

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
GPU_ID="${GPU_ID:-1}"

export CUDA_DEVICE_ORDER=PCI_BUS_ID
export CUDA_VISIBLE_DEVICES="$GPU_ID"
export PYTORCH_CUDA_ALLOC_CONF="expandable_segments:True"

cd "$ROOT_DIR/shorts_pipeline"
if [ "$#" -eq 0 ]; then
  exec "$ROOT_DIR/venvs/shorts/bin/python" generate_shorts.py --gpu "$GPU_ID" --batch scripts/
else
  exec "$ROOT_DIR/venvs/shorts/bin/python" generate_shorts.py --gpu "$GPU_ID" "$@"
fi
