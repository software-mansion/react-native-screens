#!/usr/bin/env bash
# Installs the app on the booted iOS simulator and runs the Argent tests from
# FabricExample/.argent/e2e against it. Run from the repository root in CI, after
# scripts/e2e/boot-argent-ios-simulator.sh and after the Argent tool-server was
# started (.github/actions/argent-server).
#
#   scripts/e2e/run-argent-flows-ios.sh <simulator UDID> <path to .app>
#
# Snapshots are always diffed against the baselines in FabricExample/.argent/e2e/__baselines__,
# a symlink into the react-native-screens-testing submodule (the workflow
# initializes it); a missing baseline fails the flow. Record new baselines with
# `--update-baselines` on a simulator matching this job - iPhone 17 on the
# runtime the workflow pins.
set -euo pipefail

UDID="$1"
APP_PATH="$2"

xcrun simctl install "$UDID" "$APP_PATH"

# Start the app once before the tests. After the first boot, the simulator
# keeps the runner busy for some minutes. The warm-up gives it this time
# before the first test.
BUNDLE_ID=$(/usr/libexec/PlistBuddy -c 'Print :CFBundleIdentifier' "$APP_PATH/Info.plist")
echo "Warming up $BUNDLE_ID"
START=$(date +%s)
xcrun simctl launch "$UDID" "$BUNDLE_ID" || echo "::warning::The warm-up launch failed"
sleep 20
xcrun simctl terminate "$UDID" "$BUNDLE_ID" || true
echo "Warm-up took $(( $(date +%s) - START ))s"

# Start Argent's simulator-server before the tests. The tool-server starts it
# at the first screenshot and gives it 30 seconds to become ready. On a busy
# runner, `simctl` can need more time than that, so the first snapshot of a
# test failed, and the next start took 9 seconds. Try up to 3 times here.
# If all attempts fail, continue: the tests then show the error.
echo "Warming up the Argent simulator-server"
START=$(date +%s)
WARM_UP_SCREENSHOT="${RUNNER_TEMP:-/tmp}/argent-warm-up.png"
for ATTEMPT in 1 2 3; do
  if argent run screenshot --udid "$UDID" --out "$WARM_UP_SCREENSHOT" >/dev/null; then
    echo "simulator-server is ready (attempt $ATTEMPT)"
    break
  fi
  if [ "$ATTEMPT" -eq 3 ]; then
    echo "::warning::The simulator-server warm-up failed 3 times"
  fi
done
echo "simulator-server warm-up took $(( $(date +%s) - START ))s"

# Everything a failure needs lands in $OUT (uploaded by the workflow):
# argent-flows.log, snapshots/ (baseline/current/diff of each mismatching
# snapshot) and screen-at-failure.png.
OUT="${RUNNER_TEMP:-/tmp}/argent-out"
mkdir -p "$OUT"
set +e
argent e2e run ./FabricExample/.argent/e2e --device "$UDID" \
  --output "$OUT/snapshots" 2>&1 | tee "$OUT/argent-flows.log"
RC=${PIPESTATUS[0]}
set -e
if [ "$RC" -ne 0 ]; then
  xcrun simctl io "$UDID" screenshot "$OUT/screen-at-failure.png" || true
fi
exit "$RC"
