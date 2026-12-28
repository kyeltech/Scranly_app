#!/bin/sh
# Get a freshly booted emulator ready for the flows, or say why it is not.
#
# WHY: on 28 Dec 2026 all 13 flows failed in CI with Scranly open and drawn
# correctly on every screenshot. Android's own home screen had frozen during
# the boot, and its "Pixel Launcher isn't responding" box sat over the app from
# the first flow to the last. Nothing in the app could have moved it.
#
# WHAT IT MUST NEVER DO: close a box about Scranly. If the app under test is the
# one not responding, that is the bug the flows are for, so this stops the run.
# It is also why the setting that hides every such box is not used: it would
# hide ours as well.
set -e

APP_ID=$(sh "$(dirname "$0")/app-id.sh")

# The process named on Android's "isn't responding" box, if one is up.
frozen() {
  adb shell dumpsys window 2>/dev/null | tr -d '\r' |
    sed -n 's/.*Application Not Responding: \([A-Za-z0-9_.]*\).*/\1/p' | head -1
}

# Ten seconds in a row with no box. One clear look is not enough: the box takes
# five seconds of silence to appear.
settle() {
  clear=0
  tries=0
  while [ "$clear" -lt 5 ]; do
    tries=$((tries + 1))
    if [ "$tries" -gt 90 ]; then
      echo "ready: the emulator never settled. Still not responding: ${name:-nothing named}" >&2
      exit 1
    fi
    name=$(frozen)
    if [ "$name" = "$APP_ID" ]; then
      echo "ready: $APP_ID is not responding. That is the app, not the emulator." >&2
      exit 1
    elif [ -n "$name" ]; then
      echo "ready: $name is not responding. Closing it: it is not what is being tested."
      adb shell am force-stop "$name"
      clear=0
    else
      clear=$((clear + 1))
    fi
    sleep 2
  done
}

settle

# The first launch after an install is far slower than any after it. Pay for it
# here, as scripts/e2e.sh does, and not inside the first flow.
echo "ready: opening $APP_ID once"
adb shell monkey -p "$APP_ID" -c android.intent.category.LAUNCHER 1 >/dev/null 2>&1 || true
sleep 15
settle
if [ -z "$(adb shell pidof "$APP_ID" 2>/dev/null | tr -d '\r')" ]; then
  echo "ready: $APP_ID did not stay open. That is the app, not the emulator." >&2
  exit 1
fi
adb shell am force-stop "$APP_ID"
echo "ready: the emulator is ready"
