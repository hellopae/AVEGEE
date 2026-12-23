#!/usr/bin/env python3
"""SCENE-FX: per-picture masks for the painted lava / waterfalls / pond / torches of the battle + interrogation backdrops.

  python3 scripts/build-scene-fx.py rooms [outdir] [--only id,id]   FX1 + FX2: rooms and arenas, one data file per scene (img/scene-fx/scenes/<id>.json),
                                                     their masks, src/scene-fx-index.js and optional review overlays
  python3 scripts/build-scene-fx.py build            writes img/scene-fx/masks/*.webp + img/scene-fx/scene-fx-layout.json + inventory
  python3 scripts/build-scene-fx.py review <outdir>  writes overlay pictures (mask in cyan on the backdrop) + a contact sheet to look at

Nothing here draws anything: it only decides WHERE the already drawn frames (img/map-zone1/v5-fx/sheets, by Codex) may play.
A mask pixel stays only where the painted backdrop under it really is the fluid / flame (colour test, tight search box, small specks dropped,
holes closed, eroded so it never reaches the rock or the figures) - better no motion than motion on the rock.
"""
import json, subprocess, sys
from pathlib import Path
import numpy as np, cv2
from PIL import Image
from scipy import ndimage as ndi

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'img/scene-fx'
SHEETS = 'img/map-zone1/v5-fx/sheets/'
SIZE = (1672, 941)

# --- sheet recipes: frame counts / fps / blend from img/map-zone1/v5-fx/fx-layout.json (Codex / FX1). Opacity is lower than on the map (.72/.70/.68/.58): the
#     backdrops here are finished paintings (the map ground is a flat base), and the cyan sheets are more saturated than the painted ice falls.
#     FX5 (owner 23:47 "lava barely visible"): lava + lava falls are back at map strength or a little above (.85 / .9), embers + bubbles are larger and more numerous.
SHEET = {
    'lavafall':   dict(sheet='lavafall.webp', frames=8, fps=7, frameW=314, frameH=534, blend='overlay', opacity=.9, group='lavafall'),
    'waterfall':  dict(sheet='waterfall-ice.webp', frames=8, fps=8, frameW=242, frameH=541, blend='overlay', opacity=.30, group='waterfall'),
    'lava':       dict(sheet='lava-surface.webp', frames=8, fps=7, frameW=627, frameH=627, blend='overlay', opacity=.85, group='lava'),
    'water':      dict(sheet='ice-stream.webp', frames=8, fps=8, frameW=627, frameH=627, blend='overlay', opacity=.30, group='ice'),
    'bubble':     dict(sheet='lava-bubble.webp', frames=8, fps=9, frameW=144, frameH=144, blend='normal', opacity=.95, group='lava-bubble', mode='once', win=.42),
    'embers':     dict(sheet='embers-ash.webp', frames=8, fps=7, frameW=128, frameH=160, blend='screen', opacity=.9, group='embers', mode='rise'),
    'spray':      dict(sheet='lava-steam.webp', frames=6, fps=4, frameW=256, frameH=120, blend='normal', opacity=.36, group='spray'),
    'sparkle':    dict(sheet='water-sparkle.webp', frames=8, fps=8, frameW=160, frameH=80, blend='screen', opacity=.9, group='sparkle', mode='once', win=.6),
}

def hsv_of(rgb):
    h = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV).astype(int)
    return h[..., 0], h[..., 1], h[..., 2]

def preds(rgb):
    H, S, V = hsv_of(rgb)
    R, G, B = (rgb[..., i].astype(int) for i in range(3))
    hot = (R >= 215) & (B <= 95) & (S >= 140)                                  # lava: the rock / sky around it is dark red (R <= 190)
    return {
        'hot':    hot,
        'hotY':   hot | ((R >= 235) & (G >= 120) & (B <= 140) & (S >= 70)),     # + the yellow-white core
        'hotLow': (R >= 196) & (S >= 180) & (B <= 75),                          # far-away lava is dimmer
        'flame':  (R >= 235) & (G >= 130) & (B <= 120) & (S >= 110),
        'fall':   (((H >= 85) & (H <= 125) & (S >= 35) & (V >= 135)) | ((S <= 70) & (V >= 200))),   # blue / white streaks of a fall
        'pond':   (H >= 80) & (H <= 112) & (S >= 55) & (V >= 80),
    }

