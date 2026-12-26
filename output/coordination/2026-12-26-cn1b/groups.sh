D=$(dirname "$0")
mkdir -p "$D/tmp"
export TMPDIR="$PWD/$D/tmp"
{ rg -il 'canteen|room|index\.html|release-imports' tests -g '*.test.mjs'; rg --files tests -g '*.test.mjs'|grep -Ei 'canteen|room|index\.html|release-imports'; }|LC_ALL=C sort -u > "$D/selected.txt"
wc -l "$D/selected.txt"
date
for i in 0 1 2 3; do
  awk "NR%4==$i" "$D/selected.txt" > "$D/tests-$i.list"
  (node --test --test-reporter=spec --test-concurrency=2 $(cat "$D/tests-$i.list") > "$D/tests-$i.log" 2>&1; echo $? > "$D/tests-$i.exit"; date) &
done
wait
for i in 0 1 2 3; do grep -E '^ℹ (tests|pass|fail|duration_ms|skipped|cancelled)|^✖' "$D/tests-$i.log" | tail -17;done
