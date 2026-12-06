#!/usr/bin/env python3
"""E3a: cut every tree picture the map uses into leaf clumps + trunk, OFFLINE, once per picture (technique: SpriteCook "pixel art trees in the wind",
notes in Output/Claudy/2026-12-03-avegee-feedback/ref/spritecook-tree-wind.md).

  python3 scripts/art/split-tree-clumps.py                 # every picture in TREES below
  python3 scripts/art/split-tree-clumps.py town-tree-th-v1 # one (file stem)
  python3 scripts/art/split-tree-clumps.py --debug <outdir> # also writes a coloured overlay of every cut for checking by eye

The tree art is NEVER changed.  For each picture this writes, next to nothing else,
  img/tree-clumps/<stem>.labels.webp   lossless, same size as the picture: R = piece id (0 = none, 1 = trunk, 2.. = leaf clump / pine tier), G = 255 where the
                                        darker 'inside' layer sits (the canopy eroded from the outline), B = 0, A = 255.  Every pixel with alpha > 0 (and a
                                        margin around them, so a scaled copy loses nothing) belongs to exactly ONE piece: stacking the pieces at rest gives the picture back.
  img/tree-clumps/<stem>.json          pieces (bbox, centre, weight w / height h as in the notes), kind (oak | bush | pine), the picture's size + a coarse alpha
                                        fingerprint so the game can tell if the picture was redrawn (then it just draws it still until this script is run again).
Why a label map and not a second atlas picture: the pieces' pixels are already in the tree file; a lossless atlas of them would repeat ~1-2 MB of art per tree.
Needs numpy, scipy, opencv-python (cv2) and Pillow.  Seeds / watershed follow the notes: blur the luminance, local maxima >= min_dist apart, watershed on the
inverted blur inside the leaf region, drop clumps below min_size or centred in the lower trunk_part, dark outline pixels next to a clump join the nearest clump."""
import json, sys, hashlib
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
import cv2

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'img' / 'tree-clumps'
WORK_H = 260            # the watershed runs on a copy this many px tall (SpriteCook's test tree is ~100 px: the notes' distances are scaled by WORK_H / 100)
FP = 16                 # alpha fingerprint grid

# stem -> src picture, kind, wood test (which pixels are the bark that makes the trunk), min_size (notes px^2), trunk_part (clumps centred in the lower part of the tree are trunk),
# canopy (share of the height where leaf clumps may be), amp (a bare tree swings less).  min_dist is searched: the biggest spacing that gives >= `want` (14) clumps.
# leaf test = which solid pixels are NOT wood (a function of h 0..360, s 0..1, v 0..1 arrays); 'upper' = every solid pixel above the canopy line (bare / crystal trees)
def hsv_arrays(rgb):
    x = rgb.astype(np.float32) / 255.0
    r, g, b = x[..., 0], x[..., 1], x[..., 2]
    mx, mn = x.max(-1), x.min(-1); d = mx - mn
    h = np.zeros_like(mx)
    m = d > 1e-6
    rc = m & (mx == r); gc = m & (mx == g) & ~rc; bc = m & ~rc & ~gc
    h[rc] = ((g - b)[rc] / d[rc]) % 6; h[gc] = (b - r)[gc] / d[gc] + 2; h[bc] = (r - g)[bc] / d[bc] + 4
    return h * 60.0, np.where(mx > 0, d / np.maximum(mx, 1e-6), 0), mx

def wood_brown(h, s, v):         # bark of the green / snow banyans: orange-brown hue (their leaves start at ~31 deg and go green)
    return ((h <= 31) | (h >= 240)) & (s >= .15)
def wood_brown_tight(h, s, v):   # banyans whose leaves are warm too (gold / red): bark is the darker, less saturated brown
    return (h >= 14) & (h <= 40) & (s >= .3) & (s <= .8) & (v <= .62)

def wood_gold(h, s, v):          # gold banyan: bark is orange (<= 29 deg) and a little less saturated than the yellow leaves
    return (h <= 29) & (s <= .95) & (v <= .9)

