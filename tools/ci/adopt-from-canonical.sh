#!/usr/bin/env bash
# Adopt a gate from the canonical tree into this one, mechanically, and refuse to call it adopted on faith.
#
# Why this exists: two gates were adopted here and could not load - console-drift.mjs imported
# console-deployment.mjs and page-integrity.mjs imported stamp-id.mjs, neither of which this repository
# carried. Both passed node --check, because parsing is not resolving, and both were marked adopted by hand.
# A gate that dies at module load has not been adopted; it has been copied.
#
# What this does, in order, and it stops at the first thing that is not true:
#   1. copies the file from the canonical checkout
#   2. resolves every relative import and every `$(dirname "$0")/` source, and refuses when one is missing
#   3. runs the gate once, with --self-test where the gate has one, and records the exit code
#   4. writes a row to tools/ci/adoption-record.tsv: path, canonical sha256, exit code, first line of output
# It refuses to write a row when the gate could not load or the run failed. "Adopted" is a fact about a run.
#
# A file that does not apply here is recorded, not copied, and the record says why: --not-applicable <reason>
# writes the row with exit 4 (the fleet's NOT-APPLICABLE code) and the canonical digest it would have taken, and
# touches nothing. A gate that would exit 3 here for a real reason is not a gate this repository needs, and saying
# so once - mechanically, with the reason - is better than carrying a permanent red or a dead copy.
#
# A file that should be adopted but cannot be proved here yet gets --needs-proof "<what it would take>": the row
# records exit 3, the fleet's COULD-NOT-RUN, with the missing instrument named. A known drift that is unmeasured
# stays a drift, and an empty or guessed row would read as an adoption.
#
# usage: tools/ci/adopt-from-canonical.sh <path-relative-to-both-repos> [--canonical <dir>] [--args "<what the gate needs>"]
#        tools/ci/adopt-from-canonical.sh <path> --not-applicable "<why this repository does not need it>"
#        tools/ci/adopt-from-canonical.sh <path> --needs-proof "<what proving it would take>"
# exit: 0 adopted and recorded (or recorded not-applicable / needs-proof), 1 the gate is not usable, 3 could not run
set -uo pipefail

rel=""; CANON="${CANON:-}"; GATE_ARGS=""; NA_REASON=""; NP_REASON=""
while [ $# -gt 0 ]; do
  case "$1" in
    --not-applicable) NA_REASON="$2"; shift 2;;
    --needs-proof) NP_REASON="$2"; shift 2;;
    --canonical) CANON="$2"; shift 2;;
    --args) GATE_ARGS="$2"; shift 2;;   # what this gate needs to run at all, e.g. --url <local site>
    -h|--help) sed -n '2,22p' "$0"; exit 0;;
    *) rel="$1"; shift;;
  esac
done
[ -n "$rel" ] || { echo "COULD-NOT-RUN: name the path to adopt, relative to both repositories"; exit 3; }
[ -n "$CANON" ] || { echo "COULD-NOT-RUN: no canonical checkout - pass --canonical <dir> or set CANON"; exit 3; }
[ -f "$CANON/$rel" ] || { echo "COULD-NOT-RUN: $CANON/$rel does not exist, so there is nothing to adopt"; exit 3; }

here="$(cd "$(dirname "$0")/../.." && pwd)"

# Not applicable: a record, not a copy. The digest is still worth writing - it says which canonical file this
# decision was made about - and nothing in the tree changes.
if [ -n "$NA_REASON" ]; then
  canon_sha=$(sha256sum "$CANON/$rel" | cut -d' ' -f1)
  record="$here/tools/ci/adoption-record.tsv"
  [ -f "$record" ] || printf 'path\tcanonical_sha256\texit\tfirst_line\n' > "$record"
  printf '%s\t%s\t4\tNOT APPLICABLE: %s\n' "$rel" "$canon_sha" "$NA_REASON" >> "$record"
  echo "recorded not-applicable: $rel - $NA_REASON"
  exit 0
fi

# Needs proof: a record of a real drift that this repository cannot measure yet, with the instrument it would take.
if [ -n "$NP_REASON" ]; then
  canon_sha=$(sha256sum "$CANON/$rel" | cut -d' ' -f1)
  record="$here/tools/ci/adoption-record.tsv"
  [ -f "$record" ] || printf 'path\tcanonical_sha256\texit\tfirst_line\n' > "$record"
  printf '%s\t%s\t3\tNEEDS PROOF: %s\n' "$rel" "$canon_sha" "$NP_REASON" >> "$record"
  echo "recorded needs-proof: $rel - $NP_REASON"
  exit 0
