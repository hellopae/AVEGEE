#!/usr/bin/env python3
"""E6: border 1-2 and 2-3 trees that sway.  Offline, once (re-run it if Codex redraws terrain-*-notrees.webp or tree-*-only.webp).

  python3 scripts/art/e6-border-trees.py            # writes the -front.webp pieces that are needed + scripts/data/e6-border{12,23}-layers.json and prints a report
  python3 scripts/art/e6-border-trees.py --check    # report only (writes nothing)

Same recipe as scripts/art/e5-border34-trees.py (border 3-4), generalised:
  * the tree sprites (Codex C8b / C8c) are RGBA pictures placed on the README frames; the walker layer draws them by their root (depth = foot y);
  * the terrain tiles of the route are the -notrees ones where Codex sent them;
  * an old foreground piece (rail, roof, torch ... a cut-out of the OLD terrain) that still holds pixels of a tree - i.e. its alpha overlaps a sprite silhouette (alpha >= 4 of 255, +1 px) -
    is rebuilt as  <name>-front.webp:  RGB = the same place of the NEW terrain, alpha = the old alpha minus the silhouette  -> the tree is only the sprite, the rail / roof still stands in front of the walker.
    A piece that does not touch a tree is used as it is.  No pixel is drawn by this script.
Border 1-2 is laid out in 1672 x 941 world units (3 artwork px per unit): its layers are written in world units (floats), `treeUnit:3` tells route-scenery to sway them in artwork units
(the wind of tree-wind.js is tuned on the 5016-wide picture, so every route feels the same gust).  Border 2-3 is laid out in artwork units (5016 x 2823)."""
import sys, json, re
from pathlib import Path
import numpy as np
from scipy import ndimage as ndi
from PIL import Image
ROOT = Path(__file__).resolve().parents[2]
MAPW, MAPH = 5016, 2823
THR, GROW, SPECK, MIN_OVERLAP = 4, 1, 40, 6

# id: (frame x, y, w, h  in artwork px, foot x, y)  -  docs/art-reviews/2026-12-03-border-trees-12/README.md, -12c/README.md, -23/README.md
R12 = {
 '01': (1796, 408, 295, 214, 1949, 616),  '02': (2052, 349, 266, 232, 2165, 575),  '03': (2359, 550, 280, 191, 2514, 729),  '04': (2443, 671, 358, 222, 2670, 883),
 '05': (1466, 484, 349, 278, 1488, 750),  '06': (1508, 721, 232, 171, 1621, 878),  '07': (472, 841, 541, 437, 713, 1178),   '08': (1418, 1215, 248, 172, 1534, 1378),
 '09': (2742, 1354, 443, 364, 3037, 1705), '10': (3573, 1489, 267, 184, 3735, 1663), '11': (3170, 1652, 125, 122, 3222, 1768), '12': (3354, 2045, 279, 211, 3502, 2243),
 '13': (3586, 1861, 598, 478, 3900, 2317),
 'mass-01': (1499, 94, 464, 193, 1747, 254), 'mass-02': (0, 1180, 472, 450, 249, 1562), 'mass-03': (704, 1760, 524, 400, 1075, 2143), 'mass-04': (0, 629, 360, 262, 249, 867),
}
R23 = {
 '01': (724, 72, 319, 373, 910, 440),   '02': (2383, 647, 152, 265, 2455, 905), '03': (2488, 621, 102, 144, 2523, 753), '04': (1833, 857, 267, 240, 1945, 1090),
 '05': (2101, 1008, 77, 111, 2145, 1110), '06': (2358, 1720, 149, 213, 2438, 1912), '07': (2502, 1484, 102, 171, 2550, 1650), '08': (2607, 1429, 108, 161, 2660, 1578),
 '09': (3199, 1540, 136, 170, 3280, 1705), '10': (3463, 1928, 163, 221, 3545, 2135), '11': (3949, 2062, 111, 161, 4005, 2210), '12': (4491, 2527, 87, 125, 4535, 2643),
 'fir-bend': (2456, 1397, 42, 68, 2475, 1462), 'fir-lower': (3609, 2075, 77, 105, 3645, 2177),
}
FIR23_TILES = (
    dict(src='img/frontier-route/zone2-3-v5/fir-bend-backdrop.webp', x=2456, y=1397, w=42, h=68),
    dict(src='img/frontier-route/zone2-3-v5/fir-lower-backdrop.webp', x=3609, y=2075, w=77, h=105),
)
ROUTES = {
 '12': dict(dir='img/frontier-route/zone1-2-v9', layout='src/frontier-layout-th-asia.js', rows=(0, 942, 1881), unit=3, sprites=R12, tile=lambda r, c: (c * 1254, (0, 942, 1881)[r])),
 '23': dict(dir='img/frontier-route/zone2-3-v5', layout='src/frontier-layout-asia-west.js', rows=(0, 941, 1882), unit=1, sprites=R23, tile=lambda r, c: (c * 1254, (0, 941, 1882)[r])),
}