TREES = {
    'town-tree-th-v1':          dict(src='img/theme-v4/town-tree-th-v1.webp',          kind='oak',  wood=wood_brown,       min_size=8, trunk_part=.4,  canopy=.78),
    'town-tree-red-th-v1':      dict(src='img/theme-v4/town-tree-red-th-v1.webp',      kind='oak',  wood=wood_brown_tight, min_size=8, trunk_part=.4,  canopy=.78),
    'town-tree-gold-th-v1':     dict(src='img/theme-v4/town-tree-gold-th-v1.webp',     kind='oak',  wood=wood_gold, min_size=8, trunk_part=.4,  canopy=.78),
    'town-tree-snow-th-v1':     dict(src='img/theme-v4/town-tree-snow-th-v1.webp',     kind='oak',  wood=wood_brown,       min_size=8, trunk_part=.4,  canopy=.78),
    'town-tree-west-v1':        dict(src='img/theme-v4/town-tree-west-v1.webp',        kind='oak',  wood=wood_brown,       min_size=8, trunk_part=.4,  canopy=.78),
    'tree-pine-v2':             dict(src='img/frontier-route/tree-pine-v2.webp',       kind='oak',  wood=wood_brown,       min_size=8, trunk_part=.4,  canopy=.78),
    'tree-maple-v2':            dict(src='img/frontier-route/tree-maple-v2.webp',      kind='oak',  wood=wood_brown_tight, min_size=8, trunk_part=.4,  canopy=.78),
    'town-tree-willow-asia-v1': dict(src='img/theme-v4/town-tree-willow-asia-v1.webp', kind='oak',  wood=wood_brown,       min_size=8, trunk_part=.4,  canopy=.78),
    'town-tree-c-west-v1':      dict(src='img/theme-v4/town-tree-c-west-v1.webp',      kind='pine', wood=None,             tiers=8),
    # E5: the 12 firs of border 3-4 (Codex C8 sprites, img/frontier-route/zone3-4-v3/tree-N-only.webp); conifers -> tiers like town-tree-c-west-v1.  The data stem is prefixed with the route
    # (border34-) so that a later route can have its own tree-3-only.webp; the game gives the picture that name through image.__treeSrc (route-scenery.js).
    'border34-tree-3-only':        dict(src='img/frontier-route/zone3-4-v3/tree-3-only.webp', kind='pine', wood=None, tiers=8),
    'border34-tree-6-only':        dict(src='img/frontier-route/zone3-4-v3/tree-6-only.webp', kind='pine', wood=None, tiers=8),
    'border34-tree-8-only':        dict(src='img/frontier-route/zone3-4-v3/tree-8-only.webp', kind='pine', wood=None, tiers=8),
    'border34-tree-11-only':       dict(src='img/frontier-route/zone3-4-v3/tree-11-only.webp', kind='pine', wood=None, tiers=8),
    'border34-tree-12-only':       dict(src='img/frontier-route/zone3-4-v3/tree-12-only.webp', kind='pine', wood=None, tiers=8),
    'border34-tree-13-only':       dict(src='img/frontier-route/zone3-4-v3/tree-13-only.webp', kind='pine', wood=None, tiers=8),
    'border34-tree-14-only':       dict(src='img/frontier-route/zone3-4-v3/tree-14-only.webp', kind='pine', wood=None, tiers=8),
    'border34-tree-15-only':       dict(src='img/frontier-route/zone3-4-v3/tree-15-only.webp', kind='pine', wood=None, tiers=8),
    'border34-tree-19-only':       dict(src='img/frontier-route/zone3-4-v3/tree-19-only.webp', kind='pine', wood=None, tiers=8),
    'border34-tree-25-only':       dict(src='img/frontier-route/zone3-4-v3/tree-25-only.webp', kind='pine', wood=None, tiers=8),
    'border34-tree-27-only':       dict(src='img/frontier-route/zone3-4-v3/tree-27-only.webp', kind='pine', wood=None, tiers=8),
    'border34-tree-28-only':       dict(src='img/frontier-route/zone3-4-v3/tree-28-only.webp', kind='pine', wood=None, tiers=8),
    'town-tree-b-west-v1':      dict(src='img/theme-v4/town-tree-b-west-v1.webp',      kind='bush', wood=None,             amp=.6, min_size=12, trunk_part=.5,  canopy=.62),
}