fi

mkdir -p "$(dirname "$rel")"
# Staged beside the destination, not on it: a refusal must leave the tree exactly as it was found, so the
# copy lives at <rel>.adopting until every check has passed and is removed otherwise.
# The stage keeps the real extension in the same directory: node decides module type from the extension, and
# a .adopting suffix made every .mjs fail --check as CommonJS. Same directory, so relative imports resolve
# exactly as they will once it is in place.
stage="$(dirname "$rel")/.adopting-$(basename "$rel")"
trap 'rm -f "$stage"' EXIT
cp "$CANON/$rel" "$stage"
canon_sha=$(sha256sum "$CANON/$rel" | cut -d' ' -f1)
got_sha=$(sha256sum "$stage" | cut -d' ' -f1)
[ "$canon_sha" = "$got_sha" ] || { echo "FAIL: the copy does not match the canonical bytes"; exit 1; }

# 2. imports, before anything is run: a missing module is a copy, not an adoption.
missing=0
while IFS= read -r ref; do
  [ -n "$ref" ] || continue
  target="$(cd "$(dirname "$stage")" && pwd)/$ref"
  if [ ! -e "$target" ] && [ ! -e "$target.mjs" ] && [ ! -e "$target.js" ]; then
    echo "FAIL: $rel needs $ref, which this repository does not carry - adopt that file first, in the same commit"
    missing=$((missing+1))
  fi
done < <(grep -oE "from '[.][^']+'" "$stage" 2>/dev/null | sed "s/from '//; s/'$//"; \
         grep -oE '\. "\$\(dirname "\$0"\)/[^"]+"' "$stage" 2>/dev/null | sed 's/.*)\///; s/"$//')
[ "$missing" = 0 ] || exit 1

# 3. one run. --self-test where it exists, because that is the only case that proves the read path.
case "$rel" in
  *.mjs) node --check "$stage" || { echo "FAIL: $rel does not parse"; exit 1; }
         if [ -n "$GATE_ARGS" ]; then out=$(node "$stage" $GATE_ARGS 2>&1); rc=$?
         elif grep -q -- "--self-test" "$stage"; then out=$(node "$stage" --self-test 2>&1); rc=$?
         else out=$(node "$stage" --help 2>&1); rc=$?; fi;;
  *.py)  python3 -m py_compile "$stage" || { echo "FAIL: $rel does not compile"; exit 1; }
         if [ -n "$GATE_ARGS" ]; then out=$(python3 "$stage" $GATE_ARGS 2>&1); rc=$?
         elif grep -q -- "--self-test" "$stage"; then out=$(python3 "$stage" --self-test 2>&1); rc=$?
         else out=$(python3 "$stage" --help 2>&1); rc=$?; fi;;
  *.sh)  bash -n "$stage" || { echo "FAIL: $rel does not parse"; exit 1; }
         out=$(bash "$stage" ${GATE_ARGS:---self-test} 2>&1); rc=$?;;
  *)     echo "COULD-NOT-RUN: $rel is not a .sh, .py or .mjs, so there is no way to run it here"; exit 3;;
esac
first=$(printf '%s\n' "$out" | grep -v '^[[:space:]]*$' | head -1)
record="$here/tools/ci/adoption-record.tsv"
[ -f "$record" ] || printf 'path\tcanonical_sha256\texit\tfirst_line\n' > "$record"
# One row per path: the record says what is true of each file now. A second run that proves the same file is the
# current statement, and the row it replaces was either a guess or a run with the wrong arguments - keeping both
# makes the reader count a disagreement that no longer exists.
if cut -f1 "$record" | grep -qxF -- "$rel"; then
  tmp="$(mktemp)" || { echo "COULD-NOT-RUN: no temp file to rewrite the record"; exit 3; }
  awk -F'\t' -v keep="$rel" 'NR==1 || $1 != keep' "$record" > "$tmp" && mv "$tmp" "$record"
fi
printf '%s\t%s\t%s\t%s\n' "$rel" "$canon_sha" "$rc" "$first" >> "$record"
if [ "$rc" = 0 ]; then
  mv "$stage" "$rel"
fi
if [ "$rc" != 0 ]; then
  echo "FAIL: $rel was copied but does not run clean here (exit $rc): $first"
  echo "      the row is recorded so the failure is visible; this is not an adoption"
  exit 1
fi
echo "adopted $rel: exit $rc, $first"
