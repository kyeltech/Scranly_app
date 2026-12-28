#!/bin/sh
# Run the Maestro suite, and record that it passed for this commit.
#
# One command: it boots an emulator if none is running, builds the app from
# what is checked out, installs it, runs the flows, and writes the receipt the
# pre-push hook reads. The receipt names a commit, so a pass cannot be carried
# over to code that changed after it.
#
# WHY ANDROID, when the app ships on iOS first:
#
#   Maestro does not drive physical iOS devices — its own README says so — and
#   iOS support is simulators only. This app cannot run on an iOS simulator:
#   ML Kit ships no arm64-simulator slice, so CocoaPods sets
#   EXCLUDED_ARCHS[sdk=iphonesimulator*] = arm64 (AGENTS.md). Those two rule
#   each other out, so there is no iOS target for these flows at all. The
#   emulator runs the same JavaScript, navigation and stores; it proves
#   nothing iOS-native, which stays a device walk.
#
# WHY A RELEASE BUILD: a debug APK loads its JavaScript from Metro, so a flow
# run against one tests whatever Metro happens to be serving — or a red screen
# if it is not running. A release APK carries its own bundle, so what is
# tested is what is checked out. `release` is signed with the debug keystore
# here, so it needs no secrets.
set -e

RECEIPT=.maestro/.passed
APP_ID=$(sh scripts/app-id.sh)
# The emulator, by name. E2E_AVD=Other_Name yarn e2e runs on another one.
AVD=${E2E_AVD:-Pixel_9_Pro}
APK=android/app/build/outputs/apk/release/app-release.apk
SDK=${ANDROID_HOME:-${ANDROID_SDK_ROOT:-$HOME/Library/Android/sdk}}

if ! command -v maestro >/dev/null 2>&1; then
  echo "e2e: maestro is not installed." >&2
  echo "     brew tap mobile-dev-inc/tap && brew install mobile-dev-inc/tap/maestro" >&2
  exit 1
fi

ADB="$SDK/platform-tools/adb"
command -v adb >/dev/null 2>&1 && ADB=adb
if [ ! -x "$ADB" ] && ! command -v adb >/dev/null 2>&1; then
  echo "e2e: adb not found. Set ANDROID_HOME, or install the Android SDK." >&2
  exit 1
fi

# ---- the emulator, by name ---------------------------------------------------
# By name, not whichever happens to be running. This used to take the first one
# it found and say nothing, so nobody could tell which phone a pass was for.
# Only ever an emulator, too: a phone plugged in for something else must not be
# the one whose app gets wiped.
find_avd() {
  for s in $("$ADB" devices | awk '$1 ~ /^emulator-/ && $2 == "device" {print $1}'); do
    name=$("$ADB" -s "$s" emu avd name 2>/dev/null | head -1 | tr -d '\r')
    if [ "$name" = "$AVD" ]; then
      echo "$s"
      return 0
    fi
  done
  return 0
}

SERIAL=$(find_avd)

if [ -z "$SERIAL" ]; then
  EMULATOR="$SDK/emulator/emulator"
  if [ ! -x "$EMULATOR" ]; then
    echo "e2e: no emulator at $EMULATOR. Set ANDROID_HOME." >&2
    exit 1
  fi

  if ! "$EMULATOR" -list-avds | grep -qx "$AVD"; then
    echo "e2e: there is no emulator called $AVD. There is:" >&2
    "$EMULATOR" -list-avds | sed 's/^/       /' >&2
    echo "     Make it in Android Studio: Device Manager, +, Create Virtual Device." >&2
    echo "     Or use one of those: E2E_AVD=<name> yarn e2e" >&2
    exit 1
  fi

  echo "e2e: booting $AVD"
  # Detached, and left running afterwards: the next run starts in seconds.
  # It keeps its state too, so that run restores instead of cold-booting.
  "$EMULATOR" -avd "$AVD" -no-boot-anim >/dev/null 2>&1 &

  # adb sees it well before Android is up. Android itself says when it is.
  waited=0
  while :; do
    [ -n "$SERIAL" ] || SERIAL=$(find_avd)
    if [ -n "$SERIAL" ] &&
      [ "$("$ADB" -s "$SERIAL" shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = "1" ]; then
      break
    fi
    waited=$((waited + 2))
    if [ "$waited" -gt 300 ]; then
      echo "e2e: $AVD did not finish booting in five minutes." >&2
      exit 1
    fi
    sleep 2
  done
  # sys.boot_completed goes true well before the device is usable: after a cold
  # boot Play Services compiles itself in the background for a while.
  "$ADB" -s "$SERIAL" shell 'while [ "$(getprop init.svc.bootanim)" != "stopped" ]; do sleep 1; done'
fi

# adb reads this; Maestro is told below.
export ANDROID_SERIAL="$SERIAL"
echo "e2e: using $AVD ($SERIAL)"

# Gboard shows a stylus tutorial the first time a text field is tapped, over
# the field, and swallows whatever is typed next. A food was saved with no name
# that way, and the flow failed two steps later looking like the app's fault.
"$ADB" shell settings put secure stylus_handwriting_enabled 0 || true

# A receipt names a commit, so it can only speak for what that commit holds.
# Said now rather than after the flows have run.
dirty=$(git status --porcelain -- src App.tsx index.js app.json android package.json yarn.lock .maestro)
if [ -n "$dirty" ]; then
  echo "e2e: there are uncommitted changes, so a pass will not unlock a push."
  echo "     Commit first if this is the run before a pull request."
fi

# ---- the app, built from what is checked out --------------------------------
# Every run, not only when it is missing: a receipt that says this commit
# passed, written against an APK built three commits ago, is a lie. Gradle is
# incremental, so an unchanged rebuild is quick.
echo "e2e: building the release APK"
(cd android && ./gradlew assembleRelease --no-daemon -q)

# Install only when the build actually differs from what is on the device.
# Gradle leaves the APK untouched when nothing changed, so comparing the two
# files answers it: same bytes, same app, nothing to do. This matters beyond
# speed — a reinstall throws away the compiled dex, and the next launch pays
# for it all over again.
installed=$("$ADB" shell pm path "$APP_ID" 2>/dev/null | sed 's/^package://' | tr -d '\r')
if [ -n "$installed" ]; then
  on_device=$("$ADB" shell md5sum "$installed" 2>/dev/null | cut -d' ' -f1 | tr -d '\r')
  just_built=$(md5 -q "$APK" 2>/dev/null || md5sum "$APK" | cut -d' ' -f1)
fi

if [ -n "$installed" ] && [ "$on_device" = "$just_built" ]; then
  echo "e2e: $APP_ID is already this build"
else
  echo "e2e: installing $APP_ID"
  # Uninstall rather than install over the top: old copies pile up on the
  # emulator's data partition until INSTALL_FAILED_INSUFFICIENT_STORAGE.
  "$ADB" uninstall "$APP_ID" >/dev/null 2>&1 || true

  if ! out=$("$ADB" install -r "$APK" 2>&1); then
    echo "e2e: the install failed." >&2
    echo "$out" | sed 's/^/     /' >&2
    case "$out" in
      *INSUFFICIENT_STORAGE*)
        echo "" >&2
        echo "     The emulator is out of room. What it has:" >&2
        "$ADB" shell df -h /data 2>/dev/null | sed 's/^/     /' >&2
        echo "" >&2
        echo "     Clear it out:  adb shell pm trim-caches 999G" >&2
        echo "     Or wipe the AVD: Android Studio → Device Manager → Wipe Data." >&2
        echo "     A 2 GB data partition is too small for this app; 8 GB is not." >&2
        ;;
    esac
    exit 1
  fi
