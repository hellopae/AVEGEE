set -eu
D=$(dirname "$0"); k=$1
bash "$D/tune.sh" "$k"
python3 "$D/testdata.py"
python3 "$D/capture.py" "$k" sheet > "$D/$k.refresh" 2>&1
python3 "$D/review.py" "$k"
