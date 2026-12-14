#!/usr/bin/env bash
set -euo pipefail

# Launch ComfyUI pinned to GPU 1 (NVIDIA RTX 2070 8GB Turing sm_75)
# Overrides:
#   GPU_ID=1 PORT=8188 ./run_rtx2070_comfyui.sh

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
GPU_ID="${GPU_ID:-1}"
PORT="${PORT:-8188}"

export CUDA_DEVICE_ORDER=PCI_BUS_ID
export CUDA_VISIBLE_DEVICES="$GPU_ID"
export PYTORCH_CUDA_ALLOC_CONF="expandable_segments:True"

if command -v nvidia-smi >/dev/null 2>&1; then
  echo "=== Target GPU [$GPU_ID]: $(nvidia-smi --id="$GPU_ID" --query-gpu=name,memory.used,memory.free,memory.total --format=csv,noheader 2>/dev/null || true) ==="
fi

exec "$ROOT_DIR/venvs/comfyui/bin/python" "$ROOT_DIR/repos/ComfyUI/main.py" \
  --lowvram \
  --force-fp16 \
  --use-pytorch-cross-attention \
  --listen 0.0.0.0 \
  --port "$PORT" \
  "$@"
