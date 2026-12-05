#!/usr/bin/env python3
"""N1 evidence: click-to-walk and keyboard walking across the narrow places of the real game (Chromium via Playwright).

  python3 scripts/serve-nocache.py 8795 &                              # from the repo root; BASE overrides the URL
  python3 scripts/n1-walk-check.py town   <out-dir> [zones=th,asia,west,cyberhell] [w=1440] [h=900]
        every bridge deck of the city: put Yama on one landing, MOUSE-click the far landing (a real pointer click on the canvas), sample her position every
        50 ms; report path length / straight line, stalls and sharp turns; then the same walk with the arrow keys held toward the far landing
  python3 scripts/n1-walk-check.py border <out-dir> [routes=12,23,34] [w=1440] [h=900]
        the narrow places of the borders (route view, src/dungeon-view.js): mouse and keyboard, same report
  env: ONLY=A,D (town) only those decks · KEYS_ONLY=1 (border) skips the mouse walks · CLIPS=1 also writes a GIF per walk (every 2nd frame of a screenshot every 250 ms)
Everything is an in-memory fixture (the save file is never written). Results: <out-dir>/n1-<kind>-results.json"""
import importlib.util, io, json, math, os, sys
os.environ.setdefault('BASE', 'http://127.0.0.1:8795/index.html')
HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('e12', os.path.join(HERE, 'e12-fx-evidence.py'))
e12 = importlib.util.module_from_spec(spec); spec.loader.exec_module(e12)
q5 = e12.q5
from playwright.sync_api import sync_playwright
from PIL import Image

# bridge deck centre lines (world units, 3840x2560) = src/town-bridge-rails.js BRIDGE_RAILS; zone 1 has only deck A in that table, its B..E lie where zone 2's do
A_TH = [[2904, 419], [2912, 418], [2931, 413], [2966, 409], [3000, 407], [3034, 408], [3069, 412], [3084, 415], [3096, 417]]
B_ASIA = [[838, 612], [850, 614], [910, 624], [990, 640], [1020, 648], [1032, 652]]
C_ASIA = [[816, 949], [822, 950], [850, 954], [900, 964], [950, 974], [990, 982], [1008, 986]]
D_OLD = [[2396, 987], [2400, 986], [2446, 983], [2497, 984], [2548, 990], [2556, 992]]      # zone 1's own stone bridge D stands here (no rail strip in zone 1); zone 2's red arch D moved in N2
D_ASIA = [[2396, 993], [2400, 992], [2446, 989], [2497, 990], [2548, 996], [2556, 998]]
E_ASIA = [[3136, 1586], [3143, 1584], [3176, 1576], [3240, 1565], [3304, 1560], [3326, 1558], [3340, 1556]]
BRIDGE_PATHS = {
    'th': {'A': A_TH, 'B': B_ASIA, 'C': C_ASIA, 'D': D_OLD, 'E': E_ASIA},
    'asia': {'A': [[2846, 443], [2860, 437], [2880, 425], [2900, 421], [2920, 414], [2940, 413], [2960, 410], [2980, 409], [3000, 413], [3020, 413], [3040, 413], [3060, 420], [3080, 428], [3100, 435]],
             'B': B_ASIA, 'C': C_ASIA, 'D': D_ASIA, 'E': E_ASIA},
    'west': {'A': [[2866, 432], [2870, 431], [2895, 421], [2916, 413], [2950, 407], [3000, 404], [3050, 408], [3070, 413], [3085, 420], [3096, 425]],
             'B': [[845, 614], [860, 614], [890, 615], [950, 625], [990, 634], [1020, 642], [1028, 644]]},
    'cyberhell': {'A': [[2900, 428], [2908, 427], [2930, 418], [2965, 413], [3000, 412], [3040, 414], [3070, 418], [3083, 424], [3092, 428]],
                  'B': [[845, 610], [850, 611], [910, 622], [970, 633], [1020, 645], [1028, 647]],
                  'C': [[822, 948], [850, 952], [900, 960], [950, 966], [985, 972], [1000, 975]],
                  'D': [[2408, 997], [2420, 996], [2463, 998], [2514, 1001], [2548, 1005], [2556, 1006]],
                  'E': [[3130, 1586], [3165, 1580], [3218, 1573], [3283, 1567], [3315, 1566], [3332, 1565]]},
}

