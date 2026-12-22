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
# keeps the runner busy for some minutes. Without this warm-up, the first
# screenshot failed in CI run 50898564089 because the screenshot service did
# not start in time. With it, run 50891833798 passed.
BUNDLE_ID=$(/usr/libexec/PlistBuddy -c 'Print :CFBundleIdentifier' "$APP_PATH/Info.plist")
echo "Warming up $BUNDLE_ID"
START=$(date +%s)
xcrun simctl launch "$UDID" "$BUNDLE_ID" || echo "::warning::The warm-up launch failed"
sleep 20
xcrun simctl terminate "$UDID" "$BUNDLE_ID" || true
echo "Warm-up took $(( $(date +%s) - START ))s"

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
