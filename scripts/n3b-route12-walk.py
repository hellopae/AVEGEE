#!/usr/bin/env python3
"""N3b evidence (border 1-2, the long wall north of the garden plot, owner mask.png): Yama walks south with the arrow key from the north plaza onto the wall's base.
  BASE=http://127.0.0.1:8811/index.html python3 scripts/n3b-route12-walk.py <out-dir> <tag> [cols=560,620,700,780]
  for each x: mount at (x, 395), hold ArrowDown, report where he stops (world units) + a still of the end + a GIF of the walk (2x zoom) -> <out-dir>/<tag>-wall-x<x>.png / .gif / <tag>-wall.json"""
import importlib.util, json, os, sys
os.environ.setdefault('BASE', 'http://127.0.0.1:8811/index.html')
HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('n1', os.path.join(HERE, 'n1-walk-check.py'))
n1 = importlib.util.module_from_spec(spec); spec.loader.exec_module(n1)
e12, q5 = n1.e12, n1.q5
from playwright.sync_api import sync_playwright
def main(out, tag, cols='560,620,700,780', w=1440, h=900):
    os.makedirs(out, exist_ok=True); res = []
    with sync_playwright() as p:
        browser, pg, errs = e12.boot(p, int(w), int(h))
        try:
            pg.evaluate("()=>{for(const k of ['th','asia','west','cyberhell'])G.zoneIntroSeen[k]=true;}")
            q5.goto_zone(pg, 'th')
            for x in [int(c) for c in cols.split(',')]:
                a = [x, 392]
                n1.border_mount(pg, 'asia', a); n1.dismiss(pg)
                e12.zoom_to(pg, 1)
                pg.mouse.move(2, 2); pg.evaluate("()=>document.querySelector('.e12-host canvas')?.focus()")
                frames = [pg.screenshot()]
                pg.keyboard.down('ArrowDown')
                last = None; still = 0
                for i in range(60):
                    pg.wait_for_timeout(200)
                    pos = pg.evaluate(n1.POS)
                    if i % 2 == 0: frames.append(pg.screenshot())
                    if last and abs(pos[0] - last[0]) < .05 and abs(pos[1] - last[1]) < .05: still += 1
                    else: still = 0
                    last = pos
                    if still >= 5: break
                pg.keyboard.up('ArrowDown'); pg.wait_for_timeout(500)
                end = pg.evaluate(n1.POS); pg.screenshot(path=f'{out}/{tag}-wall-x{x}.png')
                n1.gif(frames, f'{out}/{tag}-wall-x{x}.gif', int(w), int(h))
                res.append(dict(x=x, start=a, end=[round(v, 1) for v in end])); print(res[-1], flush=True)
            json.dump(dict(results=res, errors=errs), open(f'{out}/{tag}-wall.json', 'w')); print('errors', errs)
        finally:
            browser.close()
if __name__ == '__main__': main(*sys.argv[1:])
