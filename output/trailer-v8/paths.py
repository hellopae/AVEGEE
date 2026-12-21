from pathlib import Path
HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[1]
OUT=HERE/'Trailer-V8'

W,H=1920,1080
BROWSER=next((str(p) for p in (HERE/'source/tmp/browser/chrome-headless-shell',
 HERE/'work/chrome-headless-shell-mac-x64/chrome-headless-shell') if p.exists()),None)
