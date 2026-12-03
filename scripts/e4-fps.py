#!/usr/bin/env python3
"""E4 fps A/B: requestAnimationFrame rate while a room / border pavilion is open, on two builds (interleaved, each session in its own process).
  for i in 1 2 3; do for b in "base http://127.0.0.1:8795/index.html" "new http://127.0.0.1:8794/index.html"; do set -- $b; python3 scripts/e4-fps.py one $2 $1 6 >> fps.jsonl; done; done
  python3 scripts/e4-fps.py table fps.jsonl
Headless Chromium on a software renderer: absolute numbers are low, only the ratio of the two builds means anything."""
import importlib.util, json, os, statistics, sys
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('e4', os.path.join(HERE, 'e4-rooms.py')); e4 = importlib.util.module_from_spec(spec)
FPS = "(sec)=>new Promise(r=>{let n=0;const t0=performance.now();function f(){n++;if(performance.now()-t0<sec*1000)requestAnimationFrame(f);else r(n/((performance.now()-t0)/1000));}requestAnimationFrame(f);})"
ROOMS = [('th', 'krata'), ('th', 'tea'), ('asia', 'sawan'), ('west', 'krata'), ('west', 'tea'), ('cyberhell', 'krata'), ('cyberhell', 'tea')]
BORDERS = [('th', 'asia', 'pavilion-12'), ('west', 'cyberhell', 'pavilion-34'), ('th', None, 'cave-th')]

def one(url, secs):
    os.environ['BASE'] = url; spec.loader.exec_module(e4)
    out = {}
    with sync_playwright() as p:
        for zone in sorted({z for z, _ in ROOMS}):
            browser, pg, errs = e4.setup(p, zone)
            try:
                for z, k in ROOMS:
                    if z != zone: continue
                    e4.open_room(pg, k, 2500); out[f'{z}-{k}'] = pg.evaluate(FPS, secs); print('  ', z, k, round(out[f'{z}-{k}'], 1), flush=True)
            finally: browser.close()
        for frm, to, name in BORDERS:
            browser, pg, errs = e4.setup(p, frm)
            try:
                e4.open_border(pg, frm, to, name); out[name] = pg.evaluate(FPS, secs); print('  ', name, round(out[name], 1), flush=True)
            finally: browser.close()
    return out

def table(lines):
    res = {'base': [], 'new': []}
    for ln in lines:
        if ln.startswith('{'): d = json.loads(ln); res[d['build']].append(d['fps'])
    print('scene            base fps   new fps   new/base   (median of %d rounds)' % len(res['base']))
    for k in res['base'][0]:
        b = statistics.median(r[k] for r in res['base']); n = statistics.median(r[k] for r in res['new'])
        print(f'{k:16s} {b:8.1f} {n:9.1f} {n / b:9.3f}')

if __name__ == '__main__':
    if sys.argv[1] == 'one': print(json.dumps({'build': sys.argv[3], 'fps': one(sys.argv[2], float(sys.argv[4]))}), flush=True)
    else: table(open(sys.argv[2]).read().splitlines())
