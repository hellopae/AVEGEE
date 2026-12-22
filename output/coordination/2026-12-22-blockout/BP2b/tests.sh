set -eu
dir=$(dirname "$0")
both=$(printf 'tests/%s.test.mjs ' f12-input n1-border-walking b12-border-pilot dungeon-patrols dungeon-view g3b-frontier-challenge)
usual=$(printf 'tests/%s.test.mjs ' bp1-route-blockout e2-frontier-nav e6-border-trees fn1-border frontier-navigation m2-route-geometry n3b pf3-frontier-layers c1-frontier-grounding frontier-view-metrics t3-border-zoom hero-walking yama-animation-live yama-size-a7)
node --test $both $usual >"$dir/tests.log" 2>&1
node --import 'data:text/javascript,globalThis.location={search:"?blockout=1"}' --test $both >"$dir/tests-on.log" 2>&1
