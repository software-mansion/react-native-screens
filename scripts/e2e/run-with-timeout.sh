#!/usr/bin/env bash
# Runs a command with a time limit. If the command does not end in time, the
# script stops the command and all processes that it started, and exits 124.
#
#   scripts/e2e/run-with-timeout.sh <seconds> <command> [args...]
#
# Composite action steps do not accept timeout-minutes, and macOS runners do
# not have GNU timeout. Without a limit, a step that hangs uses all of the job
# time, and GitHub keeps no log of a job that it cancels.
set -uo pipefail

LIMIT="$1"
shift

MARKER=$(mktemp)

# Job control puts the command in its own process group, so the watchdog can
# stop its child processes too (for example the `npx` that `argent init` runs).
set -m
"$@" &
PID=$!
set +m

# The watchdog ends by itself less than 1s after the command, so no process of
# this step stays open after the step.
(
  for ((elapsed = 0; elapsed < LIMIT; elapsed++)); do
    kill -0 "$PID" 2>/dev/null || exit 0
    sleep 1
  done
  # The command can end during the last sleep. Then it did not time out.
  kill -0 "$PID" 2>/dev/null || exit 0
  echo timeout > "$MARKER"
  kill -TERM -- "-$PID" 2>/dev/null
  for _ in $(seq 1 10); do
    kill -0 -- "-$PID" 2>/dev/null || exit 0
    sleep 1
  done
  kill -KILL -- "-$PID" 2>/dev/null
) > /dev/null 2>&1 &
WATCHDOG=$!

wait "$PID"
STATUS=$?
wait "$WATCHDOG" 2>/dev/null

if [ -s "$MARKER" ]; then
  rm -f "$MARKER"
  echo "::error::Timed out after ${LIMIT}s: $*" >&2
  exit 124
fi
rm -f "$MARKER"
exit "$STATUS"
