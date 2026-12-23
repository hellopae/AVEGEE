set -eu
D=$(dirname "$0")
{ rg -il 'room|tea|krajok|canteen|index\.html|release-imports|pot-souls' tests -g '*.test.mjs'
  rg --files tests -g '*.test.mjs' | rg -i 'room|tea|krajok|canteen|index\.html|release-imports|fb6-c1|pot-souls'
} | sort -u > "$D/selected.txt"
awk '{print > (d "/group-" NR%3 ".txt")}' d="$D" "$D/selected.txt"
pids=""
for i in 0 1 2; do
 (node --test --test-concurrency=1 $(cat "$D/group-$i.txt") > "$D/group-$i.log" 2>&1) &
 pids="$pids $!"
done
rc=0
for id in $pids; do wait "$id" || rc=1; done
tail -n 9 "$D"/group-*.log
exit "$rc"