def terrain(rt):
    d = ROOT / rt['dir']
    t = Image.new('RGBA', (MAPW, MAPH))
    names = {}
    for r in range(3):
        for c in range(4):
            f = d / f'terrain-{r}-{c}-notrees.webp'
            if not f.exists(): f = d / f'terrain-{r}-{c}.webp'
            names[(r, c)] = f.name
            t.paste(Image.open(f).convert('RGBA'), rt['tile'](r, c))
    if rt['sprites'] is R23:
        for tile in FIR23_TILES:
            t.alpha_composite(Image.open(ROOT / tile['src']).convert('RGBA'), (tile['x'], tile['y']))
    return np.asarray(t), names

def holes(rt):
    h = np.zeros((MAPH, MAPW), bool)
    for n, (x, y, w, hh, fx, fy) in rt['sprites'].items():
        a = Image.open(ROOT / rt['dir'] / f'tree-{n}-only.webp').convert('RGBA').split()[3].resize((w, hh), Image.BOX)
        h[y:y + hh, x:x + w] |= np.asarray(a) >= THR
    return ndi.binary_dilation(h, iterations=GROW)

def old_layers(rt, route):
    """the foreground pieces of the layout as (dict, ...) in the layout's own units"""
    src = (ROOT / rt['layout']).read_text()
    if route == '12':
        return [json.loads(m.group(0)) for m in re.finditer(r'\{"src":"[^{}]*"depth":\d+\}', src)]
    i = src.index('scenery:')
    sc, _ = json.JSONDecoder().raw_decode(src[src.index('{', i):])
    return sc['layers']

def rebuild(route, rt, ter, hole, check):
    unit = rt['unit']; d = ROOT / rt['dir']; out = []
    for l in old_layers(rt, route):
        # a front piece we wrote ourselves is never the input of the next run
        if l['src'].endswith('-front.webp') and 'tree-' in Path(l['src']).name: continue
        if l.get('sway'): continue  # tree_layers regenerates all tree sprites below
        # The painted rail matte protects the depth order of the lower fir.
        if l['src'].endswith('/fir-lower-rail-front.webp'):
            out.append(l)
            continue
        p = ROOT / l['src']; im = Image.open(p).convert('RGBA'); iw, ih = im.size
        X, Y, W, H = (round(l[k] * unit) for k in ('x', 'y', 'w', 'h'))
        x0, y0 = max(0, X), max(0, Y); x1, y1 = min(MAPW, X + W), min(MAPH, Y + H)
        hm = np.zeros((H, W), bool); hm[y0 - Y:y1 - Y, x0 - X:x1 - X] = hole[y0:y1, x0:x1]
        hole_img = np.asarray(Image.fromarray((hm * 255).astype(np.uint8)).resize((iw, ih), Image.BOX)) > 0
        old = np.asarray(im); a = old[..., 3].copy()
        ov = int(((a > 0) & hole_img).sum())
        if ov < MIN_OVERLAP:
            out.append(l); continue
        a[hole_img] = 0
        lab, k = ndi.label(a > 0)
        if k:
            sizes = ndi.sum(np.ones_like(lab), lab, range(1, k + 1))
            a[np.isin(lab, [i + 1 for i, v in enumerate(sizes) if v < SPECK * (iw / W) ** 2])] = 0
        crop = np.zeros((H, W, 4), np.uint8); crop[y0 - Y:y1 - Y, x0 - X:x1 - X] = ter[y0:y1, x0:x1]
        rgb = np.asarray(Image.fromarray(crop).convert('RGB').resize((iw, ih), Image.LANCZOS)) if (iw, ih) != (W, H) else crop[..., :3]
        outimg = np.dstack([rgb, a]).astype(np.uint8)
        name = Path(l['src']).stem + '-front.webp'
        keep = a > 0; diff = np.abs(old[..., :3].astype(int) - rgb.astype(int)).max(-1)
        print(f'  {Path(l["src"]).name:34s} overlaps a tree on {ov:5d} px -> {name}: {int(keep.sum())} px stay (of {int((old[..., 3] > 0).sum())}), old vs new terrain differ on {int((diff[keep] > 8).sum())} kept px')
        if not check: Image.fromarray(outimg, 'RGBA').save(d / name, lossless=True, quality=100, method=6, exact=True)
        l2 = dict(l); l2['src'] = f'{rt["dir"]}/{name}'; out.append(l2)
    return out

