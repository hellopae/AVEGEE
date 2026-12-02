#!/usr/bin/env python3
"""E1 · bake the water-flow field and the torch anchors of the repainted borders 2-3 (v5) and 3-4 (v3) from the pictures themselves.

  python3 scripts/bake-border-flow.py 23|34 [overlay_dir]

Water is found by colour + vertical-streak texture on the 1672x941 world grid (836x470 cells), then kept only inside the hand-drawn BOXES
below (the pictures also contain cyan glass tubes, crystals and mist that must not flow) and never on a walkable cell of the route's
owner walk mask (exported by the caller as walk<route>.bin = 1672*941 bytes, or read from src via node).
Output encoding is the one of town-flow.js: R = kind*40 (4 river, 5 fall, 2 lava), G/B = 128 + 127*(dx,dy) downstream.
Torch flames are small saturated bright-orange blobs; their centres are written as world fractions to <out>/torches-<route>.json."""
import json, subprocess, sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ROOT = Path(__file__).resolve().parents[1]
W, H = 836, 470          # flow cells; one cell = 2 world units of the 1672x941 route world
# (mode, dir, [x0,y0,x1,y1] in 1672x941 world units).  mode: fall = vertical streaks only (kind 5), river = cyan/blue pools (kind 4), mix = both.
BOXES = {
 '23': ('img/frontier-route/zone2-3-v5/overview.webp', [
  ('fall', (0, 1), (480, 150, 530, 260)),        # waterfall below the first pavilion
  ('mix',  (-.3, 1), (370, 20, 520, 130)),       # top pools and small falls under the upper shrine
  ('fall', (0, 1), (90, 455, 150, 575)),         # left cliff fall
  ('river', (-.5, .85), (20, 570, 340, 720)),    # left terraced pools and their falls
  ('mix',  (0, 1), (390, 500, 490, 640)),        # fall under the left arched bridge
  ('mix',  (0, 1), (700, 490, 780, 600)),        # fall beside the dragon-cave bridge
  ('mix',  (-.15, 1), (800, 420, 1070, 575)),    # fall behind the dragon cave
  ('mix',  (-.3, 1), (580, 720, 700, 860)),      # lower fall
  ('river', (-.7, .7), (300, 780, 720, 941)),    # bottom river with ice floes
  ('mix',  (-.35, 1), (1430, 150, 1672, 300)),   # top-right falls and river
  ('fall', (0, 1), (1540, 20, 1672, 110)),
  ('fall', (0, 1), (1620, 380, 1672, 500)),
  ('fall', (0, 1), (1300, 620, 1370, 700)),      # fall beside the east gate
 ]),
 '34': ('img/frontier-route/zone3-4-v3/overview.webp', [
  ('mix',  (0, 1), (400, 40, 510, 190)),         # falls under the upper-left bridge
  ('mix',  (-.4, 1), (100, 330, 480, 780)),      # left frozen river and falls
  ('mix',  (-.2, 1), (410, 760, 520, 941)),      # bottom fall
  ('mix',  (-.3, 1), (560, 440, 680, 560)),      # fall beside the colosseum
  ('river', (-.7, .7), (480, 540, 640, 700)),    # stream under the colosseum
  ('fall', (0, 1), (1060, 200, 1160, 340)),      # fall beside the water wheel
  ('fall', (0, 1), (1260, 360, 1330, 420)),
 ]),
}

def walk_mask(route):
    p = Path(sys.argv[3] if len(sys.argv) > 3 else '/tmp') / f'walk{route}.bin'
    if p.exists():
        return np.fromfile(p, np.uint8).reshape(941, 1672) > 0
    js = ('import {BORDER%(r)s_WALK_MASK as M} from "%(root)s/src/%(f)s";const a=new Uint8Array(M.cols*M.rows);let i=0,v=0;'
          'for(const r of M.runs){a.fill(v,i,i+r);i+=r;v^=1;}process.stdout.write(Buffer.from(a));') % {
          'r': route, 'root': ROOT, 'f': 'frontier-layout-asia-west.js' if route == '23' else 'frontier-layout-west-cyberhell.js'}
    out = subprocess.run(['node', '--input-type=module', '-e', js], capture_output=True, check=True).stdout
    return np.frombuffer(out, np.uint8).reshape(941, 1672) > 0

