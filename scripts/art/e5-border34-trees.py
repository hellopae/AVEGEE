#!/usr/bin/env python3
"""E5: border 3-4 trees that sway.  Offline, once (re-run it if Codex redraws terrain-*-notrees.webp or tree-N-only.webp).

  python3 scripts/art/e5-border34-trees.py            # writes img/frontier-route/zone3-4-v3/tree-N-front.webp (13) and prints the layers[] the layout uses (--check = only report)

The old occluder pieces tree-N.webp are rectangles of the OLD terrain (tree + background + rail / torch).  Their tree is now a sprite of its own, so each piece is rebuilt as
  RGB   = the same place of the NEW terrain (terrain-*-notrees.webp composited into the 5016 x 2823 map; every other tile unchanged)  -> the piece never shows a tree
  alpha = the old piece's alpha  minus  the silhouette of every swaying sprite (alpha >= 4 of 255 at the sprite's placement frame, +1 px)
so what stays in front of the walker is exactly what stood in front before (rails, torches, rock) and the tree itself is only the sprite.  No pixel is drawn by this script.
tree-24 had no sprite of its own (README C8) but its rectangle held a branch of tree-25 -> it is rebuilt the same way."""
import sys, json
from pathlib import Path
import numpy as np
from scipy import ndimage as ndi
from PIL import Image
ROOT = Path(__file__).resolve().parents[2]
D = ROOT / 'img/frontier-route/zone3-4-v3'
MAPW, MAPH = 5016, 2823
# sprite frames from docs/art-reviews/2026-12-03-border-trees/README.md (x, y, w, h in the 5016 x 2823 map); foot = bottom centre of the frame
SPRITES = {3:(2419,1087,121,173), 6:(1701,1157,127,179), 8:(913,416,114,162), 11:(2752,706,130,187), 12:(2596,953,202,218), 13:(1715,854,136,194),
           14:(2603,716,124,176), 15:(1115,516,129,183), 19:(1544,796,115,162), 25:(801,674,130,185), 27:(1090,842,112,173), 28:(1214,850,113,177)}
FOOT_Y = {3:1259, 6:1335, 8:577, 11:892, 12:1170, 13:1047, 14:891, 15:698, 19:957, 25:858, 27:1014, 28:1026}   # README 'จุดโคน' y
# the old occluder layers of the layout (x, y, w, h, depth) - the pieces that are replaced; 24 is kept (rebuilt)
OLD = {3:(2420,1095,113,162,1256), 6:(1696,1164,114,161,1324), 8:(934,472,114,162,633), 11:(2784,736,113,162,897), 12:(2682,957,113,122,1078), 13:(1671,873,114,162,1034),
       14:(2589,771,114,162,932), 15:(1132,543,114,162,704), 19:(1551,794,114,161,954), 24:(874,800,114,161,960), 25:(818,670,113,162,831), 27:(1096,849,105,162,1010), 28:(1220,866,101,159,1024)}
NOTREES = {(0,0),(0,1),(0,2),(1,0),(1,1),(1,2)}
THR, GROW, SPECK = 4, 1, 40

def terrain():
    t = Image.new('RGBA', (MAPW, MAPH))
    for r in range(3):
        for c in range(4):
            name = f'terrain-{r}-{c}' + ('-notrees' if (r, c) in NOTREES else '') + '.webp'
            t.paste(Image.open(D / name).convert('RGBA'), (c * 1254, r * 941))
    return np.asarray(t)

def holes():
    """union of the sprite silhouettes in map pixels (bool, MAPH x MAPW)"""
    from scipy import ndimage as ndi
    h = np.zeros((MAPH, MAPW), bool)
    for n, (x, y, w, hh) in SPRITES.items():
        a = Image.open(D / f'tree-{n}-only.webp').convert('RGBA').split()[3].resize((w, hh), Image.BOX)   # BOX: any covered corner counts
        m = np.asarray(a) >= THR
        h[y:y + hh, x:x + w] |= m
    return ndi.binary_dilation(h, iterations=GROW)

def main(check):
    ter, hole = terrain(), holes()
    layers = []
    for n, (x, y, w, h, depth) in sorted(OLD.items()):
        old = np.asarray(Image.open(D / f'tree-{n}.webp').convert('RGBA'))
        assert old.shape[:2] == (h, w), (n, old.shape)
        a = old[..., 3].copy()
        a[hole[y:y + h, x:x + w]] = 0
        lab, k = ndi.label(a > 0)                       # specks left between the silhouette and the old rim (terrain-coloured, they would only hide a pixel of the walker)
        if k:
            sizes = ndi.sum(np.ones_like(lab), lab, range(1, k + 1))
            a[np.isin(lab, [i + 1 for i, v in enumerate(sizes) if v < SPECK])] = 0
        rgb = ter[y:y + h, x:x + w, :3]
        out = np.dstack([rgb, a]).astype(np.uint8)
        gone = int(((old[..., 3] > 0) & (a == 0)).sum())
        # how far the old picture and the new terrain agree where the piece stays (they only differ in the ring Codex repainted around a removed tree)
        keep = a > 0
        diff = np.abs(old[..., :3].astype(int) - rgb.astype(int)).max(-1)
        print(f'tree-{n:<2} front: {int(keep.sum()):6d} px stay (of {int((old[..., 3] > 0).sum())}), {gone} px = tree -> sprite; old vs new terrain differ on {int((diff[keep] > 8).sum())} kept px')
        if not check: Image.fromarray(out, 'RGBA').save(D / f'tree-{n}-front.webp', lossless=True, quality=100, method=6, exact=True)
        layers.append({'src': f'img/frontier-route/zone3-4-v3/tree-{n}-front.webp', 'x': x, 'y': y, 'w': w, 'h': h, 'depth': depth})
    for n, (x, y, w, h) in sorted(SPRITES.items()):
        layers.append({'src': f'img/frontier-route/zone3-4-v3/tree-{n}-only.webp', 'x': x, 'y': y, 'w': w, 'h': h, 'depth': FOOT_Y[n], 'sway': f'border34-tree-{n}-only'})
    layers.sort(key=lambda l: l['depth'])
    json.dump(layers, open(ROOT / 'scripts/data/e5-border34-layers.json', 'w'), separators=(',', ':'))
    print(len(layers), 'layers ->', 'scripts/data/e5-border34-layers.json')

if __name__ == '__main__':
    main('--check' in sys.argv)
