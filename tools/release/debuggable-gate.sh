#!/usr/bin/env bash
# THE APK IS DEBUGGABLE ONLY IF ITS MANIFEST SAYS SO.
#
# This gate used to be one line in the build workflow:
#     aapt2 dump xmltree --file AndroidManifest.xml "$APK" | grep -qi debuggable
# and aapt2 prints that attribute whether it is true or false:
#     A: http://schemas.android.com/apk/res/android:debuggable(0x0101000f)=false
# so a manifest that correctly declares `debuggable false` matched the grep and failed the gate. That is
# what turned run 52146240461 red on a build whose only change was the fix for the defect the gate names,
# and what refused the publish twice. A check that cannot pass once the defect is fixed is the same defect
# as one that cannot fail.
#
# The rule now: the APK is debuggable when the attribute is present and true. An absent attribute is the
# platform default, which is not debuggable, so it passes - most release APKs never write it at all.
#
#   tools/release/debuggable-gate.sh <apk>        exit 1 when debuggable, 0 when not
#   tools/release/debuggable-gate.sh --self-test  build both fixtures and prove it fires and does not
set -uo pipefail

find_aapt2() {
  local c
  for c in "${AAPT2:-}" "$(command -v aapt2 || true)" $(ls "${ANDROID_HOME:-/nonexistent}"/build-tools/*/aapt2 2>/dev/null | sort -V | tail -1); do
    [ -n "$c" ] && [ -x "$c" ] && { echo "$c"; return 0; }
  done
  return 1
}

read_debuggable() {  # $1 apk, $2 aapt2 -> prints the attribute line when true, nothing otherwise
  "$2" dump xmltree --file AndroidManifest.xml "$1" 2>/dev/null \
    | grep -E 'android:debuggable\(0x0101000f\)=true' || true
}

if [ "${1:-}" = "--self-test" ]; then
  A=$(find_aapt2) || { echo "COULD-NOT-RUN: no aapt2 on this machine, so the gate's two fixtures were not built"; exit 3; }
  JAR=$(ls "${ANDROID_HOME:-/nonexistent}"/platforms/*/android.jar 2>/dev/null | tail -1)
  [ -n "$JAR" ] || { echo "COULD-NOT-RUN: no android.jar, so the fixtures cannot be linked"; exit 3; }
  T=$(mktemp -d)
  mk() { printf '<?xml version="1.0" encoding="utf-8"?>\n<manifest xmlns:android="http://schemas.android.com/apk/res/android" package="dev.aethongroup.fixture">\n  <application %s android:label="fixture"/>\n</manifest>\n' "$2" > "$T/$1.xml"; "$A" link -o "$T/$1.apk" --manifest "$T/$1.xml" -I "$JAR" >/dev/null 2>&1 || { echo "COULD-NOT-RUN: linking the $1 fixture failed"; exit 3; }; }
  mk false 'android:debuggable="false"'
  mk true  'android:debuggable="true"'
  mk absent ''
  rc=0
  if read_debuggable "$T/false.apk" "$A" | grep -q .; then echo "FAIL self-test: a manifest that says debuggable=false was read as debuggable"; rc=1; else echo "PASS self-test: debuggable=false is not debuggable"; fi
  if read_debuggable "$T/true.apk" "$A" | grep -q .; then echo "PASS self-test: debuggable=true is debuggable"; else echo "FAIL self-test: a manifest that says debuggable=true was read as not debuggable"; rc=1; fi
  if read_debuggable "$T/absent.apk" "$A" | grep -q .; then echo "FAIL self-test: an absent attribute was read as debuggable"; rc=1; else echo "PASS self-test: an absent attribute is the platform default, not debuggable"; fi
  rm -rf "$T"
  exit $rc
fi

APK=${1:-}
[ -n "$APK" ] && [ -f "$APK" ] || { echo "COULD-NOT-RUN: no APK at '${APK:-}' - nothing was read"; exit 3; }
A=$(find_aapt2) || { echo "COULD-NOT-RUN: no aapt2 on this machine, so the manifest of $APK was not read"; exit 3; }
VARIANT=$(basename "$(dirname "$APK")")
LINE=$(read_debuggable "$APK" "$A")
if [ -n "$LINE" ]; then
  echo "FAIL: the release APK is debuggable - aapt2 reads android:debuggable=true in the manifest of $(basename "$APK"), built from the '$VARIANT' variant: $LINE"
  exit 1
fi
echo "note: aapt2 reads no android:debuggable=true in $(basename "$APK") (variant '$VARIANT'), so it is not debuggable"
exit 0
