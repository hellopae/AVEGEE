#!/bin/sh
# Re-render from local takes, then verify and compare both languages.
set -eu
mkdir -p work Trailer-V8
python3 titles.py
for lang in th en; do
  for duration in 15 140; do python3 render.py "$duration" "$lang"; done
done
python3 mix8.py
python3 finish.py
python3 compare.py
python3 audit.py
