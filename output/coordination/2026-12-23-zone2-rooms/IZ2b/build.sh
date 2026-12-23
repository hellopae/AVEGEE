set -eu
O=$(dirname "$0")
k=$1
python3 "$O/cuts.py" "$k" > "$O/$k.cuts"
python3 "$O/apply.py"
python3 "$O/bake.py" "$k"
bash "$O/go.sh" "$k"
