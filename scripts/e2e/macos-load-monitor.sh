#!/usr/bin/env bash
# EXPERIMENT: records the load of the macOS runner while the Argent job runs,
# to find why the iOS simulator stalls in CI.
#
#   scripts/e2e/macos-load-monitor.sh start <output dir>
#   scripts/e2e/macos-load-monitor.sh stop
#
# "start" writes a one-time snapshot of the machine to <output dir>/machine.txt
# and starts a background loop. Every 30 seconds, the loop appends to
# <output dir>/samples.txt: the top processes, memory, swap, disk I/O, the
# booted simulators and the time that `simctl list` takes. The loop also
# writes one line per sample to <output dir>/simctl-latency.tsv.
# "stop" stops the loop. It always exits 0.
set -uo pipefail

PID_FILE="${RUNNER_TEMP:-/tmp}/macos-load-monitor.pid"

ms_now() { perl -MTime::HiRes=time -e 'printf "%d\n", time*1000'; }

snapshot_machine() {
  echo "== date"; date -u
  echo "== sw_vers"; sw_vers
  echo "== hardware"; sysctl -n machdep.cpu.brand_string hw.ncpu hw.memsize
  echo "== uptime"; uptime
  echo "== xcode"; xcode-select -p; xcodebuild -version
  echo "== disk"; df -h /
  echo "== spotlight"; mdutil -s / 2>&1
  echo "== simulators"; xcrun simctl list devices
  echo "== processes by CPU"; ps -Ao pid,pcpu,pmem,rss,etime,comm -r | head -40
}

sample() {
  local start end
  echo "===== $(date -u +%H:%M:%S)"
  start=$(ms_now)
  perl -e "alarm 60; exec @ARGV" xcrun simctl list devices booted > /dev/null 2>&1
  local rc=$?
  end=$(ms_now)
  echo "simctl list: $((end - start)) ms (exit $rc)"
  printf '%s\t%s\t%s\n' "$(date -u +%H:%M:%S)" "$((end - start))" "$rc" >> "$OUT/simctl-latency.tsv"
  echo "-- load"; sysctl -n vm.loadavg
  echo "-- swap"; sysctl -n vm.swapusage
  echo "-- memory pressure"; memory_pressure -Q 2>&1 | tail -1
  echo "-- vm_stat"; vm_stat | grep -E 'free|active|wired|compressor|Swapins|Swapouts'
  echo "-- disk"; iostat -d -c 2 -w 1 2>&1 | tail -1
  echo "-- top"; top -l 2 -n 15 -o cpu -s 1 -stats pid,command,cpu,mem,state 2>&1 \
    | awk '/^PID/{n++} n==2'
  echo "-- booted simulators"; xcrun simctl list devices booted 2>&1 | grep -v '^--'
}

case "${1:-}" in
  start)
    OUT="$2"
    mkdir -p "$OUT"
    snapshot_machine > "$OUT/machine.txt" 2>&1
    printf 'time\tsimctl_list_ms\texit\n' > "$OUT/simctl-latency.tsv"
    export OUT
    nohup bash -c "set -uo pipefail; $(declare -f ms_now sample); while :; do sample >> \"\$OUT/samples.txt\" 2>&1; sleep 30; done" \
      > /dev/null 2>&1 &
    echo $! > "$PID_FILE"
    echo "Load monitor started (PID $!), output in $OUT"
    ;;
  stop)
    if [ -f "$PID_FILE" ]; then
      kill "$(cat "$PID_FILE")" 2>/dev/null || true
      rm -f "$PID_FILE"
      echo "Load monitor stopped"
    else
      echo "No load monitor to stop"
    fi
    ;;
  *)
    echo "usage: $0 start <output dir> | stop" >&2
    exit 2
    ;;
esac
exit 0
