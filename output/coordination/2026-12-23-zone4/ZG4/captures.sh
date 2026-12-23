set -e
D=$(dirname "$0")
for mode in sheet motion empty entry edges viewer; do
 case $mode in
  sheet) python3 "$D/capture.py" sheet after >"$D/after.log" 2>&1;;
  motion) python3 "$D/capture.py" motion after >"$D/motion.log" 2>&1;;
  empty) python3 "$D/capture.py" empty >"$D/empty.log" 2>&1;;
  *) python3 "$D/$mode.py" >"$D/$mode.log" 2>&1;;
 esac
 echo "$mode OK"
done
