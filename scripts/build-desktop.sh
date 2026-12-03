#!/usr/bin/env bash
set -e
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$DIR"

export PATH="/opt/homebrew/bin:/usr/local/bin:$HOME/.cargo/bin:$PATH"
npm run tauri build -- --bundles app

# Spotlight 중복 색인 방지 및 /Applications 자동 배포
APP_BUNDLE="src-tauri/target/release/bundle/macos/MDGlance.app"
if [ -d "$APP_BUNDLE" ]; then
  echo "==> Deploying to /Applications/MDGlance.app ..."
  pkill -x MDGlance || true
  pkill -x mdglance || true
  rm -rf /Applications/MDGlance.app
  cp -R "$APP_BUNDLE" /Applications/MDGlance.app
  # 번들 디렉터리의 복사본을 삭제하여 Spotlight 중복 노출 차단
  rm -rf "$APP_BUNDLE"
  /System/Library/Frameworks/CoreServices.framework/Frameworks/LaunchServices.framework/Support/lsregister -f /Applications/MDGlance.app
  echo "==> Successfully installed to /Applications/MDGlance.app"
fi
