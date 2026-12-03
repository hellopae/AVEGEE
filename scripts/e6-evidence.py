#!/usr/bin/env python3
"""E6 evidence: the swaying trees of border 1-2 and 2-3, in the real route view (src/dungeon-view.js mounted by scripts/e12-fx-evidence.py), Chromium + Playwright.
Generalised from scripts/e5-evidence.py (border 3-4).  ROUTE = 12 | 23 (env, default 12).

  python3 scripts/serve-nocache.py 8795 &      # this worktree   ·   a second server on the base build (main) for before / after
  ROUTE=12 BASE=http://127.0.0.1:8795/index.html python3 scripts/e6-evidence.py still <out.png> <x> <y> [zoom=2] [w=900] [h=640]     # a still at a route spot (normalised x, y)
  ROUTE=12 BASE=... python3 scripts/e6-evidence.py tree <out.png> <id> [zoom=2] [w=520] [h=420]                                          # one tree id of the README table, framed by its own box
  ROUTE=12 BASE=... python3 scripts/e6-evidence.py trees <outdir> <phase>                                                                 # every tree of the route (phase = before | after)
  ROUTE=12 BASE=... python3 scripts/e6-evidence.py video <out.mp4> <seconds> <x> <y> [zoom=2] [w=900] [h=640]                            # real-time recording (FORCE=1.2 forces every gust)
  ROUTE=12 BASE=... python3 scripts/e6-evidence.py videotree <out.mp4> <seconds> <id> [zoom] [w] [h]                                      # real-time recording framed on one tree
  ROUTE=12 BASE=... python3 scripts/e6-evidence.py layers <outdir> <phase> <ids>                                                          # the walker behind / in front of the roots of the given trees
  ROUTE=12 BASE=... python3 scripts/e6-evidence.py net <seconds>                                                                           # 404 / console errors at several spots (REDUCED=1 = reduced motion)
  ROUTE=12 BASE=... python3 scripts/e6-evidence.py reduced <outprefix> <id>                                                               # pixels changed in 2.5 s with and without reduced motion
Everything is an in-memory fixture (the save file is never written)."""
import importlib.util, io, json, os, shutil, subprocess, sys
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
BASE = os.environ.get('BASE', 'http://127.0.0.1:8795/index.html')
ROUTE = os.environ.get('ROUTE', '12')
os.environ.setdefault('BASE', BASE)
spec = importlib.util.spec_from_file_location('e12', os.path.join(HERE, 'e12-fx-evidence.py'))
e12 = importlib.util.module_from_spec(spec); spec.loader.exec_module(e12); e12.BASE = BASE
q5 = e12.q5
MAPW, MAPH = 5016, 2823
FROM, TO = e12.ROUTES[ROUTE]
# foot of each tree (map px), from the C8b / C8c READMEs (same table as scripts/art/e6-border-trees.py)
spec2 = importlib.util.spec_from_file_location('e6art', os.path.join(HERE, 'art', 'e6-border-trees.py'))
e6art = importlib.util.module_from_spec(spec2); spec2.loader.exec_module(e6art)
SPR = e6art.ROUTES[ROUTE]['sprites']
FOOT = {k: (v[4], v[5]) for k, v in SPR.items()}
nx = lambda x: x / MAPW
ny = lambda y: y / MAPH

def open_route(p, w, h, reduced=False):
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
    q5.goto_zone(pg, FROM)
    return browser, pg, log

def force(pg):
    if os.environ.get('FORCE'):
        pg.evaluate("async f=>{const W=await import('./src/tree-wind.js');W.windDebug.force=Number(f);}", os.environ['FORCE'])

def at(pg, x, y, zoom=2, wait=1500):
    e12.mount(pg, TO, x, y); e12.zoom_to(pg, zoom - 1); pg.wait_for_timeout(wait)

def tree_pos(tid, dy=-70):
    fx, fy = FOOT[tid]; return nx(fx), ny(fy + dy)

def cmd_still(out, x, y, zoom=2, w=900, h=640):
    with sync_playwright() as p:
        browser, pg, log = open_route(p, int(w), int(h), os.environ.get('REDUCED') == '1')
        try:
            force(pg); at(pg, float(x), float(y), int(zoom)); pg.screenshot(path=out); print('wrote', out, log)
        finally: browser.close()

def cmd_tree(out, tid, zoom=2, w=520, h=420):
    with sync_playwright() as p:
        browser, pg, log = open_route(p, int(w), int(h))
        try:
            force(pg); x, y = tree_pos(tid); at(pg, x, y, int(zoom), 1800); pg.screenshot(path=out); print('wrote', out, log)
        finally: browser.close()

def cmd_trees(out, phase, w=520, h=420):
    os.makedirs(out, exist_ok=True)
    with sync_playwright() as p:
        browser, pg, log = open_route(p, int(w), int(h))
        try:
            force(pg)
            for tid in FOOT:
                x, y = tree_pos(tid, -50); at(pg, x, y, 2, 1800)
                pg.screenshot(path=f'{out}/{phase}-tree-{tid}.png'); print('tree', tid, flush=True)
            print(log)
        finally: browser.close()

