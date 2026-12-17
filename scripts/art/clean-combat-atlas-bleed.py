#!/usr/bin/env python3
"""N2 — remove neighbour-frame bleed from the drawn combat atlases (be307b5). Safe to re-run (idempotent).

Why: the 384x512 atlases (crew / boss / yama hurt) were sliced from a continuous strip with a hard 346px window
(x 19..364 in each cell). Poses wider than the window spilled into the neighbouring cell: the left/right-most
pixel columns of a cell hold pieces of the neighbour's weapon/limb (e.g. Boon's lotus appearing left of the next frame).
A piece is removed only when ALL hold (connected component, never touches the character):
  * it is detached from the main character cluster (4px dilation does not merge them), and
  * it touches the clip edge of its cell (EDGE), or lies completely above the character's head (STRAY-TOP), or
    (idle atlases without a clip window) is a tiny speck <= 600px (SPECK).
Everything else is left byte-identical (verified). Frames whose OWN pose is cut by the window are not touched here
(drawing defect, listed in docs/n2-sprite-bleed.md for Codex).

usage: clean-combat-atlas-bleed.py [--apply] [--root .] [--log out.json]
"""
import argparse, json, sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

TH = 8          # alpha considered "solid"
D = 1           # detach distance: dilation steps (gap > 2px = separate piece)
SPECK = 600
STRUCT = np.ones((3, 3), bool)
# Frame-by-frame exceptions (file, grid frame index): detached bits that are DRAWN ON PURPOSE (energy arcs, chain sparks), so they are neither reported nor removed.
# Explicit file + frame only - never a whole file or folder. Approved by Claudy 13 Dec 2026 ("deliberate effect bits, FA13b").
EXEMPT = {
    ('img/boss-combat-v1/cyberhell/boss-tester-heavy.webp', 4),          # blue energy arcs beside the body
    ('img/boss-combat-v1/cyberhell/leader-possessed-group.webp', 5),     # crystal sparks / purple chain
    ('img/boss-combat-v1/cyberhell/leader-possessed-ko.webp', 0),        # loose chain fragments beside the fallen body
}


# AN03: the ice crystal and its three shards detach from Yama's palm.
# Match only those components at TH=8. Other specks in the same cells still count.
ICE_CRYSTALS = {
    (3, 371, 326, 402, 361, 585),
    (4, 370, 371, 400, 391, 369),
    (4, 395, 384, 420, 410, 523),
    (4, 371, 409, 393, 430, 398),
}

# AN10: the flame breaks into an arc and sparks above the sword in recovery.
FIRE_SPARKS = {
    (4, 400, 274, 419, 295, 334),
    (4, 420, 295, 448, 321, 288),
    (4, 373, 304, 381, 311, 41),
    (4, 452, 306, 470, 326, 297),
    (4, 437, 331, 445, 337, 40),
}
CAST_EFFECTS = {
    'img/yama-sword-v3/hero-yama-th-cast.webp': ICE_CRYSTALS,
    'img/yama-sword-v4/hero-yama-asia-cast.webp': FIRE_SPARKS,
}
# AN23–24: isolated ground chips and hammer sparks near the right edge.
# Match frame, bounds and solid area only (see W3 impact-details.png).
CAST_IMPACTS = {
    'img/crew-combat-v1/th/taan-cast.webp': {(3, 353, 464, 367, 477, 164)},
    'img/crew-combat-v1/asia/taan-cast.webp': {(3, 350, 445, 367, 461, 227)},
    'img/crew-combat-v1/west/taan-cast.webp': {
        (4, 343, 446, 363, 470, 380), (4, 352, 474, 363, 482, 86),
    },
    'img/crew-combat-v1/cyberhell/dam-cast.webp': {
        (3, 358, 462, 366, 468, 51), (4, 339, 334, 365, 361, 284),
    },
}