# E6: the trees of border 1-2 (Codex C8b-12 / C8c, img/frontier-route/zone1-2-v9/) and 2-3 (C8b, img/frontier-route/zone2-3-v5/).  Data stems are prefixed with the route (border12- / border23-)
# like border34-; the game names a picture through image.__treeSrc.  Broadleaf trees (maples, bonsai pines) = 'oak': bark (brown, dark) is the still trunk, leaf masses are clumps
# found by the watershed.  Conifers = 'pine' tiers.  The bamboo grove = 'bamboo' (bends from the root, slow wave, every clump on its own beat, finer steps) and the cliff maple masses
# sway less than a single tree (amp).  `res` = steps per tree-pixel (2 = half-pixel steps: a big sprite moves softly instead of jumping a whole tree-pixel).
def wood_bark(h, s, v):          # dark brown bark: orange-brown hue, mid saturation, not bright (leaves of the red / yellow maples are brighter or redder / yellower)
    return (h >= 12) & (h <= 40) & (s >= .3) & (s <= .85) & (v <= .6)
def _b(route, d, name, kind='oak', **kw):
    stem = f'border{route}-tree-{name}-only'
    cfg = dict(src=f'img/frontier-route/{d}/tree-{name}-only.webp', kind=kind)
    if kind == 'pine': cfg.update(wood=None, tiers=kw.pop('tiers', 8))
    elif kind == 'bamboo': cfg.update(wood=None, min_size=8, trunk_part=.3, canopy=.8, amp=.5, slow=1.7, jitter=1.4, res=2, no_inside=True)
    else: cfg.update(wood=wood_bark, min_size=8, trunk_part=.3, canopy=.88)   # a low leaf layer of a wide maple sways too (only clumps centred in the lowest 30% stay with the trunk)
    cfg.update(kw); TREES[stem] = cfg
for n in ('01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'): _b('12', 'zone1-2-v9', n, res=2)
_b('12', 'zone1-2-v9', '13', 'bamboo')
for n in ('01', '02', '03', '04'): _b('12', 'zone1-2-v9', 'mass-' + n, amp=.5, res=2)
_b('23', 'zone2-3-v5', '01', res=2); _b('23', 'zone2-3-v5', '04', res=2)
for n, t in (('02', 8), ('03', 7), ('05', 6), ('06', 8), ('07', 8), ('08', 8), ('09', 8), ('10', 8), ('11', 8), ('12', 6)): _b('23', 'zone2-3-v5', n, 'pine', tiers=t)
_b('23', 'zone2-3-v5', 'fir-bend', 'pine', tiers=5, amp=.65)
_b('23', 'zone2-3-v5', 'fir-lower', 'pine', tiers=6, amp=.65)

def load(path):
    im = Image.open(ROOT / path).convert('RGBA')
    return np.asarray(im)

def seeds_by_nms(score, mask, min_dist):
    """local maxima of `score` inside `mask`, kept greedily at least min_dist apart (strongest first)."""
    size = max(3, int(min_dist))
    lm = (score == ndi.maximum_filter(score, size=size)) & mask
    ys, xs = np.nonzero(lm)
    order = np.argsort(-score[ys, xs])
    kept = []
    for i in order:
        y, x = ys[i], xs[i]
        if all((y - ky) ** 2 + (x - kx) ** 2 >= min_dist ** 2 for ky, kx in kept):
            kept.append((y, x))
    return kept

def alpha_fingerprint(a):
    g = np.asarray(Image.fromarray(a).resize((FP, FP), Image.BOX)).astype(np.float32)
    return [int(round(v)) for v in g.flatten()]

