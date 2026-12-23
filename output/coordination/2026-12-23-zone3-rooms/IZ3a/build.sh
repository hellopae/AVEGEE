set -eu
D=$(dirname "$0")
k=$1
python3 "$D/apply.py"
python3 "$D/cuts.py" "$k" > "$D/$k.cuts"
python3 "$D/bake.py" "$k"
python3 "$D/walk.py" "$k" | tee "$D/$k.walk"
node "$D/exact.mjs" "$k"
