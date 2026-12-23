D=$(dirname "$0")
export TMPDIR="$PWD/$D/tmp"
mkdir -p "$TMPDIR"
rg -il 'frontier|courtyard|fb7|index.{0,3}html|helpers/(release-imports|m2-map|quest-hire)' tests -g '*.test.mjs' | sort > "$D/tests.txt"
node --test --test-concurrency=6 $(cat "$D/tests.txt") > "$D/tests.log" 2>&1
echo "tests rc=$?"
node tests/b3-balance.mjs > "$D/b3-balance.log" 2>&1
echo "b3 rc=$?"
