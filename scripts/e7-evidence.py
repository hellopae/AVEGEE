#!/usr/bin/env python3
"""E7 evidence (snow / rain over buildings, trees and people): stills of the real game in Chromium (Playwright). BASE = the server of the build to look at.

  python3 scripts/serve-nocache.py 8797 &      # this worktree   ·   a second server on the base build for before
  BASE=http://127.0.0.1:8797/index.html python3 scripts/e7-evidence.py town  <out.png> <zone> [w] [h]     # the town of a zone (west = snow, cyberhell = rain)
  BASE=... python3 scripts/e7-evidence.py route <out.png> <23|34> <x> <y> [zoom] [w] [h]                    # the border route view at a spot
  BASE=... python3 scripts/e7-evidence.py post  <out.png> <zone> [w] [h]                                    # the frontier post (courtyard) of a zone
Everything is an in-memory fixture (the save file is never written)."""
import importlib.util, os, sys
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
BASE = os.environ.get('BASE', 'http://127.0.0.1:8797/index.html')
os.environ.setdefault('BASE', BASE)
spec = importlib.util.spec_from_file_location('e12', os.path.join(HERE, 'e12-fx-evidence.py'))
e12 = importlib.util.module_from_spec(spec); spec.loader.exec_module(e12); e12.BASE = BASE
q5 = e12.q5; q5.BASE = BASE

def boot(p, w, h, reduced=False):
    browser, pg, errs = e12.boot(p, w, h, reduced)
    pg.on('console', lambda m: errs.append('console.error ' + m.text) if m.type == 'error' else None)
    pg.on('response', lambda r: errs.append(f'{r.status} {r.url}') if r.status >= 400 else None)
    pg.evaluate("()=>{for(const k of ['th','asia','west','cyberhell'])G.zoneIntroSeen[k]=true;}")
    return browser, pg, errs

def run_free(pg):
    """closing the story pop-ups by hand leaves the game paused (no weather): let it run"""
    pg.evaluate("()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());G.paused=false;}"); pg.wait_for_timeout(500)

def cmd_town(out, zone, w=1440, h=900):
    with sync_playwright() as p:
        browser, pg, errs = boot(p, int(w), int(h), os.environ.get('REDUCED') == '1')
        try:
            q5.goto_zone(pg, zone); run_free(pg); pg.wait_for_timeout(4000); pg.screenshot(path=out); print('wrote', out, errs)
        finally: browser.close()

def cmd_route(out, route, x, y, zoom=2, w=900, h=640):
    os.environ['ROUTE'] = route
    with sync_playwright() as p:
        browser, pg, errs = boot(p, int(w), int(h), os.environ.get('REDUCED') == '1')
        try:
            fr, to = e12.ROUTES[route]; q5.goto_zone(pg, fr)
            e12.mount(pg, to, float(x), float(y)); run_free(pg); e12.zoom_to(pg, int(zoom) - 1); pg.wait_for_timeout(2500); pg.screenshot(path=out); print('wrote', out, errs)
        finally: browser.close()

def cmd_post(out, zone, w=1440, h=900):
    with sync_playwright() as p:
        browser, pg, errs = boot(p, int(w), int(h), os.environ.get('REDUCED') == '1')
        try:
            q5.goto_zone(pg, zone); q5.open_frontier(pg); run_free(pg); pg.wait_for_timeout(2500); pg.screenshot(path=out); print('wrote', out, errs)
        finally: browser.close()

if __name__ == '__main__':
    globals()['cmd_' + sys.argv[1]](*sys.argv[2:])
