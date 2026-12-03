#!/usr/bin/env python3
"""E5 evidence: the swaying trees of border 3-4, in the real route view (src/dungeon-view.js mounted by scripts/e12-fx-evidence.py), Chromium + Playwright.

  python3 scripts/serve-nocache.py 8795 &                          # new build (this worktree)   ·  a second server on the base build for before / after: BASE0=http://127.0.0.1:8796/index.html
  BASE=http://127.0.0.1:8795/index.html python3 scripts/e5-evidence.py still <out.png> <x> <y> [zoom=2] [w=900] [h=640]       # one still at a route spot (normalised x, y)
  BASE=... python3 scripts/e5-evidence.py trees <outdir> <phase> [w=520] [h=420]        # every tree of the table: a 2x close-up (phase = before | after, give the build in BASE)
  BASE=... python3 scripts/e5-evidence.py video <out.mp4> <seconds> <x> <y> [zoom=2] [w=900] [h=640]     # real-time recording (FORCE=1.2 forces every gust to that strength)
  BASE=... python3 scripts/e5-evidence.py net <seconds>                      # 404 / console errors while the route runs at several spots (+ the reduced-motion check with REDUCED=1)
  BASE=... python3 scripts/e5-evidence.py fps <secs> <build>                 # rAF rate at three border 3-4 spots (interleave two builds, see e4-fps.py)
Everything is an in-memory fixture (the save file is never written)."""
import importlib.util, io, json, os, shutil, subprocess, sys
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
BASE = os.environ.get('BASE', 'http://127.0.0.1:8795/index.html')
os.environ.setdefault('BASE', BASE)
spec = importlib.util.spec_from_file_location('e12', os.path.join(HERE, 'e12-fx-evidence.py'))
e12 = importlib.util.module_from_spec(spec); spec.loader.exec_module(e12); e12.BASE = BASE
q5 = e12.q5
MAPW, MAPH = 5016, 2823
# foot of each tree (map px) from docs/art-reviews/2026-12-03-border-trees/README.md
FOOT = {3:(2479,1259), 6:(1764,1335), 8:(970,577), 11:(2817,892), 12:(2697,1170), 13:(1783,1047), 14:(2665,891), 15:(1179,698), 19:(1601,957), 25:(866,858), 27:(1146,1014), 28:(1270,1026)}
nx = lambda x: x / MAPW
ny = lambda y: y / MAPH

def open_route(p, w, h, reduced=False, errs_on=True):
    browser = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    ctx = browser.new_context(viewport={'width': w, 'height': h}, device_scale_factor=float(os.environ.get('DPR', 1)), reduced_motion='reduce' if reduced else 'no-preference')
    pg = ctx.new_page(); log = {'err': [], 'bad': []}
    pg.on('pageerror', lambda e: log['err'].append('pageerror ' + str(e)))
    pg.on('console', lambda m: log['err'].append('console.' + m.type + ' ' + m.text) if (m.type == 'error' or 'tree-sway' in m.text) else None)
    pg.on('response', lambda r: log['bad'].append(f'{r.status} {r.url}') if r.status >= 400 else None)
    pg.goto(BASE); pg.wait_for_timeout(2500)
    pg.click('text=START'); pg.wait_for_timeout(2000)
    pg.click('text=New Game >> nth=0'); pg.wait_for_timeout(2500)
    pg.click('#intro-skip'); pg.wait_for_timeout(1500)
    pg.add_style_tag(content='dialog{display:none!important}')
    pg.evaluate("()=>{for(const k of ['th','asia','west','cyberhell'])G.zoneIntroSeen[k]=true;}")
    q5.goto_zone(pg, 'west')
    return browser, pg, log

def force(pg):
    if os.environ.get('FORCE'):
        pg.evaluate("async f=>{const W=await import('./src/tree-wind.js');W.windDebug.force=Number(f);}", os.environ['FORCE'])

