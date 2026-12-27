#!/usr/bin/env bash
# Download the Sauce Labs "My Demo App" Android APK (open-source practice app).
set -euo pipefail
VERSION="${MDA_VERSION:-2.3.0}"
BUILD="${MDA_BUILD:-27}"
DIR="$(cd "$(dirname "$0")/.." && pwd)/app"
mkdir -p "$DIR"
URL="https://github.com/saucelabs/my-demo-app-android/releases/download/${VERSION}/mda-${VERSION}-${BUILD}.apk"
echo "Downloading $URL"
curl -fsSL -o "$DIR/mda.apk" "$URL"
echo "Saved to $DIR/mda.apk"
