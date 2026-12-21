#!/bin/sh
# Fresh shots in both languages. Run inside trailer-v8.
set -eu
mkdir -p takes/th takes/en work Trailer-V8
take(){
  file="work/$LANGUAGE8-$1-$2-${3:-main}"
  echo "$(date +%T) $file"
  python3 -u "$@" > "$file.log" 2>&1 || { tail -12 "$file.log"; exit 1; }
}
export LANGUAGE8
if [ "$#" = 0 ]; then set -- th en; fi
for LANGUAGE8 do
  for task in rooms mirror maps; do take "$task.py" th; done
  for cmd in blade fire flameCharge; do take battles.py th "$cmd"; done
  take battles.py west spear
  for zone in th asia west cyberhell; do take battles.py "$zone" guard; done
  for stage in 4 5 7 8 9 10; do take col.py west "$stage"; done
  take battles.py cyberhell ending
  take extra.py th
  take cases.py th
  for zone in th asia west cyberhell; do take battles.py "$zone" team; done
  take battles.py th hanuman
  take battles.py asia wukong
  take battles.py west musashi
  take battles.py cyberhell combo
done
