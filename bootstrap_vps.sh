#!/usr/bin/env bash
set -euo pipefail

# Automated Ubuntu/Debian GPU VPS setup for vps_shorts_factory
# Usage:
#   bash bootstrap_vps.sh             # Full stack (VieNeu-TTS, WanGP, DepthFlow, ComfyUI + WanVideoWrapper, Shorts pipeline)
#   bash bootstrap_vps.sh --minimal   # Lightweight stack (VieNeu-TTS, DepthFlow, Shorts pipeline)
#   bash bootstrap_vps.sh --with-f5tts --with-mpt   # Also pull F5-TTS-Vietnamese & MoneyPrinterTurbo

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPOS_DIR="$ROOT_DIR/repos"
VENVS_DIR="$ROOT_DIR/venvs"

MODE="all"
WITH_F5TTS=0
WITH_MPT=0

for arg in "$@"; do
  case "$arg" in
    --minimal) MODE="minimal" ;;
    --all) MODE="all" ;;
    --with-f5tts) WITH_F5TTS=1 ;;
    --with-mpt) WITH_MPT=1 ;;
    *)
      echo "Unknown option: $arg" >&2
      exit 1
      ;;
  esac
done

echo "=== [1/5] Checking GPU & System Tools ==="
if command -v nvidia-smi >/dev/null 2>&1; then
  nvidia-smi --query-gpu=name,memory.total,driver_version --format=csv,noheader || true
else
  echo "WARNING: nvidia-smi not found. GPU tools (WanGP/ComfyUI) require an NVIDIA CUDA GPU."
fi

SUDO=""
if [ "$(id -u)" -ne 0 ] && command -v sudo >/dev/null 2>&1; then
  SUDO="sudo"
fi

if command -v apt-get >/dev/null 2>&1; then
  echo "=== [2/5] Installing System Dependencies (git, ffmpeg, python3-venv, Vietnamese fonts) ==="
  $SUDO apt-get update -y
  $SUDO apt-get install -y --no-install-recommends \
    git git-lfs ffmpeg python3 python3-venv python3-pip \
    fonts-noto fonts-dejavu-core curl build-essential
  git lfs install --skip-smudge || true
else
  echo "Non-apt distro detected; ensure git, ffmpeg, python3, python3-venv, and Noto Sans fonts are installed."
fi

mkdir -p "$REPOS_DIR" "$VENVS_DIR"

clone_repo() {
  local url="$1"
  local dest="$2"
  if [ -d "$dest/.git" ]; then
    echo "-> Already cloned: $dest"
  else
    echo "-> Cloning $url -> $dest"
    GIT_LFS_SKIP_SMUDGE=1 git clone --depth 1 "$url" "$dest"
  fi
}

echo "=== [3/5] Pulling Open-Source GitHub Repositories on VPS ==="
clone_repo "https://github.com/pnnbao97/VieNeu-TTS.git" "$REPOS_DIR/VieNeu-TTS"
clone_repo "https://github.com/BrokenSource/DepthFlow.git" "$REPOS_DIR/DepthFlow"

if [ "$MODE" = "all" ]; then
  clone_repo "https://github.com/deepbeepmeep/WanGP.git" "$REPOS_DIR/WanGP"
  clone_repo "https://github.com/comfyanonymous/ComfyUI.git" "$REPOS_DIR/ComfyUI"
  clone_repo "https://github.com/kijai/ComfyUI-WanVideoWrapper.git" "$REPOS_DIR/ComfyUI/custom_nodes/ComfyUI-WanVideoWrapper"
fi

if [ "$WITH_F5TTS" -eq 1 ]; then
  clone_repo "https://github.com/nguyenthienhy/F5-TTS-Vietnamese.git" "$REPOS_DIR/F5-TTS-Vietnamese"
fi

if [ "$WITH_MPT" -eq 1 ]; then
  clone_repo "https://github.com/harry0703/MoneyPrinterTurbo.git" "$REPOS_DIR/MoneyPrinterTurbo"
fi

echo "=== [4/5] Creating Isolated Python Virtual Environments ==="