def record(out, seconds, x, y, zoom=2, w=900, h=640):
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
        q5.goto_zone(pg, FROM); force(pg)
        at(pg, float(x), float(y), int(zoom), 3000)
        seen = []
        for _ in range(int(float(seconds) * 2)):
            pg.wait_for_timeout(500); seen.append(pg.evaluate("async()=>{const S=await import('./src/tree-sway.js');return [S.swayStats.pieces,S.swayStats.moving]}"))
        print('trees on screen / moving, sampled every 0.5 s: on screen max', max(a for a, _ in seen), '| samples with at least one tree moving', sum(1 for _, m in seen if m), 'of', len(seen), '| max moving at once', max(m for _, m in seen))
        ctx.close(); browser.close()
    webm = [os.path.join(vd, f) for f in os.listdir(vd) if f.endswith('.webm')][0]
    dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', webm], capture_output=True, text=True).stdout)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', f'{max(0, dur - float(seconds) - .3):.1f}', '-i', webm, '-vf', f'scale={w}:{h}', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '26', '-movflags', '+faststart', out], check=True)
    shutil.rmtree(vd, ignore_errors=True); print('wrote', out, os.path.getsize(out) // 1024, 'KB', log)

def cmd_video(out, seconds, x, y, zoom=2, w=900, h=640): record(out, seconds, x, y, zoom, w, h)
def cmd_videotree(out, seconds, tid, zoom=2, w=900, h=640):
    x, y = tree_pos(tid, float(os.environ.get('DY', -90))); record(out, seconds, x, y, zoom, w, h)

SPOTS = {'12': [('start', .12, .22), ('pool', .42, .22), ('stairs', .2, .45), ('bridge', .6, .6), ('bamboo', .78, .8), ('end', .9, .85)],
         '23': [('start', .1, .5), ('gate', .2, .1), ('bridge', .5, .3), ('cave', .55, .62), ('road', .75, .75), ('end', .9, .9)]}
def cmd_net(seconds=4):
    with sync_playwright() as p:
        browser, pg, log = open_route(p, 900, 640, os.environ.get('REDUCED') == '1')
        try:
            for label, x, y in SPOTS[ROUTE]:
                at(pg, x, y, 2, 1200); pg.wait_for_timeout(int(float(seconds) * 1000))
            print(json.dumps(log, indent=1))
        finally: browser.close()

def cmd_layers(out, phase, ids):
    """the walker behind (feet 18 map px above the root) and in front of (28 px below) each tree, 2x close-ups - the draw order of tree, rail / torch pieces and walker"""
    os.makedirs(out, exist_ok=True)
    with sync_playwright() as p:
        browser, pg, log = open_route(p, 520, 420)
        try:
            for tid in ids.split(','):
                fx, fy = FOOT[tid]
                for tag, dy in (('behind', -18), ('front', 28)):
                    at(pg, nx(fx), ny(fy + dy), 2, 1500); pg.screenshot(path=f'{out}/{phase}-layers-{tid}-{tag}.png')
                print('tree', tid, flush=True)
            print(log)
        finally: browser.close()

def cmd_reduced(out, tid):
    """reduced motion: two screenshots 2.5 s apart on a tree; count the pixels that changed (FORCE = the strongest gust on every tree, so any sway would show)"""
    import numpy as np
    from PIL import Image
    res = {}
    with sync_playwright() as p:
        for reduced in (False, True):
            browser, pg, log = open_route(p, 900, 560, reduced)
            try:
                force(pg); x, y = tree_pos(tid, -60); at(pg, x, y, 2, 3000)
                a = np.asarray(Image.open(io.BytesIO(pg.screenshot())).convert('RGB')).astype(int); pg.wait_for_timeout(2500)
                shot = pg.screenshot(path=f'{out}-{"reduced" if reduced else "normal"}-b.png'); b = np.asarray(Image.open(io.BytesIO(shot)).convert('RGB')).astype(int)
                Image.fromarray(a.astype('uint8')).save(f'{out}-{"reduced" if reduced else "normal"}-a.png')
                st = pg.evaluate("async()=>{const S=await import('./src/tree-sway.js');return S.swayStats}")
                res['reduced' if reduced else 'normal'] = {'pixels changed in 2.5 s': int((np.abs(a - b).max(-1) > 6).sum()), 'swayStats': st, 'errors': log['err'], 'bad': log['bad']}
            finally: browser.close()
    print(json.dumps(res, indent=1))

if __name__ == '__main__':
    {'still': cmd_still, 'tree': cmd_tree, 'trees': cmd_trees, 'video': cmd_video, 'videotree': cmd_videotree, 'net': cmd_net, 'reduced': cmd_reduced, 'layers': cmd_layers}[sys.argv[1]](*sys.argv[2:])
