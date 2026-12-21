#!/usr/bin/env bash
# Runs the Argent tests from FabricExample/.argent/e2e against the booted Android emulator.
# Meant to be the `script:` of reactivecircus/android-emulator-runner in CI, run
# from the repository root, after the APK from the build job was downloaded to
# FabricExample/android/app/build/outputs/apk and after the Argent tool-server
# was started (.github/actions/argent-server).
#
# Snapshots are always diffed against the baselines in FabricExample/.argent/e2e/__baselines__,
# a symlink into the react-native-screens-testing submodule (the workflow
# initializes it); a missing baseline fails the flow. Record new
# baselines with `--update-baselines` on an emulator matching this job — pixel_7
# AVD, API 34, 3-button navigation, `-gpu swiftshader`, and the emulator build
# in EMULATOR_BUILD of .github/workflows/android-e2e-test-fabric.yml. The crops
# end above the system navigation bar, whose height depends on the navigation
# mode, so a local emulator with gesture navigation produces differently sized
# crops that fail here.
set -euo pipefail

SERIAL=$(adb devices | awk 'NR>1 && $2=="device"{print $1; exit}')
if [ -z "$SERIAL" ]; then
  echo "No booted Android device found" >&2
  adb devices >&2
  exit 1
fi
echo "Running Argent tests on $SERIAL"

adb -s "$SERIAL" install -r FabricExample/android/app/build/outputs/apk/release/app-release.apk

adb -s "$SERIAL" shell settings put global window_animation_scale 0.0
adb -s "$SERIAL" shell settings put global animator_duration_scale 0.0
# transition_animation_scale is left alone on purpose: Reanimated reports
# reduced motion when it is 0.

# Everything a failure needs lands in $OUT (uploaded by the workflow):
# argent-flows.log, snapshots/ (baseline/current/diff of each mismatching
# snapshot) and screen-at-failure.png — taken here, because the emulator only
# lives as long as this script.
OUT="${RUNNER_TEMP:-/tmp}/argent-out"
mkdir -p "$OUT"
set +e
argent e2e run ./FabricExample/.argent/e2e --device "$SERIAL" \
  --output "$OUT/snapshots" 2>&1 | tee "$OUT/argent-flows.log"
RC=${PIPESTATUS[0]}
set -e
if [ "$RC" -ne 0 ]; then
  adb -s "$SERIAL" exec-out screencap -p > "$OUT/screen-at-failure.png" || true
fi
exit "$RC"
