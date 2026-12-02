#!/usr/bin/env python3
"""E2 (MP2b) - keep the WebGL water shader on water only.

The fluid shader (src/fluid-shader.js) moves the painted ground along a flow map and fades the result with the BLUE channel of each piece's flow file
(img/map-zoneN/<fx>/shader/<piece>.flow.png: R,G = flow direction, B = liquid mask).  Where that mask reaches a rock standing in the river, the rock is
dragged and streaked like water (owner 26 Nov, m1).  This script reads the SAME ground the player sees (the HD tiles, stitched at a quarter of their
resolution), decides pixel by pixel what is water (saturated blue / cyan, or white foam that touches water), and multiplies the mask by that.  The ground
art itself is never touched, only the mask.  Only liquid kinds 'ice' and 'water' are trimmed; lava, spirit and cloud pieces keep their files.

  python3 scripts/trim-fluid-rock.py <zone 1-4> [--apply] [--overlay DIR]

Without --apply nothing is written.  Every changed file is listed with the share of its mask that was removed; --overlay writes a picture of the removed cells."""
import json, sys, argparse
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ROOT = Path(__file__).resolve().parents[1]
GROUND = {1: ('map-zone1/v7r', 'map-zone1/v5-fx'), 2: ('map-zone2/v8', 'map-zone2/fx'), 3: ('map-zone3/v8', 'map-zone3/fx'), 4: ('map-zone4/v7', 'map-zone4/fx')}
WORLD = (3840, 2560)
Q = 2            # tile downscale (rock facets and their dark crevices need more than a quarter of the resolution)
TRIMMED = {'ice', 'water'}
# Sky seen through a bridge arch is painted blue like water but is not liquid.  Master px (4915 x 3277) [x0, y0, x1, y1], found by looking at the overlays.
NOT_LIQUID = {1: [(3760, 560, 3890, 700)], 2: [], 3: [], 4: []}

