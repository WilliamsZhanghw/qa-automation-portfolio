#!/usr/bin/env bash
# Run the Maestro suite and write a JUnit report.
#
#   scripts/run.sh                         # all flows on the only connected device
#   scripts/run.sh --device emulator-5554  # pick a device
#   scripts/run.sh --tags smoke            # only flows tagged "smoke"
#   scripts/run.sh --exclude-tags slow
#   scripts/run.sh flows/04-checkout-e2e.yaml   # a single flow
set -euo pipefail
cd "$(dirname "$0")/.."

MAESTRO="${MAESTRO:-$(command -v maestro || echo "$HOME/.maestro/bin/maestro")}"
DEVICE_ARGS=()
TEST_ARGS=()
TARGET="flows/"

while [[ $# -gt 0 ]]; do
  case "$1" in
    --device)       DEVICE_ARGS=(--device "$2"); shift 2 ;;
    --tags)         TEST_ARGS+=(--include-tags "$2"); shift 2 ;;
    --exclude-tags) TEST_ARGS+=(--exclude-tags "$2"); shift 2 ;;
    -h|--help)      sed -n '2,9p' "$0"; exit 0 ;;
    *)              TARGET="$1"; shift ;;
  esac
done

mkdir -p reports output/screenshots
if [[ ! -f app/mda.apk ]]; then scripts/get-app.sh; fi

# Install the app if the target device doesn't have it yet.
ADB_ARGS=()
[[ ${#DEVICE_ARGS[@]} -gt 0 ]] && ADB_ARGS=(-s "${DEVICE_ARGS[1]}")
if command -v adb >/dev/null && ! adb ${ADB_ARGS[@]+"${ADB_ARGS[@]}"} shell pm list packages | grep -q com.saucelabs.mydemoapp.android; then
  adb ${ADB_ARGS[@]+"${ADB_ARGS[@]}"} install -r app/mda.apk
fi

"$MAESTRO" ${DEVICE_ARGS[@]+"${DEVICE_ARGS[@]}"} test "$TARGET" \
  ${TEST_ARGS[@]+"${TEST_ARGS[@]}"} \
  --format junit --output reports/junit.xml \
  --test-output-dir output/debug
