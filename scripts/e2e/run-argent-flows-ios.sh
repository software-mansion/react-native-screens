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

# Start Argent's simulator-server before the tests. This is a workaround for
# https://github.com/actions/runner-images/issues/15553. Remove it together
# with the xlarge runner of the job when that issue is fixed.
#
# The tool-server starts the simulator-server at its first use in a test, and
# waits 30 seconds for it. On a busy runner, this wait can run out, and the
# test fails. In CI, a second start was ready in 9 to 24 seconds.
# If all attempts fail, continue: the tests then show the error.
#
# In CI, the second attempt was sufficient. The third attempt is a margin. A
# failed attempt takes about 30 seconds, so all attempts fit in the step limit.
WARM_UP_ATTEMPTS=3
echo "Warming up the Argent simulator-server"
START=$(date +%s)
WARM_UP_SCREENSHOT="${RUNNER_TEMP:-/tmp}/argent-warm-up.png"
for ATTEMPT in $(seq 1 "$WARM_UP_ATTEMPTS"); do
  if argent run screenshot --udid "$UDID" --out "$WARM_UP_SCREENSHOT" >/dev/null; then
    echo "simulator-server is ready (attempt $ATTEMPT)"
    break
  fi
  if [ "$ATTEMPT" -eq "$WARM_UP_ATTEMPTS" ]; then
    echo "::warning::The simulator-server warm-up failed $WARM_UP_ATTEMPTS times"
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
