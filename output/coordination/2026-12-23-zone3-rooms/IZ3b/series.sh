set -eu
D=$(dirname "$0")
for k in dab lan krajok sawan tea canteen; do
while [ -f "$D/recheck.running" ]; do sleep 2; done
 if [ ! -f "$D/$k.first-timing" ]; then
   cp "$D/$k.timing" "$D/$k.first-timing"
   cp "$D/$k/times.json" "$D/$k/first-times.json"
 fi
 date; uptime
 python3 "$D/timing.py" "$k" > "$D/$k.timing" 2>&1
 echo "$k"; tail -1 "$D/$k.timing"
done
date
