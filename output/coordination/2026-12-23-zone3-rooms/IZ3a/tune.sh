set -eu
D=$(dirname "$0"); k=$1
python3 "$D/apply.py"
python3 "$D/bake.py" "$k"
python3 "$D/walk.py" "$k" > "$D/$k.walk"
tail -15 "$D/$k.walk" | cut -c 1-265
node "$D/exact.mjs" "$k" | tee "$D/$k.exact"
