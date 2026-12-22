set -eu
D=$(dirname "$0")
{ rg -il 'room|tea|krajok|canteen|index\.html|release-imports' tests -g '*.test.mjs'
  rg --files tests -g '*.test.mjs' | rg -i 'room|tea|krajok|canteen|index\.html|release-imports|fb6-c1'
} | sort -u > "$D/selected.txt"
node --test --test-concurrency=4 $(cat "$D/selected.txt") > "$D/results.log" 2>&1
