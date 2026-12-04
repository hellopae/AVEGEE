#!/usr/bin/env python3
"""N3 evidence: the owner's 9 screen photos of zone 2 (IMG_0654-0662) next to the real game at the SAME view (left = photo warped onto the game's screen, right = game).

  python3 scripts/serve-nocache.py 8801 &                                       # from the repo root; BASE overrides the URL
  python3 scripts/n3-z2-shots.py <out-dir> <photo-dir> <homography.json> [tag=after] [numbers=654,655,...]
    homography.json = {"654": 3x3 matrix photo-pixel -> world unit, ...} written by scripts/n3-z2-match.py
    every pair is the game at the medium zoom (the owner's zoom: 1.033 screen px per world unit at 1400x755) centred on the photo's own centre; every station is built
    (an in-memory fixture - the save file is never written).  Also <tag>-IMG_xxxx-game.png (the game alone, no photo)."""
import importlib.util, io, json, os, sys
os.environ.setdefault('BASE', 'http://127.0.0.1:8801/index.html')
HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('n1', os.path.join(HERE, 'n1-walk-check.py'))
n1 = importlib.util.module_from_spec(spec); spec.loader.exec_module(n1)
import cv2, numpy as np
from playwright.sync_api import sync_playwright

W, HH = 1400, 755
BUILD_ALL = """()=>{const d=window.__stationDefs;for(const def of d){if(G.stations.some(s=>s.def.k===def.k))continue;
  G.stations.push({def,slots:[],crewK:null,intensity:3,build:0,buildWait:false,repair:0,repairWait:false,arrivalElapsed:0,fire:0,speedLv:0,capLv:0,fuelLv:0,mgCd:0});}
  G.syncBlocks(true);}"""

def boot_built(p, zone='asia'):
    browser, pg, errs = n1.boot_town(p, zone, W, HH)
    pg.evaluate("async()=>{const d=await import('./src/data.js');window.__stationDefs=d.STATIONS.filter(s=>s.k!=='frontier');}")
    pg.evaluate(BUILD_ALL)
    pg.evaluate("()=>document.getElementById('town-zoom-less').click()")
    return browser, pg, errs

def affine(pg):
    a = pg.evaluate("()=>window.__sceneToClient(0,0)"); b = pg.evaluate("()=>window.__sceneToClient(1000,1000)")
    s = (b[0] - a[0]) / 1000
    return np.float64([[s, 0, a[0]], [0, s, a[1]], [0, 0, 1]])

def shot(pg, centre, wait=3500):
    n1.place_town(pg, centre); pg.wait_for_timeout(wait)
    return cv2.imdecode(np.frombuffer(pg.screenshot(), np.uint8), cv2.IMREAD_COLOR)

def pen_masks(ph):
    """the owner's pens by colour: blue = building frames, green / orange / white = trees (thresholds measured on his strokes)"""
    hsv = cv2.cvtColor(ph, cv2.COLOR_BGR2HSV).astype(int); h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    blue = ((h >= 95) & (h <= 103) & (s > 85) & (v > 215)) | ((h >= 99) & (h <= 106) & (s > 200) & (v > 200))
    green = (h >= 40) & (h <= 52) & (s > 200) & (v > 115) & (v < 215)
    orange = (h >= 9) & (h <= 10) & (s >= 195) & (s <= 228) & (v >= 215) & (v <= 250)
    out = {}
    for k, m in (('blue', blue), ('green', green), ('orange', orange)):
        m = cv2.morphologyEx(m.astype(np.uint8) * 255, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
        nl, lab, st, _ = cv2.connectedComponentsWithStats(m)
        keep = np.zeros_like(m)
        for i in range(1, nl):
            if st[i, 4] >= 60: keep[lab == i] = 255
        out[k] = keep
    return out

def main(out, photos, hfile, tag='after', numbers=None):
    os.makedirs(out, exist_ok=True)
    Hs = json.load(open(hfile))
    nums = numbers.split(',') if numbers else sorted(Hs)
    with sync_playwright() as p:
        browser, pg, errs = boot_built(p)
        try:
            for n in nums:
                H = np.array(Hs[n])
                ph = cv2.imread(os.path.join(photos, f'IMG_0{n}.JPG'))
                c = cv2.perspectiveTransform(np.float32([[[ph.shape[1] / 2, ph.shape[0] / 2]]]), H)[0][0]
                img = shot(pg, [float(c[0]), float(c[1])])
                A = affine(pg)
                warped = cv2.warpPerspective(ph, A @ H, (W, HH))
                cv2.imwrite(f'{out}/{tag}-IMG_0{n}-game.png', img)
                over = img.copy()
                for k, col in (('blue', (255, 160, 0)), ('green', (255, 0, 255)), ('orange', (0, 200, 255))):
                    m = cv2.warpPerspective(pen_masks(ph)[k], A @ H, (W, HH), flags=cv2.INTER_NEAREST) > 0
                    over[m] = col
                pair = np.hstack([warped, over])
                cv2.imwrite(f'{out}/{tag}-IMG_0{n}-pair.jpg', pair, [cv2.IMWRITE_JPEG_QUALITY, 88])
                print('wrote', n, 'centre', [round(float(v)) for v in c], flush=True)
            print('errors:', errs)
        finally:
            browser.close()

if __name__ == '__main__':
    main(*sys.argv[1:])
