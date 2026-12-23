O=$(dirname "$0")
mkdir -p "$O/tmp"
export TMPDIR="$PWD/$O/tmp"
rg -il 'canteen|room|index\.html' tests -g '*.test.mjs' |sort > "$O/files.list"
for i in 0 1 2 3; do
  awk "NR%4==$i" "$O/files.list" > "$O/tests-$i.list"
  (node --test --test-reporter=spec --test-concurrency=2 $(cat "$O/tests-$i.list") > "$O/tests-$i.log" 2>&1; echo $? > "$O/tests-$i.exit") &
done
wait
for i in 0 1 2 3; do grep -E '^ℹ (tests|pass|fail|duration_ms|skipped)|^✖' "$O/tests-$i.log" | tail -15;done