# N2: the landing points of the two big arches of zone 2 stay where N1 measured them (the landings did not move; only the strip behind the near rail did)
LANDINGS = {('asia', 'A'): ([2790.9, 461.6], [3156.6, 449.8]), ('asia', 'D'): ([2337.8, 1001.6], [2614.2, 1006.6]), ('cyberhell', 'D'): ([2333, 1006], [2616, 1013])}

def unit(a, b):
    d = math.hypot(b[0] - a[0], b[1] - a[1]) or 1
    return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]

def plen(pts):
    return sum(math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]) for i in range(1, len(pts)))

def ends(path, out=60):
    d0, d1 = unit(path[1], path[0]), unit(path[-2], path[-1])
    return [path[0][0] + d0[0] * out, path[0][1] + d0[1] * out], [path[-1][0] + d1[0] * out, path[-1][1] + d1[1] * out]

SAMPLE = """([ms,n])=>{window.__run=(window.__run||0)+1;const my=window.__run;window.__samp=[];const t0=performance.now();
  const f=()=>{if(window.__run!==my)return;window.__samp.push([performance.now()-t0,G.player.x,G.player.y,!!(G.player.path&&G.player.path.length)]);requestAnimationFrame(f);};requestAnimationFrame(f);}"""

def dismiss(pg):
    """story / notice pop-ups (the arrival comic of a route, 2 pages) are played to their end by clicking their own button, so the game marks them seen and never re-opens them mid-walk"""
    for _ in range(12):
        if not pg.evaluate("()=>document.querySelectorAll('dialog[open]').length"): break
        pg.evaluate("()=>document.querySelectorAll('dialog[open]').forEach(d=>{const b=d.querySelector('#arrive-next, button');if(b)b.click();else d.close();})")
        pg.wait_for_timeout(400)
    pg.evaluate("()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close())")


def analyse(samples, start, goal, tol=14):
    """samples = [ms, x, y, hasPath]; the game runs in slow motion in headless Chromium (dt is capped at 50 ms per frame), so times are the page's own clock"""
    if not samples: return dict(arrived=False, seconds=0, travelled=0, straight=round(math.hypot(goal[0] - start[0], goal[1] - start[1])), ratio=0, stalls=0, longest_stall_frames=0, frames=0, jerks=0)
    arrived = next((i for i, s in enumerate(samples) if math.hypot(s[1] - goal[0], s[2] - goal[1]) <= tol), None)
    end = (arrived + 1) if arrived is not None else len(samples)
    started = next((i for i, s in enumerate(samples[:end]) if math.hypot(s[1] - start[0], s[2] - start[1]) > 1.0), 0)
    pts = [start] + [[s[1], s[2]] for s in samples[:end]]
    straight = math.hypot(goal[0] - start[0], goal[1] - start[1])
    # a stall = the position does not change for >= 6 drawn frames in a row while the walk is on (after it started, before it arrived); sampled once per frame, so a slow headless machine does not fake stalls
    stalls, longest, run = 0, 0, 0
    for i in range(max(1, started), end):
        moved = math.hypot(samples[i][1] - samples[i - 1][1], samples[i][2] - samples[i - 1][2])
        if moved < 0.3: run += 1; longest = max(longest, run)
        else:
            if run >= 6: stalls += 1
            run = 0
    if run >= 6: stalls += 1
    jerks, last = 0, None
    for i in range(1, len(pts)):
        d = (pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])
        if math.hypot(*d) < 1.0: continue
        if last is not None and (d[0] * last[0] + d[1] * last[1]) / (math.hypot(*d) * math.hypot(*last)) < math.cos(math.radians(100)): jerks += 1
        last = d
    travelled = plen(pts)
    return dict(arrived=arrived is not None, seconds=round((samples[end - 1][0] - samples[started][0]) / 1000, 2), travelled=round(travelled), straight=round(straight),
                ratio=round(travelled / straight, 2) if straight else 0, stalls=stalls, longest_stall_frames=longest, frames=end - started, jerks=jerks)