fi

# Whether or not it was reinstalled, the flows start from nothing. Onboarding
# has to be there to be walked, and a diary left over from the last run would
# make `remembers` pass without proving anything. This clears the data without
# touching the compiled dex, so the warm-up below is not undone.
"$ADB" shell pm clear "$APP_ID" >/dev/null

# ---- a warm-up run ----------------------------------------------------------
# The first launch after an install pays for dex compilation and the JIT, and
# on an emulator that is tens of seconds. Pay it here, once, rather than inside
# the first flow — where it does not read as a slow start, it reads as
# "Assertion is false", which is how eight green flows look when they are
# racing a cold device.
echo "e2e: warming up $APP_ID"
"$ADB" shell monkey -p "$APP_ID" -c android.intent.category.LAUNCHER 1 >/dev/null 2>&1

# Which key names the foreground app depends on the Android version —
# mResumedActivity alone missed an app that was plainly on screen — so take
# any of them, and fall back to the process simply being alive, which is all
# the warm-up actually needs.
up() {
  "$ADB" shell "dumpsys window 2>/dev/null; dumpsys activity activities 2>/dev/null" \
    | grep -E "mCurrentFocus|mFocusedApp|mResumedActivity|topResumedActivity" \
    | grep -q "$APP_ID" && return 0
  [ -n "$("$ADB" shell pidof "$APP_ID" 2>/dev/null | tr -d '\r')" ]
}

waited=0
until up; do
  waited=$((waited + 2))
  if [ "$waited" -gt 180 ]; then
    echo "e2e: $APP_ID never started in three minutes." >&2
    echo "     Launch it by hand and watch what it does — if it sits on the" >&2
    echo "     lime splash, that is the app, not the emulator." >&2
    exit 1
  fi
  sleep 2
done
# Resumed is not rendered: the JavaScript bundle still has to load and the
# splash has to hand over. Give it that before anything starts asserting.
sleep 15
"$ADB" shell am force-stop "$APP_ID"

# ---- the flows --------------------------------------------------------------
# Debug output into the repo rather than ~/.maestro, so a failure leaves its
# screenshots and command log somewhere findable — and somewhere a cloud
# session can read them. Gitignored.
DEBUG=.maestro/debug
rm -rf "$DEBUG"

# Keep the Mac awake for it. One run lost the emulator mid-flow, two minutes
# into waiting for a screenshot; sleep is the likely cause, not a proven one.
AWAKE=
command -v caffeinate >/dev/null 2>&1 && AWAKE="caffeinate -dims"

echo "e2e: running .maestro"
$AWAKE maestro --device "$SERIAL" test -e APP_ID="$APP_ID" --debug-output "$DEBUG" .maestro

if [ -n "$dirty" ]; then
  echo "e2e: all flows passed — no receipt, because of the uncommitted changes."
  exit 0
fi

# Only reached when every flow passed: maestro exits non-zero otherwise, and
# set -e stops us here.
printf '%s %s\n' "$(git rev-parse HEAD)" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" > "$RECEIPT"
echo "e2e: all flows passed — receipt written for $(git rev-parse --short HEAD)"
