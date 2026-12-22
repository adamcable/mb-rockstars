#!/bin/bash
# Runs BB Rockstars on one simulator and plays through it with autotest.js (Claude, 15 Dec 2026).
# Usage: simtest.sh <udid> <label> <path/to/App.app> <outdir> <taps: 1 = real touches, 0 = JS clicks only>
set -u
UDID=$1; LABEL=$2; APP=$3; OUT=$4; TAPS=$5
BID=uk.co.adsar.bbrockstars
mkdir -p "$OUT/shots"
LOGF="$OUT/app-console.txt"; EV="$OUT/events.txt"; : > "$EV"
note(){ echo "$(date +%H:%M:%S) $*" | tee -a "$EV"; }

TAPPER=none
if [ "$TAPS" = 1 ]; then
  if command -v axe >/dev/null; then TAPPER=axe
  elif command -v idb >/dev/null; then TAPPER=idb; idb connect "$UDID" >/dev/null 2>&1 || true
  fi
fi
note "device $LABEL $UDID, touches via $TAPPER"

xcrun simctl boot "$UDID" 2>/dev/null || true
xcrun simctl bootstatus "$UDID" -b >/dev/null
xcrun simctl ui "$UDID" appearance light 2>/dev/null || true
sleep 5
xcrun simctl install "$UDID" "$APP"

shot(){ xcrun simctl io "$UDID" screenshot --type=png "$OUT/shots/$1.png" >/dev/null 2>&1 && note "screenshot ${2:-$1}"; }
tap(){ case $TAPPER in
  axe) axe tap -x "$1" -y "$2" --udid "$UDID" >/dev/null 2>>"$OUT/tap-errors.txt" ;;
  idb) idb ui tap --udid "$UDID" "$1" "$2" >/dev/null 2>>"$OUT/tap-errors.txt" ;;
  esac; }
typetext(){ case $TAPPER in
  axe) axe type "$1" --udid "$UDID" >/dev/null 2>>"$OUT/tap-errors.txt" ;;
  idb) idb ui text --udid "$UDID" "$1" >/dev/null 2>>"$OUT/tap-errors.txt" ;;
  esac; }
apppid(){ xcrun simctl spawn "$UDID" launchctl list 2>/dev/null | awk -v b="UIKitApplication:$BID" 'index($3,b)==1{print $1}' | head -1; }

# --console-pty gives the app a terminal, so its log lines arrive one at a time, not in 4 KB chunks
SIMCTL_CHILD_NSUnbufferedIO=YES xcrun simctl launch --console-pty --terminate-running-process \
  "$UDID" "$BID" < /dev/null > "$LOGF" 2>&1 &
CONSOLE=$!
sleep 3; PID1=$(apppid); note "app pid $PID1"

# Independent stopwatch (diagnostic, 22 Dec 2026): times things outside the app, to tell machine stalls from app stalls
now(){ perl -MTime::HiRes=time -e 'printf "%.2f",time'; }
( while :; do a=$(now); sleep 0.5; b=$(now); xcrun simctl spawn "$UDID" /usr/bin/true >/dev/null 2>&1; c=$(now)
  echo "$(date +%H:%M:%S) $(echo "$b-$a-0.5" | bc) $(echo "$c-$b" | bc) load $(sysctl -n vm.loadavg | tr -d '{}') swap $(sysctl -n vm.swapusage | awk '{print $6}') free $(memory_pressure -Q 2>/dev/null | awk '/percentage/{print $5}')"; done ) > "$OUT/host.txt" 2>&1 &
HOSTW=$!
n=0; t0=$(date +%s); RESULT=timeout
while [ $(( $(date +%s) - t0 )) -lt 1500 ]; do
  total=$(wc -l < "$LOGF" 2>/dev/null | tr -d ' '); total=${total:-0}   # whole lines only
  if [ "$total" -gt "$n" ]; then
    while IFS= read -r line; do
      case "$line" in *AUTOTEST*) ;; *) continue ;; esac
      cmd=${line#*AUTOTEST }
      set -- $cmd; [ $# -eq 0 ] && continue
      case "$1" in
        TAP)  [ "$TAPPER" != none ] && tap "$2" "$3" ;;
        TYPE) [ "$TAPPER" != none ] && typetext "$2"; echo "$cmd" >> "$EV" ;;
        SHOT) if [ "$LABEL" = "${LABEL#iPad}" ]; then shot "$2" "$cmd"; else note "noshot $cmd"; fi ;;
        DONE) note "$cmd"; RESULT=done ;;
        STALL|SLOWSTART|FAIL|ERROR) note "$cmd" ;;
        *)    echo "$cmd" >> "$EV" ;;
      esac
    done < <(sed -n "$((n+1)),${total}p" "$LOGF")
    n=$total
  fi
  [ "$RESULT" = done ] && break
  if [ -z "$(apppid)" ]; then note "FAIL app is no longer running (crash?)"; RESULT=crash; break; fi
  sleep 0.2
done
[ "$RESULT" = timeout ] && note "FAIL test did not finish in 25 minutes"

kill $HOSTW 2>/dev/null
if [ "$RESULT" = done ]; then
  # send the app to the background, open Settings, then come back
  xcrun simctl launch "$UDID" com.apple.Preferences >/dev/null 2>&1; sleep 4
  shot zz-settings-in-front
  xcrun simctl launch "$UDID" "$BID" >/dev/null 2>&1; sleep 4
  shot zz-resumed
  PID2=$(apppid)
  if [ -n "$PID2" ] && [ "$PID2" = "$PID1" ]; then note "resume OK: same app process $PID2"
  else note "INFO after resume the app process is '$PID2' (was $PID1)"; fi
  # cold start a second time: saved progress should be there
  xcrun simctl terminate "$UDID" "$BID" >/dev/null 2>&1; kill $CONSOLE 2>/dev/null; sleep 2
  SIMCTL_CHILD_NSUnbufferedIO=YES xcrun simctl launch --stdout="$OUT/app-console-2.txt" "$UDID" "$BID" >/dev/null; sleep 9
  shot zz-cold-start-again
fi

CR=$(ls ~/Library/Logs/DiagnosticReports/ 2>/dev/null | grep -i -E '^App[-_.]|MB' || true)
if [ -n "$CR" ]; then note "FAIL crash reports: $CR"; mkdir -p "$OUT/crashes"; for f in $CR; do cp ~/Library/Logs/DiagnosticReports/"$f" "$OUT/crashes/"; done; fi
xcrun simctl terminate "$UDID" "$BID" >/dev/null 2>&1 || true
kill $CONSOLE 2>/dev/null || true
xcrun simctl shutdown "$UDID" >/dev/null 2>&1 || true
# shrink screenshots so the results branch stays small
for f in "$OUT"/shots/*.png; do [ -f "$f" ] && sips -Z 1100 "$f" >/dev/null 2>&1; done
note "finished: $RESULT"
