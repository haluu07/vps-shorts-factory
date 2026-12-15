#!/usr/bin/env bash
set -euo pipefail

# Install headless Blender 4.2.0 LTS (Linux x64) into ./tools/blender and verify GPU CUDA/OPTIX
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TOOLS_DIR="$ROOT_DIR/tools"
BLENDER_DIR="$TOOLS_DIR/blender"
BLENDER_URL="https://download.blender.org/release/Blender4.2/blender-4.2.0-linux-x64.tar.xz"
GPU_ID="${GPU_ID:-1}"

SUDO=""
if [ "$(id -u)" -ne 0 ] && command -v sudo >/dev/null 2>&1; then
  SUDO="sudo"
fi

if command -v apt-get >/dev/null 2>&1; then
  echo "=== [1/3] Installing headless Blender system libraries ==="
  $SUDO apt-get update -y
  $SUDO apt-get install -y --no-install-recommends \
    wget xz-utils xvfb libxi6 libgomp1 libgl1 libglib2.0-0 \
    libglvnd0 libegl1 libgles2 libgl1-mesa-dri \
    libxrender1 libxfixes3 libxxf86vm1 libxkbcommon0 libsm6 libice6
fi

mkdir -p "$TOOLS_DIR"
if [ -x "$BLENDER_DIR/blender" ]; then
  echo "=== [2/3] Blender already installed at $BLENDER_DIR ==="
else
  echo "=== [2/3] Downloading Blender 4.2.0 LTS (~330MB) ==="
  TMP_TAR="$TOOLS_DIR/blender-4.2.0-linux-x64.tar.xz"
  wget -c --progress=bar:force:noscroll -O "$TMP_TAR" "$BLENDER_URL"
  echo "Extracting to $BLENDER_DIR..."
  tar -xf "$TMP_TAR" -C "$TOOLS_DIR"
  mv "$TOOLS_DIR/blender-4.2.0-linux-x64" "$BLENDER_DIR"
  rm -f "$TMP_TAR"
fi

echo "=== [3/3] Verifying Blender & GPU CUDA/OPTIX detection (GPU $GPU_ID) ==="
"$BLENDER_DIR/blender" --version
CUDA_DEVICE_ORDER=PCI_BUS_ID CUDA_VISIBLE_DEVICES="$GPU_ID" "$BLENDER_DIR/blender" --background --python-expr "
import bpy
prefs = bpy.context.preferences.addons['cycles'].preferences
for backend in ('OPTIX', 'CUDA'):
    try:
        prefs.compute_device_type = backend
        prefs.get_devices()
        devs = [d for d in prefs.devices if d.type != 'CPU']
        if devs:
            print(f'Blender Cycles {backend} devices:', [d.name for d in devs])
            break
    except Exception as e:
        print(f'{backend} check:', e)
"
echo "Blender 3D setup complete: $BLENDER_DIR/blender"
