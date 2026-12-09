#!/usr/bin/env python3
"""N1: put the owner's walk areas of the three borders (w1 / w2 / w3, 3 Dec 2026) into the game.

  python3 scripts/build-border-walkmask-n1.py            # rewrites the walk mask of each border layout file from art-src/border-walkmask-n1/walkmask-*.png
  python3 scripts/build-border-walkmask-n1.py --check    # exits 1 if a layout file differs from the pictures (tests/n1-border-masks.test.mjs does the same in JS)

The pictures (white = floor, 1672x941 = the world grid of the route view) were made from the owner's red-on-art paintings by art-src/border-walkmask-n1/extract.py
(ORB/RANSAC registration on the border artwork, one connected floor).  This script only encodes them in the game's alternating-run format (first run = blocked, one cell per pixel).
It never touches artwork.  The old masks stay in src/frontier-walkmask-*.js (history; tests/b34-border34-owner-mask.test.mjs pins the 3-4 one)."""
import hashlib, json, re, sys
from pathlib import Path
from PIL import Image, ImageDraw
from fn1_border_art import MASK_CUTS
root = Path(__file__).resolve().parents[1]
src = root / 'art-src/border-walkmask-n1'
TARGETS = {
    '1-2': ('src/frontier-layout-th-asia.js',      re.compile(r'^(  walkMask:)\{"cols":\d+,"rows":\d+,"runs":\[[\d,]*\]\}(,)\s*$', re.M),            lambda j: r'\1' + j + r'\2'),
    '2-3': ('src/frontier-layout-asia-west.js',    re.compile(r'^export const BORDER23_WALK_MASK=Object\.freeze\(\{.*\}\);\s*$', re.M),                lambda j: 'export const BORDER23_WALK_MASK=Object.freeze(' + j + ');'),
    '3-4': ('src/frontier-layout-west-cyberhell.js', re.compile(r'^export const BORDER34_WALK_MASK=Object\.freeze\(\{.*\}\);\s*$', re.M),              lambda j: 'export const BORDER34_WALK_MASK=Object.freeze(' + j + ');'),
}
def encode(png, cuts):
    im = Image.open(png).convert('L'); assert im.size == (1672, 941), im.size
    draw = ImageDraw.Draw(im)
    for cut in cuts:
        draw.polygon(cut, fill=0)
    runs, cur, n = [], 0, 0
    for v in im.tobytes():
        v = int(v >= 128)
        if v == cur: n += 1
        else: runs.append(n); cur, n = v, 1
    runs.append(n)
    return json.dumps({'cols': 1672, 'rows': 941, 'runs': runs}, separators=(',', ':'))
bad = 0
for route, (rel, pattern, make) in TARGETS.items():
    png = src / f'walkmask-{route}.png'
    j = encode(png, MASK_CUTS[route])
    text = (root / rel).read_text()
    new, count = pattern.subn(lambda m: make(j).replace(r'\1', m.group(1) if m.lastindex else '').replace(r'\2', m.group(2) if m.lastindex and m.lastindex >= 2 else ''), text)
    assert count == 1, f'{rel}: {count} walk mask lines found'
    if '--check' in sys.argv:
        if new != text: print('DIFFERS', rel); bad += 1
        continue
    # keep a one-line provenance comment right above the mask (replace an earlier one)
    note = f'// N1 (3 Dec 2026): owner walk area w{route[0]} = art-src/border-walkmask-n1/walkmask-{route}.png, sha256 {hashlib.sha256(png.read_bytes()).hexdigest()[:16]}; FN1 rail cuts applied by scripts/build-border-walkmask-n1.py\n'
    new = re.sub(r'^ *// N1 \(3 Dec 2026\): owner walk area.*\n', '', new, flags=re.M)
    lines = new.split('\n')
    at = next(i for i, l in enumerate(lines) if ('BORDER23_WALK_MASK=' in l or 'BORDER34_WALK_MASK=' in l or l.startswith('  walkMask:')))
    if lines[at].startswith('  walkMask:'): lines.insert(at, '  ' + note.rstrip('\n'))
    else: lines.insert(at, note.rstrip('\n'))
    (root / rel).write_text('\n'.join(lines))
    print('wrote', rel, len(j) // 1024, 'KB of runs')
sys.exit(1 if bad else 0)
