#!/usr/bin/env python3
"""E7 evidence: WHERE do the flakes land? Takes N stills of a static view and keeps what is brighter (snow) or darker (rain) than the per-pixel median of the stack = the falling particles,
then writes the accumulated particle map next to the picture (a flake that falls over a roof / tree / person shows up there; one that falls under it is hidden and never does).
  BASE=http://127.0.0.1:8797/index.html python3 scripts/e7-flakes.py town <outprefix> <zone> [frames=60] [x y w h]     # town of a zone, static camera
  BASE=... python3 scripts/e7-flakes.py route <outprefix> <23|34> <x> <y> [zoom] [frames=60]
  BASE=... python3 scripts/e7-flakes.py post <outprefix> <zone> [frames=60]
  (all: 1440x900)"""
import io, os, sys
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import importlib.util
spec = importlib.util.spec_from_file_location('e7', os.path.join(HERE, 'e7-evidence.py')); e7 = importlib.util.module_from_spec(spec); spec.loader.exec_module(e7)
e12, q5 = e7.e12, e7.q5

def stack(pg, n, clip=None):
    frames = []
    for _ in range(n):
        frames.append(np.asarray(Image.open(io.BytesIO(pg.screenshot(**({'clip': clip} if clip else {})))).convert('RGB'), dtype=np.int16)); pg.wait_for_timeout(70)
    return np.stack(frames)

def report(stk, prefix, mode, thresh=None):
    med = np.median(stk, axis=0)
    lum = stk.sum(axis=3); mlum = med.sum(axis=2)
    d = lum - mlum[None]
    if mode == 'snow':    # a flake is a near-white square on a picture that is not white there (the median of the stack is the picture without the flakes)
        hit = (stk.min(axis=3) > 215) & (med.min(axis=2)[None] < 175) if thresh is None else (d > thresh)
    else:                 # rain: a drop is a thin light streak
        hit = d > 70
    acc = hit.sum(axis=0)
    base = Image.fromarray(np.clip(med, 0, 255).astype(np.uint8))
    heat = np.zeros(acc.shape + (3,), np.uint8); heat[acc > 0] = (255, 40, 200)
    over = Image.blend(base, Image.fromarray(heat), .0)
    out = np.asarray(base).copy(); out[acc > 0] = (255, 40, 200)
    Image.fromarray(out).save(prefix + '-flakemap.png'); base.save(prefix + '-median.png')
    print(prefix, 'particle pixels:', int((acc > 0).sum()), 'frames', len(stk))
    return acc

def run(kind, prefix, args):
    mode = 'rain' if (args and args[0] == 'cyberhell') or (kind == 'route' and args[0] == '34') else 'snow'
    with sync_playwright() as p:
        browser, pg, errs = e7.boot(p, 1440, 900)
        try:
            if kind == 'town':
                q5.goto_zone(pg, args[0]); e7.run_free(pg); pg.wait_for_timeout(3000); n = int(args[1]) if len(args) > 1 else 60
                clip = dict(x=float(args[2]), y=float(args[3]), width=float(args[4]), height=float(args[5])) if len(args) > 5 else None
            elif kind == 'post':
                q5.goto_zone(pg, args[0]); q5.open_frontier(pg); e7.run_free(pg); pg.wait_for_timeout(3000); n = int(args[1]) if len(args) > 1 else 60; clip = dict(x=float(args[2]), y=float(args[3]), width=float(args[4]), height=float(args[5])) if len(args) > 5 else None
            else:
                os.environ['ROUTE'] = args[0]; fr, to = e12.ROUTES[args[0]]; q5.goto_zone(pg, fr)
                e12.mount(pg, to, float(args[1]), float(args[2])); e7.run_free(pg); e12.zoom_to(pg, int(args[3] if len(args) > 3 else 2) - 1); pg.wait_for_timeout(2500)
                n = int(args[4]) if len(args) > 4 else 60; clip = dict(x=float(args[5]), y=float(args[6]), width=float(args[7]), height=float(args[8])) if len(args) > 8 else None
            stk = stack(pg, n, clip); report(stk, prefix, mode); print('errors', errs)
        finally: browser.close()

if __name__ == '__main__': run(sys.argv[1], sys.argv[2], sys.argv[3:])
