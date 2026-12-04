#!/usr/bin/env python3
"""N3b evidence: the real game of one zone at the medium zoom centred on several map points (every building built, in-memory fixture).
  BASE=http://127.0.0.1:8811/index.html python3 scripts/n3b-points.py <out-dir> <tag> <zone> label:x:y [label:x:y ...]   ->  <out-dir>/<tag>-<label>.png"""
import importlib.util, os, sys
os.environ.setdefault('BASE', 'http://127.0.0.1:8811/index.html')
HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('s', os.path.join(HERE, 'n3-z2-shots.py'))
s = importlib.util.module_from_spec(spec); spec.loader.exec_module(s)
import cv2
from playwright.sync_api import sync_playwright
def main(out, tag, zone, *pts):
    os.makedirs(out, exist_ok=True)
    with sync_playwright() as p:
        browser, pg, errs = s.boot_built(p, zone)
        try:
            for sp in pts:
                label, x, y = sp.split(':')
                img = s.shot(pg, [float(x), float(y)], wait=3000)
                cv2.imwrite(f'{out}/{tag}-{label}.png', img); print('wrote', label, flush=True)
            print('errors:', errs)
        finally:
            browser.close()
if __name__ == '__main__': main(*sys.argv[1:])
