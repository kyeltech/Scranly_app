#!/bin/sh
# The app's id, from the one place that decides it. Maestro runs outside the
# app, so it cannot ask the app what it is called; it is told, from here.
cd "$(dirname "$0")/.." || exit 1
id=$(sed -n 's/^[[:space:]]*applicationId[[:space:]]*"\([^"]*\)".*/\1/p' android/app/build.gradle)
if [ -z "$id" ]; then
  echo "app-id: no applicationId in android/app/build.gradle" >&2
  exit 1
fi
echo "$id"
