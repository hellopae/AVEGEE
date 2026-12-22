set -eu
D=$(dirname "$0")
for k in sala krata tarang ngiw lokan; do
 python3 "$D/capture.py" "$k" timing > "$D/$k.timing" 2>&1
 echo "$k"; cat "$D/$k.timing"
done
