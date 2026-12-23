set -eu
D=$(dirname "$0")
k=$1
date
bash "$D/go.sh" "$k"
python3 "$D/css.py" "$k" > "$D/$k.css" 2>&1
python3 "$D/timing.py" "$k" > "$D/$k.timing" 2>&1
date
