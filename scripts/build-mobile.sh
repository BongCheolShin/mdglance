#!/usr/bin/env bash
set -e
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$DIR"

export PATH="/opt/homebrew/bin:/usr/local/bin:$HOME/.cargo/bin:$PATH"

case "$1" in
  "ios")
    npx tauri ios build
    ;;
  "android")
    npx tauri android build
    ;;
  *)
    echo "사용법: $0 [ios|android]"
    exit 1
    ;;
esac
