set -e
D=$(dirname "$0")
z=$1
node "$D/service.mjs" "$z" before >"$D/$z-service.log" 2>&1
node "$D/service.mjs" "$z" >>"$D/$z-service.log" 2>&1
cmp "$D/$z-before-service.json" "$D/$z-after-service.json"
node "$D/sweep.mjs" "$z" >"$D/$z-sweep.log"