# --- scenes. box = [x0,y0,x1,y1] search box in picture px. kind: rect (one frame stretched over the bbox) | tile (pattern) | pulse (flicker of the painted pixels)
SCENES = {
 'img/map-zone1/battle-volcano-v1.webp': dict(id='battle-volcano', outdoor=True, pieces=[
    dict(id='lavafall-a',  kind='rect', recipe='lavafall', pred='hotY', box=[398,140,452,300], min=250),
    dict(id='lavafall-b',  kind='rect', recipe='lavafall', pred='hotY', box=[628,190,690,305], min=400),
    dict(id='lavafall-c',  kind='rect', recipe='lavafall', pred='hotY', box=[858,245,912,330], min=250),
    dict(id='lava-river-right', kind='tile', recipe='lava', pred='hotLow', box=[1090,262,1440,348], tile=[90,54], min=900, embers=14, ember_px=42, bubbles=8, bubble_px=36),
    dict(id='lava-pool-left',   kind='tile', recipe='lava', pred='hotLow', box=[285,285,572,352], tile=[90,54], min=900, embers=10, ember_px=42, bubbles=6, bubble_px=36),
    dict(id='volcano-streams',  kind='tile', recipe='lava', pred='hot', box=[1120,55,1250,235], tile=[60,36], min=300),
    dict(id='torch-left',  kind='pulse', pred='flame', box=[8,222,48,290], min=120),
    dict(id='torch-right', kind='pulse', pred='flame', box=[1598,255,1665,335], min=120),
 ]),
 'img/map-zone1/battle-ice-v1.webp': dict(id='battle-ice', outdoor=True, pieces=[
    dict(id='fall-big-right',  kind='rect', recipe='waterfall', pred='fall', box=[1150,100,1445,345], min=3000),
    dict(id='fall-center',     kind='rect', recipe='waterfall', pred='fall', box=[850,262,1075,362], min=1500),
    dict(id='fall-left',       kind='rect', recipe='waterfall', pred='fall', box=[676,200,735,342], min=500),
    dict(id='fall-small',      kind='rect', recipe='waterfall', pred='fall', box=[1028,145,1078,250], min=300),
 ]),
 'img/map-zone1/battle-forest-v1.webp': dict(id='battle-forest', outdoor=True, pieces=[
    dict(id='fall-a', kind='rect', recipe='waterfall', pred='fall', box=[438,148,508,262], min=500, op=.22),
    dict(id='fall-b', kind='rect', recipe='waterfall', pred='fall', box=[362,272,462,362], min=800, op=.22),
    dict(id='fall-c', kind='rect', recipe='waterfall', pred='fall', box=[628,165,695,255], min=200, op=.22),
    dict(id='pond',   kind='tile', recipe='water', pred='pond', box=[358,336,862,402], tile=[110,110], min=3000),
    dict(id='torch-1', kind='pulse', pred='flame', box=[940,300,985,350], min=40),
    dict(id='torch-2', kind='pulse', pred='flame', box=[1245,310,1290,350], min=40),
    dict(id='torch-3', kind='pulse', pred='flame', box=[1085,220,1135,262], min=40),
    dict(id='torch-4', kind='pulse', pred='flame', box=[1595,215,1655,262], min=120),
 ]),
 'img/frontier-route/battle-border-v1.webp': dict(id='battle-border', outdoor=True, pieces=[
    dict(id='lavafall-a', kind='rect', recipe='lavafall', pred='hotY', box=[378,160,436,292], min=500),
    dict(id='lava-glow-left', kind='tile', recipe='lava', pred='hot', box=[230,100,420,175], tile=[80,48], min=600, embers=8, ember_px=40),
    dict(id='fall-a', kind='rect', recipe='waterfall', pred='fall', box=[1118,200,1172,372], min=500, op=.22),
    dict(id='fall-b', kind='rect', recipe='waterfall', pred='fall', box=[772,190,812,275], min=250, op=.22),
 ]),
 'img/frontier-route/battle-border-23-v1.webp': dict(id='battle-border-23', outdoor=True, pieces=[
    # Leave the frozen east wall still. Two ribbons flow behind the maple.
    dict(id='fall-left', kind='rect', recipe='waterfall', pred='fall', box=[456,223,486,303], min=200, op=.33),
    dict(id='fall-main', kind='rect', recipe='waterfall', pred='fall', box=[476,225,566,425], min=1500, op=.45,
         points=[(476,225),(529,235),(550,273),(558,377),(565,418),(536,424),(502,384),(497,292)]),
    dict(id='brazier', kind='pulse', pred='flame', box=[1590,281,1664,343], min=200),
 ]),
 'img/frontier-route/battle-border-34-v1.webp': dict(id='battle-border-34', outdoor=True, pieces=[
    dict(id='fall-main', kind='rect', recipe='waterfall', pred='fall', box=[393,179,518,419], min=2000, op=.45,
         points=[(393,179),(453,193),(491,225),(505,332),(517,413),(469,418),(435,329),(410,292),(410,211)]),
    dict(id='lavafall-a', kind='rect', recipe='lavafall', pred='hotY', box=[1116,277,1169,433], min=500),
    dict(id='lavafall-b', kind='rect', recipe='lavafall', pred='hotY', box=[1258,268,1317,408], min=500),
    dict(id='lavafall-c', kind='rect', recipe='lavafall', pred='hotY', box=[1352,357,1387,419], min=200),
    dict(id='brazier', kind='pulse', pred='flame', box=[77,241,180,342], min=200),
 ]),
 'img/frontier-route/battle-cave-v1.webp': dict(id='battle-cave', outdoor=False, pieces=[
    dict(id='lavafall-a', kind='rect', recipe='lavafall', pred='hotY', box=[68,100,132,250], min=600),
    dict(id='lavafall-b', kind='rect', recipe='lavafall', pred='hotY', box=[218,160,276,285], min=300),
    dict(id='lava-cascade', kind='tile', recipe='lava', pred='hot', box=[0,285,200,480], tile=[90,54], min=1500, embers=12, ember_px=44, bubbles=6, bubble_px=40),
    dict(id='fall-far', kind='rect', recipe='waterfall', pred='fall', box=[1296,128,1330,292], min=250, op=.22),
    dict(id='torch-1', kind='pulse', pred='flame', box=[318,185,352,225], min=40),
    dict(id='torch-2', kind='pulse', pred='flame', box=[690,262,722,300], min=40),
    dict(id='torch-3', kind='pulse', pred='flame', box=[1370,320,1400,360], min=40),
    dict(id='torch-4', kind='pulse', pred='flame', box=[1612,350,1652,395], min=40),
 ]),
 'img/map-zone1/arena-v1.webp': dict(id='arena-th', outdoor=True, pieces=[
    dict(id='lava-streams', kind='tile', recipe='lava', pred='hot', box=[400,80,640,260], tile=[60,36], min=500, embers=8, ember_px=34),
    dict(id='fall-a', kind='rect', recipe='waterfall', pred='fall', box=[1455,150,1500,215], min=200, op=.22),
    dict(id='fall-b', kind='rect', recipe='waterfall', pred='fall', box=[1530,265,1572,320], min=200, op=.22),
    dict(id='river', kind='tile', recipe='water', pred='pond', box=[1300,330,1560,440], tile=[100,100], min=2000),
 ]),
}

