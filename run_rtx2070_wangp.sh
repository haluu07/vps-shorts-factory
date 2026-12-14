#!/usr/bin/env bash
set -euo pipefail

# Launch WanGP (Wan 2.1 / Wan 2.2 / LTX-Video) pinned to GPU 1 (NVIDIA RTX 2070 8GB Turing)
# Overrides:
#   GPU_ID=1 PROFILE=3 PORT=7860 ./run_rtx2070_wangp.sh

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
GPU_ID="${GPU_ID:-1}"
PROFILE="${PROFILE:-4}"
PORT="${PORT:-7860}"

export CUDA_DEVICE_ORDER=PCI_BUS_ID
export CUDA_VISIBLE_DEVICES="$GPU_ID"
export PYTORCH_CUDA_ALLOC_CONF="expandable_segments:True"

if command -v nvidia-smi >/dev/null 2>&1; then
  GPU_INFO="$(nvidia-smi --id="$GPU_ID" --query-gpu=name,memory.used,memory.free,memory.total --format=csv,noheader 2>/dev/null || true)"
  echo "=== Target GPU [$GPU_ID]: $GPU_INFO ==="
  FREE_MB="$(nvidia-smi --id="$GPU_ID" --query-gpu=memory.free --format=csv,noheader,nounits 2>/dev/null | tr -d '[:space:]' || echo 0)"
  if [ -n "$FREE_MB" ] && [ "$FREE_MB" -lt 5500 ] 2>/dev/null; then
    echo "WARNING: Only ${FREE_MB} MiB VRAM free on GPU $GPU_ID. Keeping PROFILE=$PROFILE (low-VRAM offload). Free up VRAM or set PROFILE=3 when idle."
  fi
fi

exec "$ROOT_DIR/venvs/wangp/bin/python" "$ROOT_DIR/repos/WanGP/wgp.py" \
  --profile "$PROFILE" \
  --attention sdpa \
  --listen \
  --server-port "$PORT" \
  "$@"
