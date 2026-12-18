#!/usr/bin/env bash
set -euo pipefail

# Installs standalone Node.js v22 LTS + @napi-rs/canvas for 2D/2.5D Vector Cutout Engine (no sudo needed).
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
NODE_VER="v22.14.0"
NODE_DIR="$ROOT_DIR/tools/node"
NODE_BIN="$NODE_DIR/bin/node"

export TMPDIR="$ROOT_DIR/tools/.tmp"
export npm_config_cache="$ROOT_DIR/tools/.npm_cache"
mkdir -p "$TMPDIR" "$npm_config_cache"

have_good_node() {
  local bin="$1"
  [ -x "$bin" ] || return 1
  local major
  major="$("$bin" -v 2>/dev/null | sed 's/^v//' | cut -d. -f1 || echo 0)"
  [ "$major" -ge 20 ]
}

if ! have_good_node "$NODE_BIN"; then
  SYS_NODE="$(command -v node || true)"
  if [ -n "$SYS_NODE" ] && have_good_node "$SYS_NODE"; then
    echo "[setup_2d] Using system Node: $($SYS_NODE -v) at $SYS_NODE"
    mkdir -p "$NODE_DIR/bin"
    ln -sf "$SYS_NODE" "$NODE_BIN"
    if command -v npm >/dev/null 2>&1; then
      ln -sf "$(command -v npm)" "$NODE_DIR/bin/npm"
    fi
  else
    echo "[setup_2d] Downloading standalone Node.js $NODE_VER Linux x64..."
    mkdir -p "$ROOT_DIR/tools"
    TAR_URL="https://nodejs.org/dist/${NODE_VER}/node-${NODE_VER}-linux-x64.tar.xz"
    TMP_TAR="$TMPDIR/node-${NODE_VER}-linux-x64.tar.xz"
    curl -fsSL "$TAR_URL" -o "$TMP_TAR"
    rm -rf "$NODE_DIR"
    tar -xJf "$TMP_TAR" -C "$ROOT_DIR/tools"
    mv "$ROOT_DIR/tools/node-${NODE_VER}-linux-x64" "$NODE_DIR"
    rm -f "$TMP_TAR"
  fi
fi

export PATH="$NODE_DIR/bin:$PATH"
echo "[setup_2d] Node ready: $(node -v) | npm: $(npm -v)"

cd "$ROOT_DIR/cutout_2d"
npm install --omit=dev --cache "$npm_config_cache" --no-audit --no-fund
node -e "import('@napi-rs/canvas').then(({createCanvas}) => { const c = createCanvas(128, 128); console.log('[setup_2d] @napi-rs/canvas OK:', c.toBuffer('image/png').length, 'bytes'); })"