# FX1 is a separate opt-in layout so production scenes never download pilot data.
# Polygons trace the banks / breaks in the cliffs. Only painted colours inside
# those contours survive, even in small gaps between the branches and railings.
def flow(name, recipe, points, fps, opacity, tile=None):
    xs, ys = zip(*points)
    return dict(id=name, kind='tile' if tile else 'rect', recipe=recipe, points=points,
                box=[min(xs), min(ys), max(xs)+1, max(ys)+1], fps=fps, op=opacity, tile=tile, min=40)

PILOT = {
 'img/theme-v4/arena-asia.webp': dict(id='arena-asia', outdoor=True, pieces=[
    flow('west', 'waterfall', [(217,264),(243,264),(267,270),(265,306),(254,311),(249,323),(227,323)], 8, .48),
    flow('east', 'waterfall', [(1475,260),(1524,262),(1512,304),(1496,315),(1463,306)], 7.4, .49),
    flow('east-edge', 'waterfall', [(1571,290),(1593,290),(1570,311),(1564,323),(1556,326)], 8.2, .43),
    flow('west-spray', 'spray', [(222,310),(248,308),(257,325),(243,340),(232,342)], 3.7, .38),
    flow('east-spray', 'spray', [(1453,308),(1486,303),(1512,310),(1554,315),(1566,326),(1537,344),(1488,344)], 4, .36),
    flow('west-high', 'waterfall', [(501,0),(520,0),(521,76),(503,74)], 6.8, .44),
    flow('west-bridge', 'waterfall', [(474,111),(493,114),(495,153),(473,152)], 7.3, .45),
    flow('west-far', 'waterfall', [(501,116),(512,122),(511,151),(501,154)], 6.3, .39),
    flow('west-edge', 'waterfall', [(605,124),(615,130),(618,164),(611,162)], 7.6, .4),
    flow('east-high', 'waterfall', [(1226,73),(1244,75),(1246,125),(1226,117)], 7.2, .5),
    flow('east-low', 'waterfall', [(1241,151),(1266,152),(1261,198),(1235,202)], 7.8, .48),
    flow('east-bridge', 'waterfall', [(1327,141),(1348,142),(1344,193),(1321,197)], 6.5, .43),
    flow('east-far', 'waterfall', [(1121,106),(1131,104),(1119,136),(1107,152),(1099,152)], 6.2, .38),
 ]),
 'img/rooms-wide/th-krata.webp': dict(id='th-krata', outdoor=True, pieces=[
    flow('back', 'lavafall', [(1078,0),(1145,0),(1143,75),(1110,75),(1094,39),(1083,59)], 5.4, .86),
    flow('far', 'lavafall', [(1523,144),(1539,141),(1531,213),(1516,211)], 6, .89),
    flow('right', 'lavafall', [(1607,272),(1640,270),(1637,351),(1601,342)], 6.6, .9),
    flow('river', 'lava', [(1396,154),(1449,168),(1454,188),(1440,194),(1515,213),(1551,222),(1529,248),
                           (1509,304),(1497,303),(1486,255),(1472,264),(1453,220),(1440,212),(1428,186),(1401,197)], 5.5, .85, [92,41]),
    flow('left-pool', 'lava', [(119,774),(191,802),(250,834),(231,915),(173,915),(185,836),(161,814),(126,811)], 6.2, .85, [119,72]),
    flow('left-gap', 'lava', [(311,873),(322,853),(329,915),(291,915)], 5.7, .82, [93,54]),
    flow('under', 'lava', [(1188,874),(1252,877),(1240,915),(1212,915)], 5.8, .85, [111,60]),
    flow('right-pool', 'lava', [(1366,855),(1382,879),(1428,895),(1462,865),(1443,915),(1378,915)], 6.3, .86, [118,71]),
    flow('right-gap', 'lava', [(1553,853),(1584,841),(1584,915),(1546,915)], 6.1, .83, [104,59]),
    flow('rim', 'lava', [(1621,837),(1688,806),(1652,870),(1629,882)], 5.9, .85, [105,59]),
 ]),
 'img/tea-asia-recovery.webp': dict(id='tea-asia', outdoor=True, pieces=[
    flow('upper-left', 'waterfall', [(124,222),(138,228),(151,269),(156,344),(133,348),(127,288)], 7.6, .68),
    flow('upper-right', 'waterfall', [(1569,132),(1591,127),(1588,224),(1567,230),(1567,206),(1558,201),(1563,151)], 8, .63),
    flow('lower-left', 'waterfall', [(129,576),(143,585),(155,614),(160,688),(134,697),(133,637)], 8.3, .62),
    flow('lower-left-gap', 'waterfall', [(262,640),(279,655),(279,716),(259,722)], 7.3, .64),
    flow('lower-right', 'waterfall', [(1563,804),(1582,801),(1578,882),(1554,890),(1556,831)], 7.8, .62),
    flow('lower-right-far', 'waterfall', [(1615,832),(1648,819),(1631,858),(1611,859)], 7.1, .48),
    flow('upper-pool', 'water', [(131,359),(156,364),(174,361),(169,370),(131,381)], 5.8, .42, [73,30]),
    flow('bend', 'water', [(273,218),(322,214),(311,225),(379,244),(365,255),(411,271),(422,285),
                           (368,303),(355,278),(330,264),(304,252)], 6.1, .55, [114,42]),
    flow('behind-posts', 'water', [(1132,239),(1178,238),(1161,252),(1161,265),(1177,273),(1152,284),(1136,273),(1123,266),(1143,256)], 5.2, .44, [79,29]),
    flow('right-channel', 'water', [(1540,251),(1589,262),(1558,301),(1540,313),(1534,288),(1553,266)], 6.4, .46, [84,38]),
    flow('left-channel', 'water', [(144,786),(179,785),(200,800),(232,803),(226,814),(207,837),(179,805),(157,798)], 6.5, .52, [99,43]),
    flow('headwater', 'water', [(346,94),(405,102),(392,125),(371,128),(361,117)], 4.7, .32, [68,24]),
 ]),
}