def main(route, overlay_dir=None):
    src, boxes = BOXES[route]
    im = Image.open(ROOT / src).convert('RGB')
    rgb = np.asarray(im.resize((W, H), Image.LANCZOS)).astype(float) / 255
    r, g, b = rgb.transpose(2, 0, 1)
    mx, mn = rgb.max(2), rgb.min(2); sat = (mx - mn) / (mx + 1e-6); d = mx - mn + 1e-9
    hue = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    walk = walk_mask(route)
    walk_c = ndi.binary_dilation(np.asarray(Image.fromarray(walk.astype(np.uint8) * 255).resize((W, H), Image.NEAREST)) > 0, iterations=3)
    cyan = (hue > 170) & (hue < 212) & (sat > .45) & (mx > .5)
    gray = (rgb * [.3, .59, .11]).sum(2)
    gx, gy = ndi.sobel(gray, axis=1), ndi.sobel(gray, axis=0)
    jxx, jyy = ndi.uniform_filter(gx * gx, size=(15, 5)), ndi.uniform_filter(gy * gy, size=(15, 5))
    vert = (jxx > 2.2 * jyy) & (jxx > .02)
    blue = (b > r + .12) & (b > .45) & (sat > .12)
    fall = blue & vert & (mx > .55)
    water = ndi.binary_closing(ndi.binary_opening((cyan | fall) & ~walk_c), iterations=2)
    lab, n = ndi.label(water)
    kind = np.zeros((H, W), np.uint8); dx = np.zeros((H, W)); dy = np.zeros((H, W))
    for mode, (ddx, ddy), (x0, y0, x1, y1) in boxes:
        sl = (slice(y0 // 2, y1 // 2), slice(x0 // 2, x1 // 2))
        m = np.zeros((H, W), bool); m[sl] = water[sl]
        vv = ndi.binary_dilation(vert, iterations=2)
        k = np.where(vv, 5, 4) if mode == 'mix' else np.full((H, W), 5 if mode == 'fall' else 4)
        if mode == 'fall': m &= vv
        # drop specks: a cell needs >= 3 neighbours of the same box mask
        m &= ndi.uniform_filter(m.astype(float), size=3) > .3
        free = m & (kind == 0)
        kind[free] = k[free]
        v = np.array([ddx, ddy], float); v /= np.linalg.norm(v)
        dx[free] = v[0]; dy[free] = v[1]
    rgba = np.zeros((H, W, 3), np.uint8)
    rgba[..., 0] = kind * 40; rgba[..., 1] = np.rint(128 + 127 * dx); rgba[..., 2] = np.rint(128 + 127 * dy)
    rgba[kind == 0, 1:] = 128
    out = ROOT / ('img/frontier-route/zone2-3-v5-flow.webp' if route == '23' else 'img/frontier-route/zone3-4-v3-flow.webp')
    Image.fromarray(rgba, 'RGB').save(out, lossless=True, quality=100, method=6)
    # safety: no flowing cell on a walkable world cell
    wk = np.asarray(Image.fromarray(walk.astype(np.uint8) * 255).resize((W, H), Image.NEAREST)) > 0
    print(route, 'cells', int((kind > 0).sum()), 'falls', int((kind == 5).sum()), 'rivers', int((kind == 4).sum()), 'on walkable', int(((kind > 0) & wk).sum()), '->', out.name)
    # torches
    big = np.asarray(im).astype(float) / 255
    R, G, B = big.transpose(2, 0, 1)
    fl = (R > .96) & (G > .35) & (G < .92) & (B < .12)
    l2, n2 = ndi.label(ndi.binary_dilation(fl, iterations=7))
    near = ndi.distance_transform_edt(~walk)        # a rim torch stands within ~40 world units of the walkable road; foliage and lava do not
    torches = []
    for i, sl in enumerate(ndi.find_objects(l2)):
        comp = (l2[sl] == i + 1) & fl[sl]
        a = comp.sum()
        hh, ww = sl[0].stop - sl[0].start, sl[1].stop - sl[1].start
        if a < 40 or a > 6000 or hh < 14 or hh > 200 or ww > 160: continue
        ys, xs = np.nonzero(comp)
        cx, cy = int(xs.mean() + sl[1].start) // 2, int(ys.max() + sl[0].start) // 2
        if near[min(940, cy), min(1671, cx)] > 38 or ((route == '23' and cy < 150)): continue
        torches.append([round((xs.mean() + sl[1].start) / big.shape[1], 4), round(float(ys.max() + sl[0].start) / big.shape[0], 4), round(float(ys.max() - ys.min()) / big.shape[0], 4)])
    print(route, 'torches', len(torches))
    if overlay_dir:
        od = Path(overlay_dir); od.mkdir(parents=True, exist_ok=True)
        base = np.asarray(im.resize((1672, 941), Image.LANCZOS)).copy()
        kk = np.pad(np.kron(kind, np.ones((2, 2), np.uint8)), ((0, 1), (0, 0)), mode='edge')
        for kv, col in ((4, (0, 255, 255)), (5, (255, 0, 220))): base[kk == kv] = (.4 * base[kk == kv] + .6 * np.array(col)).astype(np.uint8)
        base[walk & (kk > 0)] = (255, 0, 0)
        o = Image.fromarray(base)
        from PIL import ImageDraw
        dr = ImageDraw.Draw(o)
        for tx, ty, th in torches: dr.ellipse([tx * 1672 - 6, ty * 941 - 6, tx * 1672 + 6, ty * 941 + 6], outline=(0, 255, 0), width=2)
        o.save(od / f'flow-overlay-{route}.png')
        (od / f'torches-{route}.json').write_text(json.dumps(torches))

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None)