# 4.1 Shorts Orchestrator venv
if [ ! -d "$VENVS_DIR/shorts" ]; then
  python3 -m venv "$VENVS_DIR/shorts"
fi
"$VENVS_DIR/shorts/bin/pip" install --upgrade pip wheel
"$VENVS_DIR/shorts/bin/pip" install opencv-python-headless numpy pillow edge-tts gTTS requests

# 4.2 VieNeu-TTS venv (natural Vietnamese voice + 3-5s voice cloning)
if [ ! -d "$VENVS_DIR/vieneu" ]; then
  python3 -m venv "$VENVS_DIR/vieneu"
fi
"$VENVS_DIR/vieneu/bin/pip" install --upgrade pip wheel
"$VENVS_DIR/vieneu/bin/pip" install vieneu || "$VENVS_DIR/vieneu/bin/pip" install -e "$REPOS_DIR/VieNeu-TTS"

# 4.3 DepthFlow venv (3D parallax animation)
if [ ! -d "$VENVS_DIR/depthflow" ]; then
  python3 -m venv "$VENVS_DIR/depthflow"
fi
"$VENVS_DIR/depthflow/bin/pip" install --upgrade pip wheel
"$VENVS_DIR/depthflow/bin/pip" install -e "$REPOS_DIR/DepthFlow" || "$VENVS_DIR/depthflow/bin/pip" install depthflow

if [ "$MODE" = "all" ]; then
  # 4.4 WanGP venv (Wan 2.1 / Wan 2.2 / LTX-Video local I2V)
  if [ ! -d "$VENVS_DIR/wangp" ]; then
    python3 -m venv "$VENVS_DIR/wangp"
  fi
  "$VENVS_DIR/wangp/bin/pip" install --upgrade pip wheel
  "$VENVS_DIR/wangp/bin/pip" install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu124
  "$VENVS_DIR/wangp/bin/pip" install -r "$REPOS_DIR/WanGP/requirements.txt"
  "$VENVS_DIR/wangp/bin/pip" install "diffusers>=0.33.0" transformers accelerate ftfy imageio imageio-ffmpeg sentencepiece

  # 4.5 ComfyUI venv (headless node batch workflows)
  if [ ! -d "$VENVS_DIR/comfyui" ]; then
    python3 -m venv "$VENVS_DIR/comfyui"
  fi
  "$VENVS_DIR/comfyui/bin/pip" install --upgrade pip wheel
  "$VENVS_DIR/comfyui/bin/pip" install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu124
  "$VENVS_DIR/comfyui/bin/pip" install -r "$REPOS_DIR/ComfyUI/requirements.txt"
  if [ -f "$REPOS_DIR/ComfyUI/custom_nodes/ComfyUI-WanVideoWrapper/requirements.txt" ]; then
    "$VENVS_DIR/comfyui/bin/pip" install -r "$REPOS_DIR/ComfyUI/custom_nodes/ComfyUI-WanVideoWrapper/requirements.txt"
  fi
fi

echo "=== [5/5] VPS Setup Complete ==="
echo "Root directory: $ROOT_DIR"
echo "Virtualenvs:"
echo "  - Shorts pipeline : $VENVS_DIR/shorts/bin/python"
echo "  - VieNeu-TTS      : $VENVS_DIR/vieneu/bin/python"
echo "  - DepthFlow       : $VENVS_DIR/depthflow/bin/python"
if [ "$MODE" = "all" ]; then
  echo "  - WanGP (I2V)     : $VENVS_DIR/wangp/bin/python"
  echo "  - ComfyUI         : $VENVS_DIR/comfyui/bin/python"
fi
echo ""
echo "Next steps:"
echo "  1. Start WanGP WebUI on VPS  : $VENVS_DIR/wangp/bin/python $REPOS_DIR/WanGP/wgp.py --listen --server-port 7860"
echo "  2. Or start ComfyUI headless : $VENVS_DIR/comfyui/bin/python $REPOS_DIR/ComfyUI/main.py --listen 0.0.0.0 --port 8188"
echo "  3. Render batch 9:16 Shorts : cd $ROOT_DIR/shorts_pipeline && $VENVS_DIR/shorts/bin/python generate_shorts.py --batch scripts/"
