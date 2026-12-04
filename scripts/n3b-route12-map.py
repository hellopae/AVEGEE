#!/usr/bin/env python3
"""N3b evidence: the border 1-2 (ด่านบูรพา) ground picture with the walk mask edge, the front layers and the wall strip we cut.
  python3 scripts/n3b-route12-map.py <out.png> [x0 y0 x1 y1 = 400 360 640 560] [scale=6]   (route world units 1672 x 941; the ground art is 3 px per unit)"""
import json, re, sys, os
import numpy as np, cv2
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
src = open(os.path.join(ROOT, 'src/frontier-layout-th-asia.js')).read()
runs = json.loads(re.search(r'walkMask:\{"cols":1672,"rows":941,"runs":(\[[0-9,]+\])\}', src).group(1))
W, H = 1672, 941
flat = np.zeros(W * H, np.uint8); i = 0; on = 0
for r in runs:
    if on: flat[i:i + r] = 1
    i += r; on ^= 1
mask = flat.reshape(H, W)
tiles = re.findall(r'\{"src":"(img/frontier-route/zone1-2-v\d/terrain-[^"]+)","x":(\d+),"y":(\d+),"w":(\d+),"h":(\d+)\}', src)
layers = re.findall(r'\{"src":"(img/frontier-route/[^"]+)","x":([\d.]+),"y":([\d.]+),"w":([\d.]+),"h":([\d.]+),"depth":([\d.]+)', src)
def render(x0, y0, x1, y1, sc):
    out = np.zeros(((y1 - y0) * sc, (x1 - x0) * sc, 3), np.uint8)
    for s, x, y, w, h in tiles:
        x, y, w, h = int(x), int(y), int(w), int(h)
        if x + w < x0 or x > x1 or y + h < y0 or y > y1: continue
        im = cv2.imread(os.path.join(ROOT, s), cv2.IMREAD_UNCHANGED)
        if im is None: continue
        if im.shape[2] == 4: im = im[..., :3]
        im = cv2.resize(im, (w * sc, h * sc), interpolation=cv2.INTER_AREA)
        ox, oy = (x - x0) * sc, (y - y0) * sc
        ax0, ay0 = max(0, ox), max(0, oy); ax1, ay1 = min(out.shape[1], ox + im.shape[1]), min(out.shape[0], oy + im.shape[0])
        if ax1 > ax0 and ay1 > ay0: out[ay0:ay1, ax0:ax1] = im[ay0 - oy:ay1 - oy, ax0 - ox:ax1 - ox]
    return out
def main(outp, x0=400, y0=360, x1=640, y1=560, sc=6):
    x0, y0, x1, y1, sc = int(x0), int(y0), int(x1), int(y1), int(sc)
    img = render(x0, y0, x1, y1, sc)
    m = cv2.resize(mask[y0:y1, x0:x1], None, fx=sc, fy=sc, interpolation=cv2.INTER_NEAREST)
    cnt, _ = cv2.findContours(m, cv2.RETR_LIST, cv2.CHAIN_APPROX_NONE); cv2.drawContours(img, cnt, -1, (0, 255, 0), 2)
    for s, x, y, w, h, d in layers:
        x, y, w, h = float(x), float(y), float(w), float(h)
        if x + w < x0 or x > x1 or y + h < y0 or y > y1: continue
        cv2.rectangle(img, (int((x - x0) * sc), int((y - y0) * sc)), (int((x + w - x0) * sc), int((y + h - y0) * sc)), (0, 200, 255), 1)
        cv2.putText(img, os.path.basename(s)[:22] + ' d' + d, (int((x - x0) * sc) + 3, int((y - y0) * sc) + 14), cv2.FONT_HERSHEY_SIMPLEX, .45, (0, 220, 255), 1)
    for g in range(x0 - x0 % 20 + 20, x1, 20): cv2.putText(img, str(g), ((g - x0) * sc, 12), cv2.FONT_HERSHEY_SIMPLEX, .4, (255, 255, 255), 1); cv2.line(img, ((g - x0) * sc, 14), ((g - x0) * sc, 22), (255, 255, 255), 1)
    for g in range(y0 - y0 % 20 + 20, y1, 20): cv2.putText(img, str(g), (2, (g - y0) * sc + 4), cv2.FONT_HERSHEY_SIMPLEX, .4, (255, 255, 255), 1)
    cv2.imwrite(outp, img); print('wrote', outp, img.shape)
if __name__ == '__main__': main(*sys.argv[1:])
