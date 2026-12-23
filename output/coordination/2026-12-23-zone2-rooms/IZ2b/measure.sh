set -eu
D=$(dirname "$0")
for k in dab lan krajok sawan tea canteen; do
  python3 "$D/timing.py" "$k" > "$D/$k.timing" 2>&1
  tail -1 "$D/$k.timing"
done
