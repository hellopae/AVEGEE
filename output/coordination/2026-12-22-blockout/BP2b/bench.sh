set -eu
export D=$(dirname "$0")
for dpr in 1 2;do
 for phase in before after; do
  python3 "$D"/capture.py "$phase" "$dpr" perf
 done
done
