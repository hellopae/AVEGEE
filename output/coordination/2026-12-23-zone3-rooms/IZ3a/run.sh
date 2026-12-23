set -eu
D=$(dirname "$0"); k=$1
python3 "$D/apply.py"
python3 "$D/bake.py" "$k"
python3 "$D/walk.py" "$k" > "$D/$k.walk"
node "$D/exact.mjs" "$k" > "$D/$k.exact"
bash "$D/go.sh" "$k"
python3 "$D/timing.py" "$k" > "$D/$k.timing" 2>&1