def at(pg, x, y, zoom=2, wait=1500):
    e12.mount(pg, 'cyberhell', x, y); e12.zoom_to(pg, zoom - 1); pg.wait_for_timeout(wait)

def cmd_still(out, x, y, zoom=2, w=900, h=640):
    with sync_playwright() as p:
        browser, pg, log = open_route(p, int(w), int(h), os.environ.get('REDUCED') == '1')
        try:
            force(pg); at(pg, float(x), float(y), int(zoom)); pg.screenshot(path=out); print('wrote', out, log)
        finally: browser.close()

def cmd_trees(out, phase, w=520, h=420):
    os.makedirs(out, exist_ok=True)
    with sync_playwright() as p:
        browser, pg, log = open_route(p, int(w), int(h))
        try:
            force(pg)
            for n, (fx, fy) in FOOT.items():
                at(pg, nx(fx), ny(fy - 70), 2, 1800)
                pg.screenshot(path=f'{out}/{phase}-tree-{n}.png'); print('tree', n, flush=True)
            print(log)
        finally: browser.close()

def cmd_video(out, seconds, x, y, zoom=2, w=900, h=640):
    vd = out + '.video'; shutil.rmtree(vd, ignore_errors=True)
    with sync_playwright() as p:
        browser = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
        ctx = browser.new_context(viewport={'width': int(w), 'height': int(h)}, device_scale_factor=1, record_video_dir=vd, record_video_size={'width': int(w), 'height': int(h)})
        pg = ctx.new_page(); log = []
        pg.on('pageerror', lambda e: log.append(str(e)))
        pg.goto(BASE); pg.wait_for_timeout(2500); pg.click('text=START'); pg.wait_for_timeout(2000)
        pg.click('text=New Game >> nth=0'); pg.wait_for_timeout(2500); pg.click('#intro-skip'); pg.wait_for_timeout(1500)
        pg.add_style_tag(content='dialog{display:none!important}')
        pg.evaluate("()=>{for(const k of ['th','asia','west','cyberhell'])G.zoneIntroSeen[k]=true;}")
        q5.goto_zone(pg, 'west'); force(pg)
        at(pg, float(x), float(y), int(zoom), 3000)
        seen = []
        for _ in range(int(float(seconds) * 2)):
            pg.wait_for_timeout(500); seen.append(pg.evaluate("async()=>{const S=await import('./src/tree-sway.js');return [S.swayStats.pieces,S.swayStats.moving]}"))
        print('trees on screen / moving, sampled every 0.5 s: on screen max', max(a for a, _ in seen), '| samples with at least one tree moving', sum(1 for _, m in seen if m), 'of', len(seen))
        ctx.close(); browser.close()
    webm = [os.path.join(vd, f) for f in os.listdir(vd) if f.endswith('.webm')][0]
    # the recording starts at page creation: cut from the moment the route view was up (about the last `seconds` + 0.5)
    dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', webm], capture_output=True, text=True).stdout)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', f'{max(0, dur - float(seconds) - .3):.1f}', '-i', webm, '-vf', f'scale={w}:{h}', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '26', '-movflags', '+faststart', out], check=True)
    shutil.rmtree(vd, ignore_errors=True); print('wrote', out, os.path.getsize(out) // 1024, 'KB', log)

SPOTS = [('start', .1, .5), ('trees-mid', .35, .35), ('trees-east', .53, .35), ('colosseum', .5, .6)]
def cmd_net(seconds=4):
    with sync_playwright() as p:
        browser, pg, log = open_route(p, 900, 640, os.environ.get('REDUCED') == '1')
        try:
            for label, x, y in SPOTS:
                at(pg, x, y, 2, 1200); pg.wait_for_timeout(int(float(seconds) * 1000))
            print(json.dumps(log, indent=1))
        finally: browser.close()

def cmd_layers(out, phase, trees='3,25,8,12,6,14'):
    """the walker behind (feet 18 map px above the root) and in front of (28 px below) each tree, 2x close-ups - the draw order of tree, rail / torch pieces and walker"""
    os.makedirs(out, exist_ok=True)
    with sync_playwright() as p:
        browser, pg, log = open_route(p, 520, 420)
        try:
            for n in [int(v) for v in trees.split(',')]:
                fx, fy = FOOT[n]
                for tag, dy in (('behind', -18), ('front', 28)):
                    at(pg, nx(fx), ny(fy + dy), 2, 1500); pg.screenshot(path=f'{out}/{phase}-layers-{n}-{tag}.png')
                print('tree', n, flush=True)
            print(log)
        finally: browser.close()

def cmd_towns(seconds=6):
    """every request that answers >= 400 (and every console error) while the town of each of the four zones is on screen and then each border route is mounted"""
    out = {}
    with sync_playwright() as p:
        browser, pg, log = open_route(p, 900, 640)
        try:
            for zone in ('th', 'asia', 'west', 'cyberhell'):
                n0 = len(log['bad']); q5.goto_zone(pg, zone); pg.wait_for_timeout(int(float(seconds) * 1000))
                out[zone] = log['bad'][n0:]
            for to in ('asia', 'west', 'cyberhell'):
                n0 = len(log['bad']); e12.mount(pg, to, .3, .4); pg.wait_for_timeout(2500); out['route->' + to] = log['bad'][n0:]
            out['all responses >= 400 in the whole session'] = log['bad']; out['console errors'] = log['err']
        finally: browser.close()
    print(json.dumps(out, indent=1))

def cmd_reduced(out):
    """reduced motion: two screenshots 2.5 s apart on a tree-rich spot; count the pixels that changed (FORCE = the strongest gust on every tree, so any sway would show)"""
    import numpy as np
    from PIL import Image
    res = {}
    with sync_playwright() as p:
        for reduced in (False, True):
            browser, pg, log = open_route(p, 900, 560, reduced)
            try:
                force(pg); at(pg, 2650 / MAPW, 1000 / MAPH, 2, 3000)
                a = np.asarray(Image.open(io.BytesIO(pg.screenshot())).convert('RGB')).astype(int); pg.wait_for_timeout(2500)
                shot = pg.screenshot(path=f'{out}-{"reduced" if reduced else "normal"}-b.png'); b = np.asarray(Image.open(io.BytesIO(shot)).convert('RGB')).astype(int)
                Image.fromarray(a.astype('uint8')).save(f'{out}-{"reduced" if reduced else "normal"}-a.png')
                res['reduced' if reduced else 'normal'] = {'pixels changed in 2.5 s': int((np.abs(a - b).max(-1) > 6).sum()), 'errors': log['err'], 'bad': log['bad']}
            finally: browser.close()
    print(json.dumps(res, indent=1))

FPS = "(sec)=>new Promise(r=>{let n=0;const t0=performance.now();function f(){n++;if(performance.now()-t0<sec*1000)requestAnimationFrame(f);else r(n/((performance.now()-t0)/1000));}requestAnimationFrame(f);})"
FPSPOTS = [('trees-west', nx(1100), ny(780)), ('trees-east', nx(2650), ny(1000)), ('walk-start', .1, .5)]
def cmd_fps(secs, build):
    out = {}
    with sync_playwright() as p:
        browser, pg, log = open_route(p, 1440, 900)
        try:
            for label, x, y in FPSPOTS:
                for zoom in (1, 2):
                    at(pg, x, y, zoom, 2500); out[f'{label}-{zoom}x'] = pg.evaluate(FPS, float(secs))
            print(json.dumps({'build': build, 'fps': out}), flush=True)
        finally: browser.close()

if __name__ == '__main__':
    {'still': cmd_still, 'trees': cmd_trees, 'video': cmd_video, 'net': cmd_net, 'fps': cmd_fps, 'reduced': cmd_reduced, 'layers': cmd_layers, 'towns': cmd_towns}[sys.argv[1]](*sys.argv[2:])
