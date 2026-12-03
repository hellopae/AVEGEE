#!/usr/bin/env python3
"""E3 fps A/B: requestAnimationFrame rate of the town map around trees (zone 1, 2, 3) on two builds, interleaved so machine drift hits both alike (same method as e12-fps.py).

  for i in 1 2 3; do for b in 'base <baseURL> 0' 'new <newURL> 0' 'new-forced <newURL> 1'; do set -- $b; python3 scripts/e3-fps.py one $2 $1 $3 6 >> fps.jsonl; done; done
  python3 scripts/e3-fps.py table fps.jsonl
Scenes: town 1 (tree-rich spot), town 2 (cliff stairs), town 3 (snow banyans).  The new build is measured twice: with the real wind and with a forced strong gust over EVERY tree
(tree-wind.js windDebug.force = 1.2: the worst case, all trees moving all the time; the base build has no such switch, its sway is always on).
Headless Chromium on a software renderer: absolute numbers are low, only the ratio between the builds means anything."""
import importlib.util, os, statistics, sys
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('e12', os.path.join(HERE, 'e12-fx-evidence.py'))
e12 = importlib.util.module_from_spec(spec); spec.loader.exec_module(e12); q5 = e12.q5
FPS = "(sec)=>new Promise(r=>{let n=0;const t0=performance.now();function f(){n++;if(performance.now()-t0<sec*1000)requestAnimationFrame(f);else r(n/((performance.now()-t0)/1000));}requestAnimationFrame(f);})"
SCENES = [('town1', 'th', 1500, 1100), ('town2', 'asia', 1720, 700), ('town3', 'west', 1700, 900)]

def session(p, url, seconds, forced):
    e12.BASE = url
    browser, pg, errs = e12.boot(p, 1100, 800)
    out = {}
    try:
        pg.set_default_timeout(90000); pg.add_style_tag(content='dialog{display:none!important}')
        pg.evaluate("()=>{for(const k of ['th','asia','west','cyberhell'])G.zoneIntroSeen[k]=true;}")
        for name, zone, x, y in SCENES:
            q5.goto_zone(pg, zone)
            pg.evaluate("([x,y])=>{G.player.x=x;G.player.y=y;G.player.tx=x;G.player.ty=y;}", [x, y]); pg.wait_for_timeout(3500)
            if forced:
                pg.evaluate("async()=>{const W=await import('./src/tree-wind.js');W.windDebug.force=1.2;}"); pg.wait_for_timeout(1500)
            out[name] = pg.evaluate(FPS, seconds); print('   ', name, 'forced' if forced else 'real', round(out[name], 1), flush=True)
            if forced: pg.evaluate("async()=>{const W=await import('./src/tree-wind.js');W.windDebug.force=null;}")
    finally:
        browser.close()
    return out

BORDER_SPOTS = [('b34-colosseum', .5, .62), ('b34-pavilion', .16, .36), ('b34-merchant', .76, .4)]

def session_border(p, url, seconds):
    """border 3-4 (the real route view, 1x zoom) at three spots: the colosseum, the pavilion and the merchant house, torches + lit windows in view"""
    e12.BASE = url
    browser, pg, errs = e12.boot(p, 1440, 900)
    out = {}
    try:
        pg.set_default_timeout(90000); pg.evaluate("()=>{for(const k of ['th','asia','west','cyberhell'])G.zoneIntroSeen[k]=true;}")
        q5.goto_zone(pg, 'west')
        for name, x, y in BORDER_SPOTS:
            e12.mount(pg, 'cyberhell', x, y); pg.evaluate("document.querySelectorAll('dialog[open]').forEach(d=>d.close())"); pg.wait_for_timeout(2000)
            out[name] = pg.evaluate(FPS, seconds); print('   ', name, round(out[name], 1), flush=True)
    finally:
        browser.close()
    return out

def one(url, forced, secs):
    with sync_playwright() as p:
        return session(p, url, secs, forced)

def table(lines):
    import json
    res = {'base': [], 'new': [], 'new-forced': []}
    for ln in lines:
        if ln.startswith('{'):
            d = json.loads(ln); res[d['build']].append(d['fps'])
    print('\nscene     base fps   new fps   new/base   forced fps   forced/base   (median of %d rounds)' % len(res['base']))
    for k in res['base'][0]:
        b = statistics.median(r[k] for r in res['base']); n = statistics.median(r[k] for r in res['new'])
        f = statistics.median(r[k] for r in res['new-forced']) if res['new-forced'] else None
        print(f'{k:13s} {b:8.1f} {n:9.1f} {n / b:9.3f}' + (f'{f:12.1f} {f / b:12.3f}' if f is not None else '          -            -'))

def main():
    """one <url> <build-name> <forced 0|1> [seconds]  -> one JSON line;   table <file>  -> the table.  (each session in its own process: a long run of sessions in one Playwright process hung once)"""
    import json
    cmd = sys.argv[1]
    if cmd == 'one':
        url, name, forced = sys.argv[2], sys.argv[3], sys.argv[4] == '1'
        secs = float(sys.argv[5]) if len(sys.argv) > 5 else 6
        print(json.dumps({'build': name, 'fps': one(url, forced, secs)}), flush=True)
    elif cmd == 'oneb':     # oneb <url> <build-name> [seconds]
        url, name = sys.argv[2], sys.argv[3]
        secs = float(sys.argv[4]) if len(sys.argv) > 4 else 6
        with sync_playwright() as p:
            print(json.dumps({'build': name, 'fps': session_border(p, url, secs)}), flush=True)
    else:
        table(open(sys.argv[2]).read().splitlines())

if __name__ == '__main__':
    main()