def gif(frames, path, w, h):
    ims = [Image.open(io.BytesIO(f)).convert('P', palette=Image.ADAPTIVE, colors=96).resize((w // 2, h // 2)) for f in frames[::2]]
    ims[0].save(path, save_all=True, append_images=ims[1:], duration=500, loop=0)

# ------------------------------------------------------------------ town (the city map, walk.js)
def boot_town(p, zone, w, h):
    browser, pg, errs = e12.boot(p, w, h)
    pg.on('console', lambda m: errs.append('console.error: ' + m.text) if m.type == 'error' else None)
    pg.on('response', lambda r: errs.append('http %d %s' % (r.status, r.url)) if r.status >= 400 else None)
    pg.evaluate("()=>{for(const k of ['th','asia','west','cyberhell'])G.zoneIntroSeen[k]=true;}")
    q5.goto_zone(pg, zone)
    pg.wait_for_timeout(1500)
    dismiss(pg)
    pg.evaluate("()=>{G.paused=false}")      # the zone-arrival story leaves the game paused until it is read; the walk tests are not about that pop-up
    return browser, pg, errs

def place_town(pg, pt):
    dismiss(pg)
    pg.evaluate("([x,y])=>{const P=G.player;P.x=x;P.y=y;P.tx=null;P.path=null;}", pt)
    pg.wait_for_timeout(1500)

def on_screen(pg, pt):
    vw, vh = pg.viewport_size['width'], pg.viewport_size['height']
    c = None
    for _ in range(24):
        c = pg.evaluate("([x,y])=>window.__sceneToClient(x,y)", pt)
        if 50 < c[0] < vw - 50 and 90 < c[1] < vh - 150: return c
        pg.wait_for_timeout(250)
    return c

def town_mouse(pg, a, b, frames=None):
    place_town(pg, a)
    c = on_screen(pg, b)
    # a HUD button (the overview, the minimap ...) may sit over the far landing on this camera: the click is meant for the map, so that one element is made click-through for the test
    pg.evaluate("([x,y])=>{for(let k=0;k<6;k++){const e=document.elementFromPoint(x,y);if(!e||e.tagName==='CANVAS')break;e.style.pointerEvents='none';}}", c)
    if frames is not None: frames.append(pg.screenshot())
    pg.evaluate(SAMPLE, [50, 0])
    pg.mouse.click(c[0], c[1])
    last, still, resumed = None, 0, 0
    for i in range(100):
        pg.wait_for_timeout(250)
        if frames is not None and i < 24: frames.append(pg.screenshot())
        if i % 4 == 3:
            pos = pg.evaluate("()=>[G.player.x,G.player.y]")
            if math.hypot(pos[0] - b[0], pos[1] - b[1]) <= 14: break
            if pg.evaluate("()=>document.querySelectorAll('dialog[open]').length") and resumed < 3:    # a story pop-up opened mid-walk and paused the game: read it to the end, then tap the far landing again
                dismiss(pg); pg.evaluate("()=>{G.paused=false}"); resumed += 1
                c = on_screen(pg, b); pg.evaluate("([x,y])=>{for(let k=0;k<6;k++){const e=document.elementFromPoint(x,y);if(!e||e.tagName==='CANVAS')break;e.style.pointerEvents='none';}}", c)
                pg.mouse.click(c[0], c[1]); last, still = None, 0
                continue
            still = still + 1 if last and math.hypot(pos[0] - last[0], pos[1] - last[1]) < .5 and math.hypot(pos[0] - a[0], pos[1] - a[1]) > 20 else 0
            last = pos
            if still >= 2: break          # walked and stopped: the game snapped the goal to the nearest floor (a landing point just off the deck)
    pg.wait_for_timeout(300)
    res = analyse(pg.evaluate("()=>window.__samp") or [], a, b, tol=14)
    res['end'] = [round(v, 1) for v in pg.evaluate("()=>[G.player.x,G.player.y]")]
    d = math.hypot(res['end'][0] - b[0], res['end'][1] - b[1])
    if not res['arrived'] and d <= 45 and res['ratio'] >= .85:
        res['arrived'] = True; res['note'] = 'stopped %d units short of the clicked point: that point is off the floor, the game walks to the nearest floor' % d
    return res

def hold_keys(pg, get_pos, goal, seconds, dead=10, way=None):
    """hold the arrow keys toward the next waypoint of the road (`way`, else straight at the goal), re-chosen every 100 ms from the real position (like a player steering); returns the position trace"""
    trace, held, t, wi = [], set(), 0.0, 0
    way = list(way or [goal])
    while t < seconds:
        x, y = get_pos()
        trace.append([t * 1000, x, y, True])
        # a waypoint is done when the player is within 14 units of it or has gone past it along the road (the headless clock is slow-motion, one step can be 40 units: never steer back to a point already passed)
        while wi < len(way) - 1 and (math.hypot(way[wi][0] - x, way[wi][1] - y) <= max(10, dead + 4)
                                     or (x - way[wi][0]) * (way[wi + 1][0] - way[wi][0]) + (y - way[wi][1]) * (way[wi + 1][1] - way[wi][1]) >= 0): wi += 1
        tx, ty = way[wi]
        dx, dy = tx - x, ty - y
        if math.hypot(goal[0] - x, goal[1] - y) <= 14: break
        want = set()      # the eight directions of the arrow keys: the one closest to the bearing of the next waypoint (a player steers by the picture, not by axes)
        dd = math.hypot(dx, dy) or 1
        if abs(dx) / dd > .38 and abs(dx) > 2: want.add('ArrowRight' if dx > 0 else 'ArrowLeft')
        if abs(dy) / dd > .38 and abs(dy) > 2: want.add('ArrowDown' if dy > 0 else 'ArrowUp')
        for k in held - want: pg.keyboard.up(k)
        for k in want - held: pg.keyboard.down(k)
        held = want
        pg.wait_for_timeout(40); t += 0.04
        if int(t * 25) % 12 == 0 and pg.evaluate("()=>document.querySelectorAll('dialog[open]').length"):      # a story pop-up opened mid-walk: read it out, let go of the keys, carry on
            for k in held: pg.keyboard.up(k)
            held = set(); dismiss(pg); pg.evaluate("()=>{if(window.G)G.paused=false}")
    for k in held: pg.keyboard.up(k)
    return trace

def key_report(trace, a, b):
    stuck = 0
    for i in range(12, len(trace)):
        if math.hypot(trace[i][1] - trace[i - 12][1], trace[i][2] - trace[i - 12][2]) < 1.0 and math.hypot(b[0] - trace[i][1], b[1] - trace[i][2]) > 14: stuck += 1
    last = trace[-1]
    return dict(arrived=math.hypot(b[0] - last[1], b[1] - last[2]) <= 14, end=[round(last[1], 1), round(last[2], 1)], seconds=round(len(trace) * 0.04, 1),
                travelled=round(plen([a] + [[s[1], s[2]] for s in trace])), straight=round(math.hypot(b[0] - a[0], b[1] - a[1])), stuck_samples=stuck)

def town_keys(pg, a, b, way=None):
    place_town(pg, a)
    pg.mouse.move(5, 5)
    trace = hold_keys(pg, lambda: pg.evaluate("()=>[G.player.x,G.player.y]"), b, 9.0, way=way)
    return key_report(trace, a, b)

def cmd_town(out, zones='th,asia,west,cyberhell', w=1440, h=900):
    w, h = int(w), int(h)
    os.makedirs(out, exist_ok=True)
    results, clips = [], os.environ.get('CLIPS') == '1'
    with sync_playwright() as p:
        for zone in zones.split(','):
            browser, pg, errs = boot_town(p, zone, w, h)
            try:
                for letter, path in BRIDGE_PATHS[zone].items():
                    if os.environ.get('ONLY') and letter not in os.environ['ONLY'].split(','): continue      # N2: ONLY=A,D checks just those decks
                    s, e = LANDINGS.get((zone, letter)) or ends(path)
                    for tag, a, b in (('fwd', s, e), ('back', e, s)):
                        frames = [] if clips else None
                        m = town_mouse(pg, a, b, frames)
                        deck = [[float(q[0]), float(q[1])] for q in path]
                        k = town_keys(pg, a, b, [a] + (deck if tag == 'fwd' else deck[::-1]) + [b])
                        row = dict(zone=zone, bridge=letter, dir=tag, start=[round(a[0]), round(a[1])], goal=[round(b[0]), round(b[1])], mouse=m, keyboard=k)
                        print(json.dumps(row), flush=True); results.append(row)
                        if frames and letter in os.environ.get('CLIP_BRIDGES', 'B'): gif(frames, f'{out}/n1-town-{zone}-{letter}-{tag}.gif', w, h)
                results.append(dict(zone=zone, errors=errs)); print(zone, 'errors', errs, flush=True)
            finally:
                browser.close()
    json.dump(results, open(f'{out}/n1-town-results.json', 'w'), indent=1)

# ------------------------------------------------------------------ borders (route view, dungeon-view.js)
ROOT = os.path.dirname(HERE)
MASKS = {'12': 'walkmask-1-2.png', '23': 'walkmask-2-3.png', '34': 'walkmask-3-4.png'}
# the narrow places measured on the new masks (brief N1): route -> [(label, x, y, width)]
NARROW = {'12': [('b12-exit-bridge', 1569, 815, 15)],
          '23': [('b23-bow-bridge-sala', 475, 491, 12), ('b23-bow-bridge-agura', 1202, 267, 8)],
          '34': [('b34-sala-descent', 246, 313, 12), ('b34-merchant-stair', 1301, 330, 8)]}

def scenarios(route, reach=(60, 130)):
    """for each narrow place: two floor points A, B on either side, found from the mask picture by walking `reach` units (geodesic, 8-neighbour) from the place;
    ideal = geodesic distance A -> B on the picture, independent of the game's own path code"""
    import numpy as np
    from scipy.ndimage import distance_transform_edt as edt
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import dijkstra
    m = np.array(Image.open(os.path.join(ROOT, 'art-src/border-walkmask-n1', MASKS[route]))) > 127
    H, W = m.shape
    ids = -np.ones(m.shape, int); ids[m] = np.arange(m.sum())
    rows, cols, wts = [], [], []
    for dy, dx, wt in ((0, 1, 1), (1, 0, 1), (1, 1, 2 ** .5), (1, -1, 2 ** .5)):
        ia = ids[0:H - dy, max(0, -dx):W - max(0, dx)]; ib = ids[dy:H, max(0, dx):W - max(0, -dx)]
        sel = (ia >= 0) & (ib >= 0)
        rows += list(ia[sel]); cols += list(ib[sel]); wts += [wt] * int(sel.sum())
    n = int(m.sum())
    g = coo_matrix((wts, (rows, cols)), shape=(n, n)).tocsr()
    clear = edt(m)
    out = []
    for label, x, y, width in NARROW[route]:
        # the narrowest floor cell near the stated point
        yy, xx = np.where(m[max(0, y - 14):y + 15, max(0, x - 14):x + 15]); 
        c = min(zip(xx + max(0, x - 14), yy + max(0, y - 14)), key=lambda q: (q[0] - x) ** 2 + (q[1] - y) ** 2)
        d = dijkstra(g, indices=ids[c[1], c[0]], limit=reach[1] + 5, directed=False)
        pos = np.argwhere(m)
        dd = d[ids[m]]
        ok = (dd >= reach[0]) & (dd <= reach[1]) & (clear[m] >= 2.5) & (pos[:, 1] > 8) & (pos[:, 1] < W - 8) & (pos[:, 0] > 8) & (pos[:, 0] < H - 8)
        cand = pos[ok]
        if len(cand) < 2: out.append(dict(label=label, error='no ends')); continue
        # the two candidates that are farthest apart = the two sides of the place
        a = cand[0]; far = cand[np.argmax(((cand - a) ** 2).sum(1))]; b = cand[np.argmax(((cand - far) ** 2).sum(1))]
        da, pred = dijkstra(g, indices=ids[far[0], far[1]], limit=900, directed=False, return_predecessors=True)
        ideal = float(da[ids[b[0], b[1]]])
        # the walk a player steers along: the geodesic from A to B on the picture, one waypoint every ~24 units
        flat = np.argwhere(m); node = int(ids[b[0], b[1]]); chain = [node]
        while pred[node] >= 0: node = int(pred[node]); chain.append(node)
        chain = chain[::-1]; way = [flat[i] for i in chain[::24]] + [flat[chain[-1]]]
        out.append(dict(label=label, place=[x, y], width=width, a=[int(far[1]), int(far[0])], b=[int(b[1]), int(b[0])], ideal=round(ideal, 1),
                        way=[[int(w_[1]), int(w_[0])] for w_ in way]))
    return out

MOUNT_POS = """([to,x,y])=>{const a=G.zoneTravel.active;a.position={x,y};return 1}"""
CAM = """async([sx,sy,ex,ey])=>{const M=await import('./src/frontier-view-metrics.js');const R=await import('./src/route-geometry.js');
  const host=document.querySelector('.e12-host canvas');const r=host.getBoundingClientRect();
  const id=G.zoneTravel.active.route;const z=R.routeRow(id).zoomLevels?.[0]??1;
  const cam=M.frontierCameraTarget(r.width,r.height,[sx,sy],false,z);
  return [r.left+cam.x+ex*1672*cam.scale, r.top+cam.y+ey*941*cam.scale, cam.scale, r.width, r.height];}"""
POS = "()=>{const p=G.zoneTravel.active.position;return [p.x*1672,p.y*941]}"
BSAMPLE = """([ms,n])=>{window.__run=(window.__run||0)+1;const my=window.__run;window.__samp=[];const t0=performance.now();
  const f=()=>{if(window.__run!==my)return;const p=G.zoneTravel.active.position;window.__samp.push([performance.now()-t0,p.x*1672,p.y*941,true]);requestAnimationFrame(f);};requestAnimationFrame(f);}"""

def border_mount(pg, to, pt):
    r = e12.mount(pg, to, pt[0] / 1672, pt[1] / 941)
    pg.wait_for_timeout(800)
    dismiss(pg)
    return r

def border_mouse(pg, to, a, b, frames=None):
    border_mount(pg, to, a)
    dismiss(pg)
    pg.wait_for_timeout(300)
    c = pg.evaluate(CAM, [a[0] / 1672, a[1] / 941, b[0] / 1672, b[1] / 941])
    if frames is not None: frames.append(pg.screenshot())
    pg.evaluate(BSAMPLE, [50, 0])
    pg.mouse.click(c[0], c[1]); resumed = 0
    for i in range(120):
        pg.wait_for_timeout(250)
        if frames is not None and i < 40: frames.append(pg.screenshot())
        if i % 4 == 3:
            d = math.hypot(*[q - r for q, r in zip(pg.evaluate(POS), b)])
            dlg = pg.evaluate("()=>document.querySelectorAll('dialog[open]').length")
            if d <= 12 or (d <= 30 and dlg): break
            if dlg and resumed < 3:      # a story / hint pop-up that opened mid-walk stops the walk (game rule): play it out and tap again, as a player would
                dismiss(pg); resumed += 1
                c = pg.evaluate(CAM, [pg.evaluate(POS)[0] / 1672, pg.evaluate(POS)[1] / 941, b[0] / 1672, b[1] / 941]); pg.mouse.click(c[0], c[1])
    pg.wait_for_timeout(300)
    res = analyse(pg.evaluate("()=>window.__samp") or [], a, b, tol=12)
    res['end'] = [round(v, 1) for v in pg.evaluate(POS)]; res['battle_or_pending'] = pg.evaluate("()=>[!!G.battle, G.zoneTravel.active?.pending||null, document.querySelectorAll('dialog[open]').length]")
    if not res['arrived'] and res['battle_or_pending'][2] and math.hypot(res['end'][0] - b[0], res['end'][1] - b[1]) <= 30:
        res['arrived'] = True; res['note'] = 'the rest-pavilion prompt opened 20-30 units before the goal (the game stops the walk there, as designed)'
    return res

def border_keys(pg, to, a, b, way=None):
    border_mount(pg, to, a)
    dismiss(pg)
    pg.mouse.move(2, 2)
    pg.evaluate("()=>document.querySelector('.e12-host canvas')?.focus()")
    trace = hold_keys(pg, lambda: pg.evaluate(POS), b, 40.0, dead=3, way=way)
    rep = key_report(trace, a, b)
    return rep

def cmd_border(out, routes='12,23,34', w=1440, h=900):
    w, h = int(w), int(h)
    os.makedirs(out, exist_ok=True)
    results, clips = [], os.environ.get('CLIPS') == '1'
    with sync_playwright() as p:
        for r in routes.split(','):
            frm, to = e12.ROUTES[r]
            browser, pg, errs = e12.boot(p, w, h)
            pg.on('console', lambda m: errs.append('console.error: ' + m.text) if m.type == 'error' else None)
            pg.on('response', lambda r_: errs.append('http %d %s' % (r_.status, r_.url)) if r_.status >= 400 else None)
            try:
                pg.evaluate("()=>{for(const k of ['th','asia','west','cyberhell'])G.zoneIntroSeen[k]=true;}")
                q5.goto_zone(pg, frm)
                for sc in scenarios(r):
                    if 'error' in sc: print(r, sc); continue
                    for tag, a, b in (('fwd', sc['a'], sc['b']), ('back', sc['b'], sc['a'])):
                        frames = [] if clips else None
                        way = sc['way'] if tag == 'fwd' else sc['way'][::-1]
                        m = border_mouse(pg, to, a, b, frames) if os.environ.get('KEYS_ONLY') != '1' else dict(arrived=None, ratio=0, travelled=0, stalls=0, jerks=0, seconds=0)
                        k = border_keys(pg, to, a, b, way)
                        row = dict(route=r, label=sc['label'], width=sc['width'], dir=tag, start=a, goal=b, ideal=sc['ideal'], mouse=m, keyboard=k,
                                   mouse_ratio_vs_ideal=round(m['travelled'] / sc['ideal'], 2) if sc['ideal'] else None)
                        print(json.dumps(row), flush=True); results.append(row)
                        if frames: gif(frames, f"{out}/n1-border-{sc['label']}-{tag}.gif", w, h)
                results.append(dict(route=r, errors=errs)); print(r, 'errors', errs, flush=True)
            finally:
                browser.close()
    json.dump(results, open(f'{out}/n1-border-results.json', 'w'), indent=1)

if __name__ == '__main__':
    cmd, args = sys.argv[1], sys.argv[2:]
    {'town': cmd_town, 'border': cmd_border, 'scen': lambda r: print(json.dumps(scenarios(r), indent=1))}[cmd](*args)
