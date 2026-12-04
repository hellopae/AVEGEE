#!/usr/bin/env python3
"""N3b evidence (item 5): where can Yama stand ON a foreground wall / rail / building picture of a border route while the game draws him IN FRONT of it?
  python3 scripts/n3b-wall-audit.py <routes.json> [out-dir]     routes.json = node dump of ROUTE_GEOMETRY[*].{scenery.layers, walkMask} (see the N3b report)
A layer piece (src, x, y, w, h, depth) is drawn over every hero whose feet y < depth.  A walkable cell inside the piece's opaque pixels with y >= depth (and above the lowest opaque row of its column)
is a place where he stands inside the picture but is drawn in front = he looks like he walks on top of it.  Output: one row per piece with such cells (count, box)."""
import json, sys, os
import numpy as np
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def mask_of(m):
    flat = np.zeros(m['cols'] * m['rows'], np.uint8); i = 0; on = 0
    for r in m['runs']:
        if on: flat[i:i + r] = 1
        i += r; on ^= 1
    return flat.reshape(m['rows'], m['cols'])
def main(path, out=None):
    d = json.load(open(path)); rows = []
    for rid, r in d.items():
        W, H = r['size']; unit = W / 1672.0; mask = mask_of(r['mask'])
        for l in r['layers']:
            if l.get('sway'): continue
            f = os.path.join(ROOT, l['src'])
            if not os.path.exists(f): continue
            a = np.array(Image.open(f).convert('RGBA'))[..., 3] > 40
            x, y, w, h, dep = [v / unit for v in (l['x'], l['y'], l['w'], l['h'], l['depth'])]
            sd = l.get('stripDepth')
            depth_at = (lambda xx: sd['depths'][min(len(sd['depths']) - 1, int((xx - x) / (sd['unit'] / unit)))] / unit) if sd else (lambda xx: dep)
            ah, aw = a.shape
            X0, Y0 = int(np.floor(x)), int(np.floor(y)); X1, Y1 = int(np.ceil(x + w)), int(np.ceil(y + h))
            bad = []; behind = 0
            for yy in range(max(0, Y0), min(941, Y1)):
                for xx in range(max(0, X0), min(1672, X1)):
                    if not mask[yy, xx]: continue
                    px = int((xx + .5 - x) / w * aw); py = int((yy + .5 - y) / h * ah)
                    if not (0 <= px < aw and 0 <= py < ah) or not a[py, px]: continue
                    if yy < depth_at(xx + .5): behind += 1; continue
                    col = a[:, px]; low = (np.where(col)[0].max() + 1) / ah * h + y
                    if yy < low - 1.5: bad.append((xx, yy))
            if bad:
                bx = [b[0] for b in bad]; by = [b[1] for b in bad]
                rows.append(dict(route=rid, piece=os.path.basename(l['src']), depth=round(dep, 1) if not sd else 'strips', cells=len(bad), behind=behind, box=[min(bx), min(by), max(bx), max(by)]))
    rows.sort(key=lambda r: -r['cells'])
    for r in rows: print(json.dumps(r))
    if out: json.dump(rows, open(out, 'w'), indent=1)
if __name__ == '__main__': main(*sys.argv[1:])
