#!/usr/bin/env python3
"""N1 evidence: click-to-walk and keyboard walking across the narrow places of the real game (Chromium via Playwright).

  python3 scripts/serve-nocache.py 8795 &                              # from the repo root; BASE overrides the URL
  python3 scripts/n1-walk-check.py town   <out-dir> [zones=th,asia,west,cyberhell] [w=1440] [h=900]
        every bridge deck of the city: put Yama on one landing, MOUSE-click the far landing (a real pointer click on the canvas), sample her position every
        50 ms; report path length / straight line, stalls and sharp turns; then the same walk with the arrow keys held toward the far landing
  python3 scripts/n1-walk-check.py border <out-dir> [routes=12,23,34] [w=1440] [h=900]
        the narrow places of the borders (route view, src/dungeon-view.js): mouse and keyboard, same report
  env: CLIPS=1 also writes a GIF per walk (every 2nd frame of a screenshot every 250 ms)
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
D_ASIA = [[2396, 987], [2400, 986], [2446, 983], [2497, 984], [2548, 990], [2556, 992]]
E_ASIA = [[3136, 1586], [3143, 1584], [3176, 1576], [3240, 1565], [3304, 1560], [3326, 1558], [3340, 1556]]
BRIDGE_PATHS = {
    'th': {'A': A_TH, 'B': B_ASIA, 'C': C_ASIA, 'D': D_ASIA, 'E': E_ASIA},
    'asia': {'A': [[2846, 438], [2860, 432], [2880, 420], [2900, 416], [2920, 409], [2940, 408], [2960, 405], [2980, 404], [3000, 408], [3020, 408], [3040, 408], [3060, 415], [3080, 423], [3100, 430]],
             'B': B_ASIA, 'C': C_ASIA, 'D': D_ASIA, 'E': E_ASIA},
    'west': {'A': [[2866, 432], [2870, 431], [2895, 421], [2916, 413], [2950, 407], [3000, 404], [3050, 408], [3070, 413], [3085, 420], [3096, 425]],
             'B': [[845, 614], [860, 614], [890, 615], [950, 625], [990, 634], [1020, 642], [1028, 644]]},
    'cyberhell': {'A': [[2900, 428], [2908, 427], [2930, 418], [2965, 413], [3000, 412], [3040, 414], [3070, 418], [3083, 424], [3092, 428]],
                  'B': [[845, 610], [850, 611], [910, 622], [970, 633], [1020, 645], [1028, 647]],
                  'C': [[822, 948], [850, 952], [900, 960], [950, 966], [985, 972], [1000, 975]],
                  'D': [[2408, 997], [2420, 996], [2463, 998], [2514, 1001], [2548, 1005], [2556, 1006]],
                  'E': [[3130, 1586], [3165, 1580], [3218, 1573], [3283, 1567], [3315, 1566], [3332, 1565]]},
}

def unit(a, b):
    d = math.hypot(b[0] - a[0], b[1] - a[1]) or 1
    return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]

def plen(pts):
    return sum(math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]) for i in range(1, len(pts)))

def ends(path, out=60):
    d0, d1 = unit(path[1], path[0]), unit(path[-2], path[-1])
    return [path[0][0] + d0[0] * out, path[0][1] + d0[1] * out], [path[-1][0] + d1[0] * out, path[-1][1] + d1[1] * out]

SAMPLE = """([ms,n])=>{window.__samp=null;const out=[];let k=0;const t0=performance.now();
  const id=setInterval(()=>{out.push([performance.now()-t0,G.player.x,G.player.y,!!(G.player.path&&G.player.path.length)]);if(++k>=n){clearInterval(id);window.__samp=out;}},ms);}"""

def analyse(samples, start, goal, tol=14):
    arrived = next((i for i, s in enumerate(samples) if math.hypot(s[1] - goal[0], s[2] - goal[1]) <= tol), None)
    end = (arrived + 1) if arrived is not None else len(samples)
    pts = [start] + [[s[1], s[2]] for s in samples[:end]]
    straight = math.hypot(goal[0] - start[0], goal[1] - start[1])
    longest = run = stalls = 0
    for i in range(1, end):
        moved = math.hypot(samples[i][1] - samples[i - 1][1], samples[i][2] - samples[i - 1][2])
        if moved < 0.5 and samples[i][3]:
            run += 1; longest = max(longest, run)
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
    return dict(arrived=arrived is not None, seconds=round(end * 0.05, 2), travelled=round(travelled), straight=round(straight),
                ratio=round(travelled / straight, 2) if straight else 0, stalls=stalls, longest_stall_ms=longest * 50, jerks=jerks)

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
    return browser, pg, errs

def place_town(pg, pt):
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
    if frames is not None: frames.append(pg.screenshot())
    pg.evaluate(SAMPLE, [50, 240])
    pg.mouse.click(c[0], c[1])
    for i in range(48):
        pg.wait_for_timeout(250)
        if frames is not None and i < 24: frames.append(pg.screenshot())
    return analyse(pg.evaluate("()=>window.__samp") or [], a, b)

def hold_keys(pg, get_pos, goal, seconds, dead=10):
    """hold the arrow keys toward the goal, re-chosen every 100 ms from the real position (like a player steering); returns the position trace"""
    trace, held, t = [], set(), 0.0
    while t < seconds:
        x, y = get_pos()
        trace.append([t * 1000, x, y, True])
        dx, dy = goal[0] - x, goal[1] - y
        if math.hypot(dx, dy) <= 14: break
        want = set()
        if abs(dx) > dead: want.add('ArrowRight' if dx > 0 else 'ArrowLeft')
        if abs(dy) > dead: want.add('ArrowDown' if dy > 0 else 'ArrowUp')
        for k in held - want: pg.keyboard.up(k)
        for k in want - held: pg.keyboard.down(k)
        held = want
        pg.wait_for_timeout(100); t += 0.1
    for k in held: pg.keyboard.up(k)
    return trace

def key_report(trace, a, b):
    stuck = 0
    for i in range(5, len(trace)):
        if math.hypot(trace[i][1] - trace[i - 5][1], trace[i][2] - trace[i - 5][2]) < 1.0 and math.hypot(b[0] - trace[i][1], b[1] - trace[i][2]) > 14: stuck += 1
    last = trace[-1]
    return dict(arrived=math.hypot(b[0] - last[1], b[1] - last[2]) <= 14, seconds=round(len(trace) * 0.1, 1),
                travelled=round(plen([a] + [[s[1], s[2]] for s in trace])), straight=round(math.hypot(b[0] - a[0], b[1] - a[1])), stuck_samples=stuck)

def town_keys(pg, a, b):
    place_town(pg, a)
    pg.mouse.move(5, 5)
    trace = hold_keys(pg, lambda: pg.evaluate("()=>[G.player.x,G.player.y]"), b, 9.0)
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
                    s, e = ends(path)
                    for tag, a, b in (('fwd', s, e), ('back', e, s)):
                        frames = [] if clips else None
                        m = town_mouse(pg, a, b, frames)
                        k = town_keys(pg, a, b)
                        row = dict(zone=zone, bridge=letter, dir=tag, start=[round(a[0]), round(a[1])], goal=[round(b[0]), round(b[1])], mouse=m, keyboard=k)
                        print(json.dumps(row), flush=True); results.append(row)
                        if frames and letter in os.environ.get('CLIP_BRIDGES', 'B'): gif(frames, f'{out}/n1-town-{zone}-{letter}-{tag}.gif', w, h)
                results.append(dict(zone=zone, errors=errs)); print(zone, 'errors', errs, flush=True)
            finally:
                browser.close()
    json.dump(results, open(f'{out}/n1-town-results.json', 'w'), indent=1)

if __name__ == '__main__':
    cmd, args = sys.argv[1], sys.argv[2:]
    {'town': cmd_town}[cmd](*args)
