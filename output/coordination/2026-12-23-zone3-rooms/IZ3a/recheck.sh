set -eu
D=$(dirname "$0")
for k in sala krata tarang ngiw lokan; do
 date
 echo "$k"
 bash "$D/go.sh" "$k"
 python3 "$D/review.py" "$k"
 cat "$D/$k.log" "$D/$k.path" "$D/$k.motion" "$D/$k.occupied"
done
python3 "$D/chains.py" tarang > "$D/chains.log"
node "$D/audit.mjs" sala krata tarang ngiw lokan | tee "$D/audit.log"
date
