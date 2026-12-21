#!/usr/bin/env bash
# Stops the Argent tool-server that start-argent-server.sh started, and all
# processes that the tool-server started (for example the simulator-server).
#
#   scripts/e2e/stop-argent-server.sh
#
# The tool-server runs under nohup, so it continues to run after the step that
# started it. If it still runs when the job ends, the job can stay in
# "Complete job" until the job time limit, and GitHub then cancels the job.
#
# The script stops the process tree, not the process group: the runner can be
# in the same process group.
set -uo pipefail

PID="${ARGENT_SERVER_PID:-}"
if [ -z "$PID" ] || ! kill -0 "$PID" 2>/dev/null; then
  echo "No Argent tool-server to stop"
  exit 0
fi

# Get the full tree before the first signal. When a process stops, its child
# processes get a new parent, and pgrep -P cannot find them.
process_tree() {
  echo "$1"
  for child in $(pgrep -P "$1"); do
    process_tree "$child"
  done
}

PIDS=$(process_tree "$PID" | tr '\n' ' ')
# Remove the last space, so the ps list below does not end with a comma.
PIDS="${PIDS% }"
echo "Stopping the Argent tool-server and its child processes: $PIDS"
ps -o pid=,command= -p "${PIDS// /,}" 2>/dev/null | cut -c1-200 || true

# shellcheck disable=SC2086 # one argument per PID
kill -TERM $PIDS 2>/dev/null

for _ in $(seq 1 10); do
  ALIVE=""
  for p in $PIDS; do
    kill -0 "$p" 2>/dev/null && ALIVE="$ALIVE $p"
  done
  if [ -z "$ALIVE" ]; then
    echo "Argent tool-server stopped"
    exit 0
  fi
  sleep 1
done

echo "Still running after 10s, sending SIGKILL:$ALIVE"
# shellcheck disable=SC2086
kill -KILL $ALIVE 2>/dev/null
exit 0