def pilot_mask(rgb, scene, spec, alternate):
    r, g, b = rgb.astype(int).transpose(2, 0, 1)
    recipe = spec['recipe']
    if recipe.startswith('lava'):
        # The live v2 replaces the cauldrons. Keep only molten pixels common to both paintings.
        def molten(im):
            red, green, blue = im.astype(int).transpose(2, 0, 1)
            return (red >= 222) & (green > 32) & (green > blue * 1.55) & (blue < 135)
        colour = molten(rgb) & molten(alternate)
    elif scene == 'arena-asia':
        colour = (b > 148) & (b > r + 19) & (b > g + 9) & (g > r + 6)
    elif spec['id'] == 'lower-right-far':
        colour = (b > 178) & (b > r + 17) & (g > r + 9)
    else:
        # Blue-green water is distinct from the lavender mist and the dark cliffs.
        colour = (b > 169) & (g > 148) & (g > r + 26) & (b >= g - 5) & (b < g + 42)
    inside = np.zeros(rgb.shape[:2], np.uint8)
    cv2.fillPoly(inside, [np.array(spec['points'], np.int32)], 1)
    core = cv2.erode(inside & colour.astype(np.uint8), np.ones((3, 3), np.uint8))
    _, labels, stats, _ = cv2.connectedComponentsWithStats(core)
    keep = stats[:, cv2.CC_STAT_AREA] >= 12
    keep[0] = False
    core = keep[labels].astype(np.float32)
    # Fade cascades into the painted mist before the sheet's pool ring.
    if recipe == 'waterfall':
        _, top, _, bottom = spec['box']
        height = bottom - top
        y = np.arange(height)
        core[top:bottom] *= np.clip(np.minimum(y / (.09*height), (height-y) / (.2*height)), 0, 1)[:, None]
    return core * cv2.GaussianBlur(core, (0, 0), 1.3)


