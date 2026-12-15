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
record="${1:-$here/tools/ci/adoption-record.tsv}"
[ -f "$record" ] || { echo "COULD-NOT-RUN: no adoption record at $record"; exit 3; }

rows=0; adopted=0; na=0; failed=0; bad=0
while IFS=$'\t' read -r path sha rc first || [ -n "${path:-}" ]; do
  [ "${path:-}" = path ] && continue
  [ -n "${path:-}" ] || continue
  rows=$((rows+1))
  file="$here/$path"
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
    *)
      failed=$((failed+1))
      echo "NOTE: $path is recorded with exit $rc, which is not an adoption: $first"
      ;;
  esac
done < "$record"

echo "adoption record: $rows row(s), $adopted adopted, $na not applicable, $failed recorded failure(s), $bad disagreement(s)"
[ "$bad" = 0 ] || { echo "FAIL: $bad row(s) do not describe the tree"; exit 1; }
echo "PASS every adopted row matches the file in the tree, and no not-applicable row has a copy behind it"
