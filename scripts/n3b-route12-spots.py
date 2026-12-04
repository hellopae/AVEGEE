#!/usr/bin/env python3
"""N3b evidence: the border 1-2 view at 2x zoom with Yama standing at given world points.
  BASE=http://127.0.0.1:8811/index.html python3 scripts/n3b-route12-spots.py <out-dir> <tag> label:x:y [label:x:y ...]   -> <out-dir>/<tag>-<label>.png"""
import importlib.util, os, sys
os.environ.setdefault('BASE', 'http://127.0.0.1:8811/index.html')
HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('n1', os.path.join(HERE, 'n1-walk-check.py'))
n1 = importlib.util.module_from_spec(spec); spec.loader.exec_module(n1)
e12, q5 = n1.e12, n1.q5
from playwright.sync_api import sync_playwright
def main(out, tag, *spots):
    os.makedirs(out, exist_ok=True)
    with sync_playwright() as p:
        browser, pg, errs = e12.boot(p, 1440, 900)
        try:
            pg.evaluate("()=>{for(const k of ['th','asia','west','cyberhell'])G.zoneIntroSeen[k]=true;}")
            q5.goto_zone(pg, 'th')
            for sp in spots:
                label, x, y = sp.split(':')
                n1.border_mount(pg, 'asia', [float(x), float(y)]); n1.dismiss(pg); e12.zoom_to(pg, 1)
                pg.screenshot(path=f'{out}/{tag}-{label}.png'); print('wrote', label, flush=True)
            print('errors', errs)
        finally:
            browser.close()
if __name__ == '__main__': main(*sys.argv[1:])