def stitch(zone):
    gdir = ROOT / 'img' / GROUND[zone][0]
    m = json.loads((gdir / 'manifest.json').read_text())
    tp, fw, fh = m['tilePx'], m['fullPx']['w'], m['fullPx']['h']
    out = np.zeros((int(np.ceil(fh / Q)), int(np.ceil(fw / Q)), 3), np.uint8)
    for f in gdir.glob('r*-c*.webp'):
        r, c = [int(v) for v in f.stem.replace('r', '').replace('c', '').split('-')]
        t = Image.open(f).convert('RGB'); t = t.resize((max(1, t.width // Q), max(1, t.height // Q)), Image.LANCZOS)
        y0, x0 = (r - 1) * tp // Q, (c - 1) * tp // Q
        out[y0:y0 + t.height, x0:x0 + t.width] = np.asarray(t)[:out.shape[0] - y0, :out.shape[1] - x0]
    return out

def water_mask(ground, zone=1):
    rgb = ground.astype(float) / 255
    r, g, b = rgb.transpose(2, 0, 1)
    mx, mn = rgb.max(2), rgb.min(2); sat = (mx - mn) / (mx + 1e-6); d = mx - mn + 1e-9
    hue = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    # Measured on zone 1 (Output/Toby/2026-12-03-avegee-e12.md): river / fall water hue 190-198 sat .5-.96 val >= .85; blue-lit stone hue 205-215 sat .38-.51 val .37-.55; sky hue 195-204 sat .35-.55 (so a river needs sat > .6).
    blue = (hue > 175) & (hue < 204) & (sat > .60) & (mx > .55) & (b > r + .12)
    # Stone is faceted: dark crevices within a few pixels of any rock pixel and no smooth bright cyan.  Water in the river is smooth and light.
    crevice = ndi.minimum_filter(mx, size=9) < .22
    bright_water = blue & (mx > .62) & (sat > .45)
    rock = (crevice & ~bright_water) | ((sat < .26) & (mx < .85))
    rock = ndi.binary_opening(rock, iterations=1)
    blue = blue & ~ndi.binary_dilation(rock, iterations=1)
    blue = ndi.binary_opening(blue, iterations=2)
    near = ndi.binary_dilation(blue, iterations=5)
    foam = (mx > .78) & (sat < .30) & near & ~rock                 # white water touching blue water
    keep = ndi.binary_closing(blue | foam, iterations=3)
    keep &= ~ndi.binary_erosion(rock, iterations=1)
    if zone != 1:
        # Zones 2-4 are painted in other palettes (zone 3's river is pale teal and white, zone 4's is dark): the zone-1 colour rule would eat real water, so only
        # clear stone is removed there - faceted dark rock with no cyan / teal water colour.  Their masks were traced on the water already.
        teal = (hue > 150) & (hue < 215) & (sat > .40) & (mx > .45)
        stone = ndi.binary_opening(crevice & ~teal & (sat < .55), iterations=1)
        keep = keep_fall = ~ndi.binary_erosion(stone, iterations=2)
        return keep, keep_fall
    # Falls are pale (white-blue spray) so a colour test for 'water' would eat them: for falls only clear stone / sky is removed.
    stone = ((hue >= 205) & (hue <= 260) & (sat < .60) & (mx < .80)) | ((sat < .22) & (mx < .70)) | (crevice & ~bright_water & (sat < .5))
    stone = ndi.binary_opening(stone, iterations=1)
    keep_fall = ~ndi.binary_erosion(stone, iterations=1)
    return keep, keep_fall

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('zone', type=int); ap.add_argument('--apply', action='store_true'); ap.add_argument('--overlay'); ap.add_argument('--foam', action='store_true', help='zone 1 only: also clip the bank-foam mask (masks/foam-ice-edge.webp) to the water plus a thin bank margin')
    a = ap.parse_args()
    ground = stitch(a.zone)
    keep, keep_fall = water_mask(ground, a.zone)
    for x0, y0, x1, y1 in NOT_LIQUID[a.zone]:
        keep[y0:y1, x0:x1] = False; keep_fall[y0:y1, x0:x1] = False
    soft = {'flat': ndi.gaussian_filter(keep.astype(float), 1.0), 'fall': ndi.gaussian_filter(keep_fall.astype(float), 1.0)}
    fdir = ROOT / 'img' / GROUND[a.zone][1] / 'shader'
    layout = json.loads((fdir / 'fluids.json').read_text())
    ux, uy = layout['worldSize'][0] / layout['masterSize'][0], layout['worldSize'][1] / layout['masterSize'][1]
    sx, sy = ground.shape[1] / WORLD[0], ground.shape[0] / WORLD[1]
    removed_total = 0; cells_total = 0
    over = np.zeros(ground.shape[:2], np.uint8)
    covered = np.zeros(ground.shape[:2], bool)
    for p in layout['pieces']:
        if p['liquid'] not in TRIMMED: continue
        x, y, w, h = p['rectPx']; wx, wy, ww, wh = x * ux, y * uy, w * ux, h * uy
        fp = fdir / p['flow']; im = Image.open(fp).convert('RGB'); arr = np.asarray(im).copy()
        # sample the soft keep mask at each flow pixel centre
        ys, xs = np.mgrid[0:arr.shape[0], 0:arr.shape[1]]
        gx = ((wx + (xs + .5) / arr.shape[1] * ww) * sx).astype(int).clip(0, ground.shape[1] - 1)
        gy = ((wy + (ys + .5) / arr.shape[0] * wh) * sy).astype(int).clip(0, ground.shape[0] - 1)
        k = soft['fall' if p['kind'] == 'fall' else 'flat'][gy, gx]
        old = arr[..., 2].astype(float)
        new = old * k
        was, now = (old > 8).sum(), (new > 8).sum()
        if was:
            removed_total += was - now; cells_total += was
        if was and (was - now) / was > .01:
            print(f"{p['id']:28s} mask {was:7d} -> {now:7d}  removed {100 * (was - now) / was:5.1f}%")
        if a.overlay:
            rm = (old > 8) & (new <= 8)
            over[gy[rm], gx[rm]] = 255
            covered[gy[old > 8], gx[old > 8]] = True
        if a.apply:
            arr[..., 2] = np.rint(new).astype(np.uint8)
            Image.fromarray(arr, 'RGB').save(fp, optimize=True)
    print(f'zone {a.zone}: removed {removed_total} of {cells_total} mask pixels ({100 * removed_total / max(1, cells_total):.1f}%)')
    if a.foam and a.zone == 1:
        # The drawn bank-foam layer (fx-layout 'bank-foam-ice--edge', screen blend) is not replaced by the shader; its mask also covers stone on the bank,
        # where thin white foam streaks lie across rocks (owner m1).  Keep the foam only on water and a margin of 3 world units around it (the bank line).
        fp = ROOT / 'img/map-zone1/v5-fx/masks/foam-ice-edge.webp'
        lay = json.loads((ROOT / 'img/map-zone1/v5-fx/fx-layout.json').read_text())
        x, y, w, h = next(q for q in lay['pieces'] if q['id'] == 'bank-foam-ice--edge')['maskRectPx']
        mk = Image.open(fp).convert('RGBA'); arr = np.asarray(mk).copy()
        margin = ndi.gaussian_filter(ndi.binary_dilation(keep | keep_fall & ndi.binary_dilation(keep, iterations=6), iterations=4).astype(float), 1.0)[y:y + h, x:x + w]
        before = (arr[..., 3] > 8).sum(); arr[..., 3] = np.rint(arr[..., 3] * margin).astype(np.uint8)
        print(f'foam-ice-edge: alpha pixels {before} -> {(arr[..., 3] > 8).sum()}')
        if a.apply: Image.fromarray(arr, 'RGBA').save(fp, lossless=True, quality=100, method=6)
    if a.overlay:
        od = Path(a.overlay); od.mkdir(parents=True, exist_ok=True)
        base = ground.copy(); base[covered] = (.55 * base[covered] + .45 * np.array([0, 255, 255])).astype(np.uint8); base[over > 0] = (255, 0, 220)
        Image.fromarray(base).save(od / f'trim-zone{a.zone}.png')
        Image.fromarray((keep * 255).astype(np.uint8)).save(od / f'water-zone{a.zone}.png')

if __name__ == '__main__':
    main()
