set -eu
O=$(dirname "$0")
k=$1
python3 "$O/walk.py" "$k" > "$O/$k.walk"
python3 "$O/capture.py" "$k" sheet parity > "$O/$k.log" 2>&1
python3 "$O/paths.py" "$k" > "$O/$k.path" 2>&1
python3 "$O/motion.py" "$k" > "$O/$k.motion" 2>&1
case $k in tea|canteen) ;; *) python3 "$O/occupied.py" "$k" > "$O/$k.occupied" 2>&1 ;; esac
