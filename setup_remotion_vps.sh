#!/usr/bin/env bash
set -euo pipefail

# Installs Remotion 2D Studio dependencies & Chrome Headless Shell on /mnt/hdd2 (zero writes to /tmp or ~/.npm).
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
export TMPDIR="$ROOT_DIR/tools/.tmp"
export npm_config_cache="$ROOT_DIR/tools/.npm_cache"
export REMOTION_CACHE="$ROOT_DIR/tools/.remotion_cache"
mkdir -p "$TMPDIR" "$npm_config_cache" "$REMOTION_CACHE"

bash "$ROOT_DIR/setup_2d_vps.sh"
export PATH="$ROOT_DIR/tools/node/bin:$PATH"

cd "$ROOT_DIR/remotion_studio"
npm install --cache "$npm_config_cache" --no-audit --no-fund
node -e "import('@remotion/renderer').then(({ensureBrowser}) => ensureBrowser().then(() => console.log('[setup_remotion] Chrome Headless Shell ready!')))"