def split_one(stem, cfg, debug=None):
    rgba = load(cfg['src']); H, W = rgba.shape[:2]
    rgb, A = rgba[..., :3], rgba[..., 3]
    solid = A >= 128
    ys_s, xs_s = np.nonzero(solid)
    top, bot = ys_s.min(), ys_s.max() + 1; left, right = xs_s.min(), xs_s.max() + 1
    th = bot - top                                   # visible tree height (the 100 px of the notes)
    foot = ((left + right) / 2.0, float(bot))
    s_work = WORK_H / float(H)                       # full-res px -> work px
    notes = th * s_work / 100.0                      # one 'notes pixel' in work px
    kind = cfg['kind']
    label = np.zeros((H, W), np.uint8)

    if kind == 'pine':
        # tiers cut at the narrowest rows of the silhouette (between branches), trunk = what is left at the bottom
        wid = solid.sum(1).astype(np.float32)
        wid = ndi.gaussian_filter1d(wid, th * .012)
        n = cfg['tiers']
        lo, hi = int(top + th * .06), int(top + th * .86)
        cuts = []
        span = (hi - lo) / n
        for i in range(1, n):
            c0 = int(lo + i * span - span * .45); c1 = int(lo + i * span + span * .45)
            cuts.append(c0 + int(np.argmin(wid[c0:c1])))
        edges = [top] + cuts + [hi]
        trunk_y = hi
        for i in range(n):
            label[edges[i]:edges[i + 1]][solid[edges[i]:edges[i + 1]]] = 2 + i
        label[trunk_y:][solid[trunk_y:]] = 1
        foliage = label >= 2
        nclump = n
    else:
        h_, s_, v_ = hsv_arrays(rgb)
        canopy_line = top + th * cfg['canopy']
        yy = np.arange(H)[:, None] * np.ones((1, W))
        core = np.zeros((H, W), bool)
        if cfg['wood'] is not None:
            # the TRUNK = the thick bark mass that reaches the ground: bark colour, opened (thin branches inside the canopy go away and move with their leaves),
            # kept where it touches the bottom, closed again (moss / vines on the bark stay trunk), then grown a little so its outline is not left to a leaf clump
            sw_ = lambda m: cv2.resize(m.astype(np.uint8) * 255, (int(W * s_work), WORK_H), interpolation=cv2.INTER_AREA) >= 128
            wood_w = sw_(cfg['wood'](h_, s_, v_) & solid)
            ell = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * int(r) + 1, 2 * int(r) + 1))
            closed = cv2.morphologyEx(wood_w.astype(np.uint8), cv2.MORPH_CLOSE, ell(cfg.get('trunk_close', 3) * notes))   # moss / vines on the bark stay trunk
            opened = cv2.morphologyEx(closed, cv2.MORPH_OPEN, ell(cfg.get('trunk_open', 6) * notes))                  # thin branches inside the canopy go away (they move with their leaves)
            lab_w, nlab = ndi.label(opened)
            bot_w = bot * s_work
            keep_l = [i for i in range(1, nlab + 1) if np.nonzero(lab_w == i)[0].max() > bot_w - th * s_work * .22]
            trunk_w = np.isin(lab_w, keep_l)
            trunk_w = ndi.binary_fill_holes(trunk_w)
            trunk_w = cv2.dilate(trunk_w.astype(np.uint8), ell(1.5 * notes)) > 0
            core = cv2.resize(trunk_w.astype(np.uint8) * 255, (W, H), interpolation=cv2.INTER_LINEAR) >= 128
        leaf = solid & ~core & (yy < canopy_line)
        # work-resolution copy for the watershed
        ww, wh = int(round(W * s_work)), WORK_H
        lum = (0.299 * rgb[..., 0] + 0.587 * rgb[..., 1] + 0.114 * rgb[..., 2]).astype(np.float32)
        lum_w = np.asarray(Image.fromarray(lum).resize((ww, wh), Image.BOX))
        leaf_w = np.asarray(Image.fromarray((leaf * 255).astype(np.uint8)).resize((ww, wh), Image.BOX)) >= 128
        blur = ndi.gaussian_filter(lum_w, 1.6 * notes)
        fine = ndi.gaussian_filter(lum_w, .5 * notes)
        loc = ndi.uniform_filter(fine, size=int(8 * notes))
        valley = np.clip((loc - fine) / 40.0, 0, 2)                 # > 0 where a pixel is darker than its neighbourhood
        step = 1.0 + 6.0 * valley
        import heapq

        def run(md):
            mind = md * notes
            kept = seeds_by_nms(blur, leaf_w, mind)
            # coverage: wherever a leaf pixel is further than 1.4 * min_dist from every seed (a big flat mass has no local maximum of its own) add a seed there
            for _ in range(80):
                sd = np.ones((wh, ww), bool)
                for (y, x) in kept: sd[y, x] = False
                dm = ndi.distance_transform_edt(sd); dm[~leaf_w] = 0
                if dm.max() <= 1.4 * mind: break
                y, x = np.unravel_index(int(np.argmax(dm)), dm.shape); kept.append((int(y), int(x)))
            # marker-controlled watershed done as a multi-source geodesic flood (Dijkstra): stepping onto a pixel costs 1 + 6 * (how dark it is next to the bright masses),
            # so the borders between two clumps fall in the dark valleys between leaf masses, and every clump stays compact (a pure gradient flood gives one giant region)
            dist_w = np.full((wh, ww), np.inf); own = np.zeros((wh, ww), np.int32); heap = []
            for i, (y, x) in enumerate(kept):
                dist_w[y, x] = 0; own[y, x] = 2 + i; heapq.heappush(heap, (0.0, y, x))
            while heap:
                d, y, x = heapq.heappop(heap)
                if d > dist_w[y, x]: continue
                o = own[y, x]
                for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    ny, nx = y + dy, x + dx
                    if 0 <= ny < wh and 0 <= nx < ww and leaf_w[ny, nx]:
                        nd = d + step[ny, nx]
                        if nd < dist_w[ny, nx]:
                            dist_w[ny, nx] = nd; own[ny, nx] = o; heapq.heappush(heap, (nd, ny, nx))
            own[~leaf_w] = 0
            keep, low = [], []
            for k in range(2, 2 + len(kept)):
                m = own == k
                if m.sum() < cfg['min_size'] * notes * notes:
                    continue                                          # too small: its pixels join the nearest clump below
                cy = np.nonzero(m)[0].mean()
                if cfg['trunk_part'] > 0 and (cy - top * s_work) / (th * s_work) > 1 - cfg['trunk_part']:
                    low.append(k); continue                           # centred in the lower trunk part: it is trunk
                keep.append(k)
            return own, keep, low
        want = cfg.get('want', 14)
        for md in (14, 12, 10, 9, 8, 7, 6.5, 6, 5.5, 5, 4.5, 4):
            ws, ids, low = run(md)
            if len(ids) >= want: break
        print('  min_dist', md, 'clumps', len(ids), 'dropped to trunk', len(low))
        remap = np.zeros(2 + int(ws.max()) + 2, np.uint8)
        for n_, k in enumerate(ids):
            remap[k] = 2 + n_
        for k in low:
            remap[k] = 255
        up = np.asarray(Image.fromarray(remap[ws]).resize((W, H), Image.NEAREST))
        up = np.where(leaf, up, 0).astype(np.uint8)
        low_px = up == 255
        up[low_px] = 0
        miss = leaf & (up == 0) & ~low_px
        if (up > 0).any() and miss.any():
            idx = ndi.distance_transform_edt(up == 0, return_distances=False, return_indices=True)
            up = np.where(miss, up[idx[0], idx[1]], up)
        # dark outline pixels (not 'leaf' because they look like bark / shadow) hugging a clump join the nearest clump, not near the trunk
        reach = max(2.0, 2.0 * th / 100.0 * 0.9)
        dist, idx = ndi.distance_transform_edt(up == 0, return_distances=True, return_indices=True)
        near = solid & ~core & (up == 0) & (dist <= reach) & (v_ < .34) & (yy < canopy_line - th * .05)
        up = np.where(near, up[idx[0], idx[1]], up)
        label = np.where(solid & (up == 0), 1, up).astype(np.uint8)
        nclump = len(ids)
        foliage = label >= 2

    if nclump < 3:
        raise SystemExit(f'{stem}: only {nclump} clumps - the leaf test does not fit this picture, adjust TREES')

    # translucent / soft edge pixels and a margin around the tree: nearest piece (so a scaled copy loses nothing)
    margin = 28
    lab_src = label > 0
    _, idx = ndi.distance_transform_edt(~lab_src, return_distances=True, return_indices=True)
    label_a = np.where((~lab_src) & (A > 0), label[idx[0], idx[1]], label)      # every pixel that is not fully transparent has a piece, however far from the tree (stray faint specks)
    dist, idx = ndi.distance_transform_edt(label_a == 0, return_distances=True, return_indices=True)
    label_full = np.where((label_a == 0) & (dist <= margin), label_a[idx[0], idx[1]], label_a)

    # inside layer: the canopy (clump pixels + the bark pixels that touch them) eroded from the OUTLINE by 2 notes px
    r_in = max(2.0, 2.0 * th / 100.0)
    dist_out = ndi.distance_transform_edt(A >= 128)
    canopy_zone = ndi.binary_dilation(foliage, iterations=int(r_in * 2)) if foliage.any() else foliage
    inside = (A >= 128) & (dist_out >= r_in) & canopy_zone
    if cfg.get('no_inside'): inside[:] = False         # E6: a thin, airy picture (bamboo leaves) has no solid canopy to hide a hole in - the dark copy would only show as a ghost of every moved leaf star

    out = np.zeros((H, W, 4), np.uint8)
    out[..., 0] = label_full; out[..., 1] = np.where(inside, 255, 0); out[..., 3] = 255
    OUT.mkdir(parents=True, exist_ok=True)
    Image.fromarray(out, 'RGBA').save(OUT / f'{stem}.labels.webp', lossless=True, quality=100, method=6, exact=True)

    # pieces
    pieces = []
    gx = []; gy = []
    for pid in range(2, 2 + nclump):
        m = label == pid
        ys, xs = np.nonzero(m)
        pieces.append(dict(id=pid, area=int(m.sum()), bbox=[int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1],
                           cx=float((xs.min() + xs.max() + 1) / 2.0), cy=float((ys.min() + ys.max() + 1) / 2.0)))
    allx0 = min(p['bbox'][0] for p in pieces); allx1 = max(p['bbox'][2] for p in pieces)
    ally0 = min(p['bbox'][1] for p in pieces); ally1 = max(p['bbox'][3] for p in pieces)
    gcx, gcy = (allx0 + allx1) / 2.0, (ally0 + ally1) / 2.0
    hw, hh = max(1.0, (allx1 - allx0) / 2.0), max(1.0, (ally1 - ally0) / 2.0)
    for p in pieces:
        d = min(1.0, float(np.hypot((p['cx'] - gcx) / hw, (p['cy'] - gcy) / hh)))
        p['w'] = round(0.35 + (1 - 0.35) * d, 4)                                   # lerp(0.35, 1, min(distance, 1))
        p['h'] = round(float(np.clip((bot - p['cy']) / float(th), 0, 1)), 4)         # height above the foot, 0..1
        p['cx'] = round(p['cx'], 1); p['cy'] = round(p['cy'], 1)
    meta = dict(version=1, stem=stem, amp=cfg.get('amp', 1.0), slow=cfg.get('slow', 1.0), jitter=cfg.get('jitter', 0.0), res=cfg.get('res', 1), source=cfg['src'], width=W, height=H, kind=kind,
                visible=[int(left), int(top), int(right), int(bot)], foot=[round(foot[0], 1), foot[1]],
                height_px=int(th), pieces=pieces, trunk=1,
                fingerprint=alpha_fingerprint(A), fp_grid=FP,
                source_sha1=hashlib.sha1((ROOT / cfg['src']).read_bytes()).hexdigest()[:12],
                note='generated by scripts/art/split-tree-clumps.py - do not edit by hand; run it again after the picture is redrawn')
    (OUT / f'{stem}.json').write_text(json.dumps(meta, separators=(',', ':')))
    # report
    n_trunk = int((label == 1).sum()); n_leaf = int((label >= 2).sum())
    print(f'{stem}: {kind} {nclump} pieces, trunk {n_trunk * 100 // max(1, n_trunk + n_leaf)}% of solid px, inside {int(inside.sum()) * 100 // max(1, int(solid.sum()))}%')
    if debug:
        dbg = rgba[..., :3].astype(np.float32).copy()
        rng = np.random.RandomState(3)
        pal = rng.randint(60, 255, (260, 3)).astype(np.float32)
        pal[1] = (255, 255, 255)
        col = pal[label_full]
        showm = (A > 0)[..., None]
        col[label_full == 1] = (255, 255, 255)
        dbg = np.where(showm, dbg * .45 + col * .55, 60.0)
        dbg[(out[..., 1] > 0) & (A > 0)] *= .75
        Image.fromarray(dbg.astype(np.uint8)).resize((W // 2, H // 2)).save(Path(debug) / f'{stem}.png')
    return meta

def verify(stem):
    """Check what the game relies on: at several draw sizes, every pixel of the scaled picture that is not transparent falls on a labelled pixel (nothing is lost when the pieces are stacked)."""
    meta = json.loads((OUT / f'{stem}.json').read_text())
    lab = np.asarray(Image.open(OUT / f'{stem}.labels.webp'))[..., 0]
    pic = Image.open(ROOT / meta['source']).convert('RGBA')
    W, H = pic.size; bad_total = 0; rows = []
    assert lab.shape == (H, W), 'label map size'
    for sc in (.12, .2, .33, .5, 1.0, 1.7):
        pw, ph = max(1, round(W * sc)), max(1, round(H * sc))
        a = np.asarray(pic.resize((pw, ph), Image.BOX if sc < 1 else Image.BILINEAR))[..., 3]   # area / bilinear: what the browser does (no filter ringing)
        ys, xs = np.mgrid[0:ph, 0:pw]
        sy = np.minimum(H - 1, ((ys + .5) * H / ph).astype(int)); sx = np.minimum(W - 1, ((xs + .5) * W / pw).astype(int))
        unl = (a > 0) & (lab[sy, sx] == 0)
        bad_total += int(unl.sum()); rows.append(f'{sc:g}x:{int(unl.sum())}/{int((a > 0).sum())}')
    print(f'{stem}: unlabelled non-transparent pixels at draw sizes ' + ' '.join(rows) + ('  OK' if bad_total == 0 else '  FAIL'))
    return bad_total == 0

def write_index():
    """src/tree-clump-stems.js = the stems that HAVE data (tree-sway.js asks for no file that is not listed: a tree picture without data stands still and costs no 404)."""
    stems = sorted(p.name[:-5] for p in OUT.glob('*.json'))
    lines = ',\n'.join(f"  '{s}'" for s in stems)
    (ROOT / 'src' / 'tree-clump-stems.js').write_text(
        '// generated by scripts/art/split-tree-clumps.py (the list of img/tree-clumps/<stem>.json) - do not edit by hand\n'
        'export const TREE_CLUMP_STEMS = new Set([\n' + lines + '\n]);\n')
    print('index:', len(stems), 'stems')

def main():
    args = sys.argv[1:]; debug = None
    if args and args[0] == '--index':
        write_index(); return
    if args and args[0] == '--verify':
        ok = all([verify(n) for n in (args[1:] or list(TREES))]); sys.exit(0 if ok else 1)
    if '--debug' in args:
        i = args.index('--debug'); debug = args[i + 1]; Path(debug).mkdir(parents=True, exist_ok=True); del args[i:i + 2]
    names = args or list(TREES)
    for n in names:
        split_one(n, TREES[n], debug)
    write_index()

if __name__ == '__main__':
    main()
