set -eu
D=$(dirname "$0")
export D
for k in sala krata tarang ngiw lokan; do
 python3 "$D/walk.py" "$k" > "$D/$k.walk"
 python3 "$D/paths.py" "$k" > "$D/$k.path"
 if [ "$k" != ngiw ]; then
  python3 "$D/capture.py" "$k" sheet parity > "$D/$k.log" 2>&1
  python3 "$D/extreme.py" "$k" > "$D/$k.corners"
 fi
done
cat "$D/"*.path > "$D/paths.log"
cat "$D/"*.corners > "$D/extreme.log"
python3 "$D/overview.py"
python3 "$D/coverage.py" > "$D/coverage.log"
