#!/usr/bin/env python3
"""N2 evidence: Yama on the bridges of the three border routes (the route view, src/dungeon-view.js), at the back edge / middle / near edge of the owner's walk mask, in the real game.

  python3 scripts/serve-nocache.py 8796 &                              # from the repo root; BASE overrides the URL
  python3 scripts/n2-border-shots.py <out-dir> <tag> [w=1440] [h=900] [zoomLevel=1]
        spots = SPOTS below (route, label, x, y of the map, 1672 x 941): for each, the mask column at x gives the back / near limit; one 3-row contact sheet per spot
Everything is an in-memory fixture (the save file is never written)."""
import importlib.util, io, os, sys
os.environ.setdefault('BASE', 'http://127.0.0.1:8796/index.html')
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
spec = importlib.util.spec_from_file_location('n1', os.path.join(HERE, 'n1-walk-check.py'))
n1 = importlib.util.module_from_spec(spec); spec.loader.exec_module(n1)
e12 = n1.e12
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw
import numpy as np

# (route, label, x, y) in map pixels (1672 x 941); y is a point of the deck, the mask column at x decides the limits
SPOTS = [
    ('12', 'golden-arch-bridge-W', 1130, 395), ('12', 'golden-arch-bridge-mid', 1200, 430), ('12', 'golden-arch-bridge-E', 1260, 460), ('12', 'exit-bridge', 1569, 815),
    ('23', 'bow-bridge-sala', 475, 491), ('23', 'bow-bridge-agura', 1202, 267), ('23', 'stair-bridge', 880, 410), ('23', 'arch-viaduct', 1160, 520),
    ('34', 'sala-descent', 246, 313), ('34', 'merchant-stair', 1301, 330), ('34', 'viaduct-W', 1000, 405), ('34', 'viaduct-E', 1180, 480),
]
MASKS = {'12': 'walkmask-1-2.png', '23': 'walkmask-2-3.png', '34': 'walkmask-3-4.png'}

def column_limits(route, x, y):
    m = np.array(Image.open(os.path.join(ROOT, 'art-src/border-walkmask-n1', MASKS[route]))) > 127
    col = m[:, int(x)]
    ys = np.where(col)[0]
    if not len(ys): return None
    # the run of floor that holds (or is nearest to) y
    runs, start = [], ys[0]
    for a, b in zip(ys, ys[1:]):
        if b != a + 1: runs.append((start, a)); start = b
    runs.append((start, ys[-1]))
    return min(runs, key=lambda r: 0 if r[0] <= y <= r[1] else min(abs(r[0] - y), abs(r[1] - y)))

def main(out, tag, w=1440, h=900, level=0):
    w, h, level = int(w), int(h), int(level)
    os.makedirs(out, exist_ok=True)
    only = os.environ.get('ONLY', '').split(',') if os.environ.get('ONLY') else None      # ONLY=merchant-stair,viaduct-W : just those spots
    with sync_playwright() as p:
        for route in ('12', '23', '34'):
            frm, to = e12.ROUTES[route]
            todo = [s for s in SPOTS if s[0] == route and (not only or s[1] in only)]
            if not todo: continue
            browser, pg, errs = e12.boot(p, w, h)
            try:
                pg.evaluate("()=>{for(const k of ['th','asia','west','cyberhell'])G.zoneIntroSeen[k]=true;}")
                n1.q5.goto_zone(pg, frm)
                for r, label, x, y in todo:
                    lim = column_limits(r, x, y)
                    if not lim: print('no floor', r, label); continue
                    top, bot = lim
                    tiles = []
                    for nm, yy in (('back', top + 3), ('middle', (top + bot) / 2), ('near', bot - 3)):
                        e12.mount(pg, to, x / 1672, yy / 941)
                        n1.dismiss(pg)
                        for _ in range(3): pg.evaluate("()=>document.querySelector('.e12-host [data-zoom=less]')?.click()")
                        for _ in range(level): pg.evaluate("()=>document.querySelector('.e12-host [data-zoom=more]')?.click()")
                        pg.wait_for_timeout(900)
                        c = pg.evaluate(n1.CAM, [x / 1672, yy / 941, x / 1672, yy / 941])
                        im = Image.open(io.BytesIO(pg.screenshot())).convert('RGB')
                        R = 150
                        crop = im.crop((int(c[0] - R), int(c[1] - R * .8), int(c[0] + R), int(c[1] + R * .6))).resize((600, 420), Image.LANCZOS)
                        ImageDraw.Draw(crop).text((4, 4), f'{r} {label} {nm} map=({x},{yy:.0f}) scale {c[2]:.2f}', fill=(255, 255, 0))
                        tiles.append(crop)
                    sheet = Image.new('RGB', (1800, 420))
                    for i, t in enumerate(tiles): sheet.paste(t, (i * 600, 0))
                    sheet.save(f'{out}/{tag}-border-{r}-{label}.png'); print('wrote', r, label, lim, flush=True)
            finally:
                browser.close()

if __name__ == '__main__':
    main(*sys.argv[1:])