def mask_for(rgb, P, spec):
    x0, y0, x1, y1 = spec['box']
    full = np.zeros(rgb.shape[:2], bool)
    full[y0:y1, x0:x1] = P[spec['pred']][y0:y1, x0:x1]
    u = full.astype(np.uint8)
    if 'points' in spec:  # Follow sloping banks where the adjacent snow also passes the water colour test.
        inside = np.zeros_like(u)
        cv2.fillPoly(inside, [np.array(spec['points'], np.int32)], 1)
        u &= inside
    u = cv2.morphologyEx(u, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))
    # holes smaller than 150 px are painted detail inside the fluid
    inv = ~u.astype(bool); lab, n = ndi.label(inv)
    if n:
        sz = ndi.sum(inv, lab, range(1, n + 1)); u = u | np.isin(lab, [i + 1 for i, s in enumerate(sz) if s < 150])
    lab, n = ndi.label(u)
    if n:
        sz = ndi.sum(u, lab, range(1, n + 1)); u = np.isin(lab, [i + 1 for i, s in enumerate(sz) if s >= max(12, spec.get('min', 100) // 12)])
    u = u.astype(np.uint8)
    if spec['kind'] != 'pulse':
        u = cv2.erode(u, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3)))
    soft = cv2.GaussianBlur(u.astype(np.float32), (0, 0), .8)      # 1 px feather: no hard stair-step edge
    return np.clip(soft * (u > 0) + soft * .0, 0, 1) if False else np.clip(soft, 0, 1) * (cv2.dilate(u, np.ones((3, 3), np.uint8)) > 0)

def embers(m, n, seed, px, recipe='embers'):
    """n placed rising embers on the (flat) lava of mask m: inside the mask, not on its edge, spaced apart. Deterministic."""
    rng = np.random.default_rng(1000 + seed)
    core = cv2.erode((m > .6).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
    ys, xs = np.nonzero(core)
    if len(xs) < 40: return None
    spots, tries = [], 0
    while len(spots) < n and tries < 1500:
        tries += 1; i = int(rng.integers(len(xs))); x, y = int(xs[i]), int(ys[i])      # m is a full-picture mask
        if any((x - s[0]) ** 2 + (y - s[1]) ** 2 < (px * 1.25) ** 2 for s in spots): continue
        spots.append([x, y, px, round(px * 1.25), 0, round(float(rng.random()), 3), round(2.6 + float(rng.random()) * 2.2, 2), round(float(rng.random() - .5) * px * .6, 1), -round(px * (1.1 + float(rng.random()) * .8), 1)])
    r = SHEET[recipe]
    xs2 = [s[0] for s in spots]; ys2 = [s[1] for s in spots]
    if recipe == 'bubble':
        for s in spots: s[3] = s[2]; s[7] = 0; s[8] = 0; s[6] = round(2.2 + (s[5] * 2.5), 2)
    extra = {k: r[k] for k in ('mode', 'win') if k in r}
    rx0, ry0 = max(0, min(xs2) - px), max(0, min(ys2) - px * 2); rx1, ry1 = min(SIZE[0], max(xs2) + px), min(SIZE[1], max(ys2) + px)
    return dict(id=f'{recipe}-{seed}', kind='embers', **extra, rect=[rx0, ry0, rx1 - rx0, ry1 - ry0], sheet=r['sheet'], frames=r['frames'], fps=r['fps'],
                frameW=r['frameW'], frameH=r['frameH'], blend=r['blend'], opacity=r['opacity'], group=r['group'], spriteW=px, spriteH=round(px * 1.25) if recipe == 'embers' else px, spots=spots)

def save_mask(m, rect, mid):
    x0, y0, w, h = rect
    crop = (m[y0:y0 + h, x0:x0 + w] * 255).astype(np.uint8)
    rgba = np.dstack([np.full_like(crop, 255)] * 3 + [crop])
    Image.fromarray(rgba, 'RGBA').save(OUT / 'masks' / f'{mid}.webp', lossless=True, method=6)
    return crop


def frame_fields(r, spec):
    return dict(sheet=r['sheet'], frames=r['frames'], fps=spec.get('fps', r['fps']), frameW=r['frameW'], frameH=r['frameH'],
                blend=r['blend'], opacity=spec.get('op', r['opacity']), group=r['group'])


def build(review=None):
    OUT.mkdir(parents=True, exist_ok=True); (OUT / 'masks').mkdir(exist_ok=True)
    layout = {'schemaVersion': 1, 'note': 'SCENE-FX: where the drawn lava / waterfall / pond frames play over the battle + interrogation backdrops. Space = backdrop picture px. Masks cropped to rect (alpha = coverage).',
              'sheetsDir': SHEETS, 'masksDir': 'img/scene-fx/masks/', 'scenes': {}}
    inventory = {}
    for src, scene in SCENES.items():
        rgb = np.asarray(Image.open(ROOT / src).convert('RGB'))
        h, w = rgb.shape[:2]; P = preds(rgb)
        pieces, info = [], []
        overlay = rgb.copy() if review else None
        for spec in scene['pieces']:
            m = mask_for(rgb, P, spec)
            area = int((m > .5).sum())
            ys, xs = np.nonzero(m > .02)
            rec = dict(id=spec['id'], kind=spec['kind'], pred=spec.get('pred', spec.get('recipe')), area=area, box=spec['box'])
            if area < spec.get('min', 100) or len(xs) == 0:
                rec['off'] = f'only {area} px of the painted fluid / flame found (need {spec.get("min", 100)})'; info.append(rec); continue
            x0, y0, x1, y1 = int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1
            rect = [x0, y0, x1 - x0, y1 - y0]
            mid = f"{scene['id']}--{spec['id']}"
            crop = save_mask(m, rect, mid)
            piece = dict(id=mid, kind=spec['kind'], rect=rect, mask=mid)
            if spec['kind'] == 'pulse':
                piece.update(period=2.4 + (len(pieces) % 3) * .7, phase=round((len(pieces) * .37) % 1, 2), depth=.22, group='torch')
            else:
                r = SHEET[spec['recipe']]
                piece.update(frame_fields(r, spec))
                if spec['kind'] == 'tile':
                    piece['tile'] = spec['tile']
            pieces.append(piece); rec.update(rect=rect, kept=True); info.append(rec)
            if spec.get('embers'):
                e = embers(m, spec['embers'], len(pieces), spec.get('ember_px', 28))
                if e: pieces.append(e); rec['embers'] = len(e['spots'])
            if spec.get('bubbles'):
                e = embers(m, spec['bubbles'], len(pieces) + 50, spec.get('bubble_px', 34), 'bubble')
                if e: pieces.append(e); rec['bubbles'] = len(e['spots'])
            if overlay is not None:
                a = np.zeros((h, w), bool); a[y0:y1, x0:x1] = crop > 60
                overlay[a] = (overlay[a] * .35 + np.array([0, 255, 255]) * .65).astype(np.uint8)
                cv2.rectangle(overlay, (x0, y0), (x1, y1), (255, 255, 0), 1)
                cv2.putText(overlay, spec['id'], (x0, max(10, y0 - 3)), cv2.FONT_HERSHEY_SIMPLEX, .4, (255, 255, 255), 1)
        layout['scenes'][src] = dict(id=scene['id'], size=[w, h], outdoor=scene['outdoor'], pieces=pieces)
        inventory[src] = dict(id=scene['id'], size=[w, h], outdoor=scene['outdoor'], pieces=info)
        if review is not None:
            Path(review).mkdir(parents=True, exist_ok=True)
            Image.fromarray(overlay).save(Path(review) / f"{scene['id']}.jpg", quality=88)
    (OUT / 'scene-fx-layout.json').write_text(json.dumps(layout, ensure_ascii=False, separators=(',', ':')))
    (OUT / 'build-report.json').write_text(json.dumps(inventory, ensure_ascii=False, indent=1))
    for src, v in inventory.items():
        print(v['id'], [(p['id'], p['area'], 'off' if 'off' in p else 'ok') for p in v['pieces']])

# ------------------------------------------------------------------------------------------------ FX1 + FX2: one data file per scene
FLUID = {   # the painted colour a mask may keep, by name (scene_fx_rooms.py `c=`)
    'molten': lambda r, g, b: (r >= 222) & (g > 32) & (g > b * 1.55) & (b < 135),
    'hot':    lambda r, g, b: (r >= 205) & (g >= 45) & (g > b * 1.25) & (b < 130) & (r - b >= 110),
    'ember':  lambda r, g, b: (r >= 185) & (g >= 30) & (r > g * 1.45) & (r - b >= 120) & (b < 110),   # lava deep in a crevice
    'red':    lambda r, g, b: (r >= 180) & (g >= 22) & (r > g * 1.7) & (r - b >= 100) & (b < 140),
    'glow':   lambda r, g, b: (r >= 165) & (g >= 25) & (r > g * 2) & (r - b >= 85) & (b < 130),       # far river in a purple haze
    'dim':    lambda r, g, b: (r >= 150) & (g >= 22) & (r > g * 1.8) & (r - b >= 75) & (b < 120),
    'water':  lambda r, g, b: (b > 148) & (b > r + 19) & (g > b - 48) & (g > r + 6),
    'magma':  lambda r, g, b: (r >= 185) & (g >= 30) & (r > g * 1.3) & (r - b >= 80) & (b < 150),      # Zone 4 lava; neon purple / cyan never passes
    'rose':   lambda r, g, b: (r >= 170) & (r > g * 1.35) & (r - b >= 35) & (r > b * 1.15),          # its pink channels under the ice
    'cyan':   lambda r, g, b: (b > 190) & (g > 170) & (b > r + 60),                                   # Zone 4 falls (light pillars stay outside the polygons)
    'deep':   lambda r, g, b: (b > 100) & (b > r + 26) & (g > r + 12) & (g > b - 60),
    'pale':   lambda r, g, b: (b > 140) & (b > r + 19) & (g > r + 4) & (g > b - 62),     # lavender-white falls in cloud light
    'azure':  lambda r, g, b: (b > 175) & (b > r + 52) & (g > r + 22),                    # Zone 3 ice-blue falls (polygons keep them off the snow)
    'frost':  lambda r, g, b: (b > 195) & (b > r + 16) & (g >= r - 4),                    # the same falls in daylight
    'teal':   lambda r, g, b: (b > 78) & (g > r + 18) & (b > r + 18),                     # thin falls in a dark green-blue shaft
}


def room_mask(rgb, spec, cuts, used, keep_in=None):
    """Painted fluid pixels inside the piece's polygons; never on a cut-out, never twice in one blend. `keep_in` = only inside this area."""
    r, g, b = rgb.astype(int).transpose(2, 0, 1)
    inside = np.zeros(rgb.shape[:2], np.uint8)
    for poly in spec['polys']:
        cv2.fillPoly(inside, [np.array(poly, np.int32)], 1)
    core = cv2.erode(inside & FLUID[spec['c']](r, g, b).astype(np.uint8), np.ones((3, 3), np.uint8))
    core[cuts | used] = 0
    if keep_in is not None:
        core[~keep_in] = 0
    _, labels, stats, _ = cv2.connectedComponentsWithStats(core)
    keep = stats[:, cv2.CC_STAT_AREA] >= 14
    keep[0] = False
    core = keep[labels].astype(np.float32)
    if spec['recipe'] in ('waterfall', 'lavafall'):   # the pool ring of the drawn column fades into the painted foot
        for poly in spec['polys']:
            ys = [p[1] for p in poly]; xs = [p[0] for p in poly]
            top, bottom = max(0, min(ys)), min(rgb.shape[0], max(ys))
            y = np.arange(bottom - top); height = bottom - top
            fade = np.clip(np.minimum((y + 1) / (.09 * height), (height - y) / (.2 * height)), 0, 1)
            core[top:bottom, max(0, min(xs)):max(xs)] *= fade[:, None]
    return core * cv2.GaussianBlur(core, (0, 0), 1.3)


def front_cuts():
    return json.loads(subprocess.run(['node', str(ROOT / 'scripts/room-cutouts.mjs')], capture_output=True, text=True, check=True, cwd=ROOT).stdout)


# The front trees of the Zone 1 rooms (room.js ROOM_FRONT_TREES): (x, root y, height) as shares of the picture. A mask laid over the actor
# canvas must not touch their crowns, so every banyan colour that can stand there is subtracted, with room for the sway.
FRONT_TREES = {'th-tarang': [(.105, 1.14, .49)], 'th-lan': [(.94, 1.14, .53)], 'th-krata': [(.105, 1.13, .50)], 'th-tea': [(.125, 1.14, .49)],
               'th-canteen': [(.405, 1.18, .62), (1.03, 1.2, .52)]}
TREE_ART = ('img/theme-v4/town-tree-red-th-v1.webp', 'img/theme-v4/town-tree-th-v1.webp', 'img/theme-v4/town-tree-snow-th-v1.webp',
            'img/map-zone1/v7r/sprites/pilot-red-tree-00.webp')


def tree_union(sid, shape):
    H, W = shape
    out = Image.new('L', (W, H), 0)
    for x, y, height in FRONT_TREES.get(sid, []):
        for art in TREE_ART:
            sprite = Image.open(ROOT / art).convert('RGBA')
            th = round(height * H); tw = round(th * sprite.width / sprite.height)
            alpha = sprite.resize((tw, th)).getchannel('A').point(lambda v: 255 if v > 24 else 0)
            out.paste(255, (round(x * W - tw / 2), round(y * H - th)), alpha)
    return cv2.dilate((np.asarray(out) > 0).astype(np.uint8), np.ones((25, 25), np.uint8)) > 0


def cut_union(files, shape):
    union = np.zeros(shape, np.uint8)
    for f in files:
        im = Image.open(ROOT / f)
        if (im.height, im.width) == shape and 'A' in im.getbands():
            union |= (np.asarray(im.getchannel('A')) > 24).astype(np.uint8)
    return cv2.dilate(union, np.ones((3, 3), np.uint8)) > 0


def build_rooms(review=None, only=None):
    from scene_fx_rooms import SCENES as ROOMS
    (OUT / 'masks').mkdir(parents=True, exist_ok=True); (OUT / 'scenes').mkdir(exist_ok=True)
    cuts_of = front_cuts()
    index = {}
    for src, scene in {**PILOT, **ROOMS}.items():
        pilot = src in PILOT
        sid = scene['id']
        keys = [src] + (['img/rooms-wide/th-krata-v2.webp'] if sid == 'th-krata' else [])
        for key in keys:
            index[key] = sid
        if only and sid not in only:
            continue
        rgb = np.asarray(Image.open(ROOT / src).convert('RGB'))
        h, w = rgb.shape[:2]
        alternate = None
        if sid == 'th-krata':
            alternate = np.asarray(Image.open(ROOT / 'img/rooms-wide/th-krata-v2.webp').convert('RGB'))
            assert alternate.shape == rgb.shape
        cuts = cut_union([f for key in keys for f in cuts_of.get(key, {}).get('layers', [])], (h, w))
        front = cut_union([f for key in keys for f in cuts_of.get(key, {}).get('front', [])], (h, w))
        # Zone 1 rooms paint their front piece (rails AND the gorge behind them) on the actor canvas: fluid there has to lie above that canvas.
        # Nobody is ever drawn in front of that piece where the gorge is, so the layer covers only painted lava.
        painted_front = sid.startswith(('th-',))
        inner = cv2.erode(front.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
        trees = tree_union(sid, (h, w)) if painted_front else None
        used = {}
        for old in (OUT / 'masks').glob(f'{sid}--*.webp'):
            old.unlink()
        pieces, areas = [], []
        empty = []
        overlay = rgb.copy() if review else None
        for spec in scene['pieces']:
            blend = SHEET[spec['recipe']]['blend']
            if not pilot and (spec['recipe'] == 'water' or (spec['recipe'] == 'lava' and spec['c'] in ('dim', 'glow'))):
                blend = 'hard-light'   # pale rivers and dim crevices swallow an overlay
            blend = spec.get('blend', blend)   # before `taken`: pieces that share a blend must not overlap
            taken = used.setdefault(blend, np.zeros((h, w), bool))
            over = False
            if pilot:
                m = pilot_mask(rgb, sid, spec, alternate)
            else:
                # Zones 2-4 reveal their front piece (actor pixels are erased over it, the backdrop shows), and that piece holds the whole gorge:
                # the colour key alone keeps its rails and snow still.
                m = room_mask(rgb, spec, cuts | front if painted_front else cuts, taken)
                if painted_front and spec['kind'] == 'tile':
                    above = room_mask(rgb, spec, cuts | trees, taken, inner)
                    if (above > .5).sum() > (m > .5).sum():
                        m, over = above, True
            area = int((m > .5).sum())
            ys, xs = np.nonzero(m > .02)
            areas.append((spec['id'], area))
            if area < 40:
                empty.append(f'{sid}/{spec["id"]}: only {area} px')
                continue
            x0, y0 = int(xs.min()), int(ys.min())
            rect = [x0, y0, int(xs.max()) + 1 - x0, int(ys.max()) + 1 - y0]
            mid = f"{sid}--{spec['id']}"
            crop = save_mask(m, rect, mid)
            taken[y0:y0 + rect[3], x0:x0 + rect[2]] |= crop > 0
            r = SHEET[spec['recipe']]
            piece = dict(id=mid, kind=spec['kind'], rect=rect, mask=mid, **frame_fields(r, spec))
            if spec['kind'] == 'tile':
                piece['tile'] = spec['tile']
                # Picture pixels / second. Distant ripples move towards the bend.
                if pilot:
                    piece['drift'] = ([4, 3] if r['group'] == 'lava' else
                                      [-14, 7] if spec['id'] in ('behind-posts', 'right-channel') else [17, 7])
                else:
                    piece['drift'] = spec['drift']
                # Pale painted rivers swallow an overlay: hard light keeps the drawn ripples visible.
                if r['group'] == 'ice':
                    piece['blend'] = 'hard-light'
                elif not pilot and blend == 'hard-light':
                    piece.update(blend=blend, opacity=min(piece['opacity'], .72))
            if over:
                piece['over'] = True
            if r['group'] == 'waterfall':
                piece['opacity'] = round(min(.9, piece['opacity'] * 1.35), 2)
            if spec.get('blend'):   # near-white painted water swallows an overlay: the shape asks for its own blend
                piece.update(blend=spec['blend'], opacity=min(piece['opacity'], spec.get('cap', 1)))
            pieces.append(piece)
            if overlay is not None:
                a = np.zeros((h, w), bool); a[y0:y0 + rect[3], x0:x0 + rect[2]] = crop > 60
                tint = np.array([0, 255, 255] if r['group'].startswith('lava') else [255, 0, 255])
                overlay[a] = (overlay[a] * .25 + tint * .75).astype(np.uint8)
                cv2.rectangle(overlay, (x0, y0), (x0 + rect[2], y0 + rect[3]), (255, 255, 0), 1)
                cv2.putText(overlay, spec['id'], (x0, max(10, y0 - 3)), cv2.FONT_HERSHEY_SIMPLEX, .45, (255, 255, 255), 1)
        record = dict(id=sid, size=[w, h], outdoor=scene['outdoor'], pieces=pieces, preclip=True)
        data = dict(schemaVersion=1, sheetsDir=SHEETS, masksDir='img/scene-fx/masks/', scenes={key: record for key in keys})
        (OUT / 'scenes' / f'{sid}.json').write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')))
        if overlay is not None:
            Path(review).mkdir(parents=True, exist_ok=True)
            Image.fromarray(overlay).save(Path(review) / f'{sid}.jpg', quality=88)
        print(sid, len(pieces), areas)
        if empty:
            print('  EMPTY', empty)
    body = ''.join(f"  '{k}':'{v}',\n" for k, v in index.items())
    (ROOT / 'src/scene-fx-index.js').write_text('// Generated by scripts/build-scene-fx.py rooms - which pictures have a data file in img/scene-fx/scenes/.\n'
                                                f'export const SCENE_FX_SCENES = Object.freeze({{\n{body}}});\n')


if __name__ == '__main__':
    args = sys.argv[1:]
    cmd = args[0] if args else 'build'
    only = None
    if '--only' in args:
        i = args.index('--only'); only = set(args[i + 1].split(',')); del args[i:i + 2]
    out = args[1] if len(args) > 1 else None
    if cmd in ('rooms', 'pilot'):
        sys.path.insert(0, str(ROOT / 'scripts'))
        build_rooms(out, only)
    else:
        build(out if cmd == 'review' else None)
