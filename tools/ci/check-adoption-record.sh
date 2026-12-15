#!/usr/bin/env bash
# Read the adoption record and check it against the tree, because a row is evidence a run happened, not proof
# the file is in the tree. One adoption row was written while the copy it described never landed: the record
# said adopted, the tree carried the old bytes, and nothing compared the two.
#
# For every row:
#   exit 0  adopted       the file must exist and its sha256 must equal the recorded canonical digest
#   exit 4  not applicable the file must NOT be in the tree (a copy left behind is the dead weight the row
#                          was meant to avoid)
#   other                 a recorded failure, which is reported and is not an adoption
#
# usage: tools/ci/check-adoption-record.sh [<record>]
# exit: 0 every row describes the tree, 1 a row disagrees with the tree, 3 no record to read
set -uo pipefail
here="$(cd "$(dirname "$0")/../.." && pwd)"

# --self-test plants the four cases this reader exists for, in a directory of its own, and asserts the exit
# code of each. A checker that has only ever passed is a claim; these are the shapes that have to go red.
if [ "${1:-}" = "--self-test" ]; then
  st=$(mktemp -d) || { echo "SELF-TEST: no temp dir"; exit 3; }
  trap 'rm -rf "$st"' EXIT
  printf 'body\n' > "$st/kept.mjs"
  good=$(sha256sum "$st/kept.mjs" | cut -d' ' -f1)
  printf 'body\n' > "$st/also.mjs"
  run() { ADOPT_ROOT="$st" bash "$0" "$1" >/dev/null 2>&1; echo $?; }
  printf 'path\tcanonical_sha256\texit\tfirst_line\nkept.mjs\t%s\t0\tok\n' "$good" > "$st/ok.tsv"
  printf 'path\tcanonical_sha256\texit\tfirst_line\nkept.mjs\t%s\t0\tok\n' "$(printf 'x%.0s' $(seq 64))" > "$st/wrong.tsv"
  printf 'path\tcanonical_sha256\texit\tfirst_line\nmissing.mjs\t%s\t0\tok\n' "$good" > "$st/absent.tsv"
  printf 'path\tcanonical_sha256\texit\tfirst_line\nalso.mjs\t%s\t4\tNOT APPLICABLE: x\n' "$good" > "$st/na.tsv"
  a=$(run "$st/ok.tsv"); b=$(run "$st/wrong.tsv"); c=$(run "$st/absent.tsv"); d=$(run "$st/na.tsv")
  ok=1
  [ "$a" = 0 ] || { echo "SELF-TEST FAIL: a row that matches the tree must pass, got exit $a"; ok=0; }
  [ "$b" = 1 ] || { echo "SELF-TEST FAIL: a recorded digest that disagrees with the file must fail, got exit $b"; ok=0; }
  [ "$c" = 1 ] || { echo "SELF-TEST FAIL: an adopted row with no file must fail, got exit $c"; ok=0; }
  [ "$d" = 1 ] || { echo "SELF-TEST FAIL: a not-applicable row with a copy behind it must fail, got exit $d"; ok=0; }
  [ "$ok" = 1 ] && echo "SELFTEST PASS: a matching row passes, and a wrong digest, a missing file and a not-applicable copy each fail"
  exit $(( ok == 1 ? 0 : 1 ))
fi

record="${1:-$here/tools/ci/adoption-record.tsv}"
[ -f "$record" ] || { echo "COULD-NOT-RUN: no adoption record at $record"; exit 3; }
root="${ADOPT_ROOT:-$here}"

rows=0; adopted=0; na=0; needs=0; failed=0; bad=0
while IFS=$'\t' read -r path sha rc first || [ -n "${path:-}" ]; do
  [ "${path:-}" = path ] && continue
  [ -n "${path:-}" ] || continue
  rows=$((rows+1))
  file="$root/$path"
  case "$rc" in
    4)
      na=$((na+1))
      if [ -e "$file" ]; then
        echo "FAIL: $path is recorded NOT APPLICABLE and is in the tree"
        bad=$((bad+1))
      fi
      ;;
    0)
      adopted=$((adopted+1))
      if [ ! -f "$file" ]; then
        echo "FAIL: $path is recorded adopted and is not in the tree"
        bad=$((bad+1))
        continue
      fi
      got=$(sha256sum "$file" | cut -d' ' -f1)
      if [ "$got" != "$sha" ]; then
        echo "FAIL: $path is recorded at $sha and the tree holds $got"
        bad=$((bad+1))
      fi
      ;;
    3)
      needs=$((needs+1))
      echo "NOTE: $path is recorded needs-proof - a real drift this repository cannot measure yet: $first"
      ;;
    *)
      failed=$((failed+1))
      echo "NOTE: $path is recorded with exit $rc, which is not an adoption: $first"
      ;;
  esac
done < "$record"

echo "adoption record: $rows row(s), $adopted adopted, $na not applicable, $needs needs-proof, $failed recorded failure(s), $bad disagreement(s)"
[ "$bad" = 0 ] || { echo "FAIL: $bad row(s) do not describe the tree"; exit 1; }
echo "PASS every adopted row matches the file in the tree, and no not-applicable row has a copy behind it"