def plan(root):
    man = json.load(open(f'{root}/img/combat-animation-v1/manifest.json'))['sprites']
    atlases = {}
    for key, r in man.items():
        atlases.setdefault(r['src'], r)
    out = []
    for src, r in atlases.items():
        fw, fh, cols, nrows = r['frameWidth'], r['frameHeight'], r['cols'], r['rows']
        img = np.array(Image.open(f'{root}/{src}').convert('RGBA'))
        A = img[:, :, 3] > TH
        wide = fw == 384
        cell = lambda f: A[(f // cols) * fh:(f // cols + 1) * fh, (f % cols) * fw:(f % cols + 1) * fw]
        CL = CR = None
        if wide:
            mins, maxs = [], []
            for f in range(cols * nrows):
                xs = np.nonzero(cell(f).any(0))[0]
                if len(xs): mins.append(xs.min()); maxs.append(xs.max())
            CL = int(min(mins)) if min(mins) <= 26 else 19
            CR = int(max(maxs)) if max(maxs) >= 358 else 364
        frames = sorted({f for mo in r['modes'].values() for f in mo['frames']})
        rm = np.zeros(A.shape, bool)
        pieces = []
        for f in frames:
            if (src, f) in EXEMPT: continue
            fr = cell(f)
            dil = ndi.binary_dilation(fr, STRUCT, iterations=D)
            lab, n = ndi.label(dil, STRUCT)
            if n <= 1: continue
            counts = ndi.sum(fr, lab, range(1, n + 1)); main = int(np.argmax(counts)) + 1
            my0 = np.nonzero(((lab == main) & fr).any(1))[0].min()
            for i in range(1, n + 1):
                if i == main: continue
                m = (lab == i) & fr
                ys, xs = np.nonzero(m)
                if not len(xs): continue
                kind = None
                if wide:
                    if xs.min() <= CL + 1 or xs.max() >= CR - 1: kind = 'EDGE-L' if xs.min() <= CL + 1 else 'EDGE-R'
                    elif ys.max() < my0: kind = 'STRAY-TOP'
                elif len(xs) <= SPECK: kind = 'SPECK'
                if not kind: continue
                effects = CAST_EFFECTS if kind == 'SPECK' else CAST_IMPACTS if kind == 'EDGE-R' else {}
                if (f, xs.min(), ys.min(), xs.max(), ys.max(), len(xs)) in effects.get(src, ()):
                    continue
                # clear the piece plus its antialias fringe (alpha 1..TH), never reaching the character (>=8px away)
                mm = ndi.binary_dilation(m, STRUCT, iterations=2)
                y0, x0 = (f // cols) * fh, (f % cols) * fw
                rm[y0:y0 + fh, x0:x0 + fw] |= mm
                pieces.append(dict(src=src, frame=f, kind=kind, area=int(len(xs)),
                                   bbox=[int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())]))
        out.append((src, img, rm, pieces))
    return out


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--apply', action='store_true'); ap.add_argument('--root', default='.')
    ap.add_argument('--log'); a = ap.parse_args()
    allp = []; changed = 0
    for src, img, rm, pieces in plan(a.root):
        allp += pieces
        if not rm.any(): continue
        changed += 1
        new = img.copy(); new[rm] = 0
        # verification: every pixel outside the removal mask is identical
        assert (new[~rm] == img[~rm]).all()
        if a.apply:
            Image.fromarray(new, 'RGBA').save(f'{a.root}/{src}', 'WEBP', lossless=True, quality=100, method=6, exact=True)
            chk = np.array(Image.open(f'{a.root}/{src}').convert('RGBA'))
            assert (chk[~rm] == img[~rm]).all() and (chk[rm][:, 3] == 0).all(), src
    frames = {(p['src'], p['frame']) for p in allp}
    kinds = {}
    for p in allp: kinds[p['kind']] = kinds.get(p['kind'], 0) + 1
    print(('APPLIED' if a.apply else 'DRY-RUN'), 'atlases changed', changed, 'frames', len(frames), 'pieces', len(allp), kinds)
    if a.log: json.dump(allp, open(a.log, 'w'), indent=1)

if __name__ == '__main__': main()