def tree_layers(route, rt):
    unit = rt['unit']; out = []
    for n, (x, y, w, h, fx, fy) in rt['sprites'].items():
        r = lambda v: round(v / unit, 3) if unit > 1 else v
        out.append({'src': f'{rt["dir"]}/tree-{n}-only.webp', 'x': r(x), 'y': r(y), 'w': r(w), 'h': r(h), 'depth': r(fy), 'sway': f'border{route}-tree-{n}-only'})
    out.sort(key=lambda l: l['depth'])
    return out

def apply_layout(route, rt, tiles, layers):
    """write the scenery of the layout file: tiles (the -notrees ones) + layers (old pieces, rebuilt -front pieces, the swaying trees)"""
    f = ROOT / rt['layout']; src = f.read_text()
    if route == '23':
        i = src.index('scenery:'); j = src.index('{', i)
        sc, n = json.JSONDecoder().raw_decode(src[j:])
        sc['tiles'] = tiles; sc['layers'] = layers
        src = src[:j] + json.dumps(sc, separators=(',', ':')) + src[j + n:]
    else:
        i = src.index('  scenery:{')
        extra = [t for t in re.findall(r'\{"src":"[^{}]*landing-cliff[^{}]*\}', src[i:])]       # the one tile that is not terrain
        lines = ['  scenery:{', '    size:[1672,941],', '    treeUnit:3,   // E6: layers below with `sway` are laid out in world units (3 artwork px each) and sway in artwork units (route-scenery.js)', '    tiles:[']
        lines += ['      ' + json.dumps(t, separators=(',', ':')) + ',' for t in tiles] + ['      ' + e + ',' for e in extra] + ['    ],',
                  '    // Foreground architecture (rails, roofs, pillars; the -front pieces are the ones that also held leaves) + the swaying trees (Codex C8b-12 / C8c).', '    layers:[']
        for l in layers:
            t = json.dumps(l, separators=(',', ':'))
            if l.get('sway') == 'border12-tree-13-only': t = t.replace('"sway":"border12-tree-13-only"', '"sway":BORDER12_BAMBOO_SWAYS?"border12-tree-13-only":undefined')
            lines.append('      ' + t + ',')
        lines += ['    ]', '  }', '};', '']
        head = src[:i]
        if 'BORDER12_BAMBOO_SWAYS' not in head:
            head = head.replace('export const BORDER12_REDRAW', '// E6 switch: false = the bamboo grove stands still (the picture is the same, only the sway is off); true = it sways (owner decides after the clip).\nexport const BORDER12_BAMBOO_SWAYS = true;\nexport const BORDER12_REDRAW', 1)
        src = head + '\n'.join(lines)
    f.write_text(src)

def main(check):
    for route, rt in ROUTES.items():
        ter, names = terrain(rt); hole = holes(rt)
        print(f'border {route}: {sum(1 for v in names.values() if "notrees" in v)} notrees tiles, {hole.sum()} silhouette px')
        keep = rebuild(route, rt, ter, hole, check)
        layers = keep + tree_layers(route, rt)
        tiles = []
        for (r, c), name in sorted(names.items()):
            x, y = rt['tile'](r, c); h = 941 if r != 1 or route == '23' else 939
            if route == '12': h = (942, 939, 942)[r]
            tiles.append({'src': f'{rt["dir"]}/{name}', 'x': x // rt['unit'], 'y': y // rt['unit'], 'w': 1254 // rt['unit'], 'h': h // rt['unit']})
        if route == '23': tiles.extend(FIR23_TILES)
        extra = ROOT / 'scripts/data' / f'e6-border{route}-layers.json'
        if not check: extra.write_text(json.dumps({'tiles': tiles, 'layers': layers}, separators=(',', ':')))
        if '--apply' in sys.argv and not check: apply_layout(route, rt, tiles, layers); print('  layout file written:', rt['layout'])
        print(f'  {len(layers)} layers ({len(layers) - len(rt["sprites"])} pieces + {len(rt["sprites"])} trees) -> {extra.relative_to(ROOT)}')

if __name__ == '__main__':
    main('--check' in sys.argv)
