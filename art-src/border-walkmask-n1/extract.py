"""Owner walk-area paintings (red = blocked) -> 1672x941 walk masks in game RLE format.
Usage: python3 extract.py <AVEGEE repo> <out dir>"""
import json, re, sys
from pathlib import Path
import cv2, numpy as np
from PIL import Image
repo, out = Path(sys.argv[1]), Path(sys.argv[2]); out.mkdir(exist_ok=True)
SRC = Path(__file__).parent / 'input'
COLS, ROWS = 1672, 941

def border12_base():
    t = (repo/'src/frontier-layout-th-asia.js').read_text()
    canvas = Image.new('RGB', (COLS, ROWS))
    for m in re.finditer(r'\{"src":"(img/frontier-route/zone1-2-v9/terrain-[^"]+)","x":(\d+),"y":(\d+),"w":(\d+),"h":(\d+)\}', t):
        src, x, y, w, h = m.group(1), *map(int, m.groups()[1:])
        canvas.paste(Image.open(repo/src).convert('RGB').resize((w, h), Image.LANCZOS), (x, y))
    return np.array(canvas)[:, :, ::-1]

def base(route):
    if route == '1-2': return border12_base()
    p = {'2-3': 'zone2-3-v5', '3-4': 'zone3-4-v3'}[route]
    im = cv2.imread(str(repo/f'img/frontier-route/{p}/overview.webp'))
    return cv2.resize(im, (COLS, ROWS), interpolation=cv2.INTER_AREA)

def match(owner, ref):
    g1 = cv2.cvtColor(owner, cv2.COLOR_BGR2GRAY); g2 = cv2.cvtColor(ref, cv2.COLOR_BGR2GRAY)
    # Tint changes colour, not edges: equalize both so ORB sees the same structure.
    g1, g2 = cv2.equalizeHist(g1), cv2.equalizeHist(g2)
    orb = cv2.ORB_create(8000)
    k1, d1 = orb.detectAndCompute(g1, None); k2, d2 = orb.detectAndCompute(g2, None)
    ms = sorted(cv2.BFMatcher(cv2.NORM_HAMMING, crossCheck=True).match(d1, d2), key=lambda m: m.distance)[:1200]
    A, inl = cv2.estimateAffinePartial2D(np.float32([k1[m.queryIdx].pt for m in ms]),
                                         np.float32([k2[m.trainIdx].pt for m in ms]), ransacReprojThreshold=3)
    return A, int(inl.sum())

def walkable(owner):
    b, g, r = [owner[:, :, i].astype(int) for i in range(3)]
    hsv = cv2.cvtColor(owner, cv2.COLOR_BGR2HSV)
    red = ((r - np.maximum(g, b)) > 55) & ((hsv[:, :, 0] <= 12) | (hsv[:, :, 0] >= 165)) & (hsv[:, :, 1] > 70)
    free = (~red).astype(np.uint8) * 255
    free = cv2.morphologyEx(free, cv2.MORPH_OPEN, np.ones((7, 7), np.uint8))
    free = cv2.morphologyEx(free, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    return free

def rle(mask):
    flat = (mask.ravel() > 0).astype(np.uint8); runs = []; cur = 0; n = 0
    for v in flat:
        if v == cur: n += 1
        else: runs.append(n); cur = v; n = 1
    runs.append(n); return runs

report = {}
for route, f in (('1-2', 'w1.JPG'), ('2-3', 'w2.JPG'), ('3-4', 'w3.JPG')):
    owner = cv2.imread(str(SRC/f)); ref = base(route)
    A, inl = match(owner, ref)
    # Compare the owner's tinted picture with the untinted art: paint = red pushed up vs green/blue.
    warped = cv2.warpAffine(owner, A, (COLS, ROWS), flags=cv2.INTER_LINEAR).astype(int)
    shift = (warped[:,:,2]-ref[:,:,2].astype(int)) - np.maximum(warped[:,:,1]-ref[:,:,1].astype(int), warped[:,:,0]-ref[:,:,0].astype(int))
    free = ((shift < 45).astype(np.uint8))*255
    free = cv2.morphologyEx(free, cv2.MORPH_OPEN, np.ones((5,5),np.uint8))
    m = cv2.morphologyEx(free, cv2.MORPH_CLOSE, np.ones((7,7),np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats((m > 0).astype(np.uint8), 8)
    keep = [1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))]  # one connected floor; lava falls are red in the art itself
    m = np.isin(lab, keep).astype(np.uint8) * 255
    # Fill pinholes (lamps / trees standing in the road) so the walk surface is solid.
    holes = cv2.bitwise_not(m); hn, hl, hs, _ = cv2.connectedComponentsWithStats((holes > 0).astype(np.uint8), 4)
    for i in range(1, hn):
        if hs[i, cv2.CC_STAT_AREA] < 400: m[hl == i] = 255
    cv2.imwrite(str(out/f'walkmask-{route}.png'), m)
    ov = ref.copy(); ov[m == 0] = (ov[m == 0] * .25).astype(np.uint8)
    cv2.imwrite(str(out/f'overlay-{route}.jpg'), ov, [cv2.IMWRITE_JPEG_QUALITY, 85])
    json.dump({'cols': COLS, 'rows': ROWS, 'runs': rle(m)}, open(out/f'walkmask-{route}.json', 'w'), separators=(',', ':'))
    report[route] = {'inliers': inl, 'scale': round(float(np.hypot(A[0,0], A[1,0])), 4), 'offset': [round(float(A[0,2]),1), round(float(A[1,2]),1)],
                     'components': len(keep), 'areas': sorted(int(st[i, cv2.CC_STAT_AREA]) for i in keep)[::-1], 'walk_px': int((m>0).sum())}
json.dump(report, open(out/'report.json', 'w'), indent=1); print(json.dumps(report, indent=1))
