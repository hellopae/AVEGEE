#!/usr/bin/env python3
"""E7: what does the zone 3 floor fog cost? Opens the same zone 3 room on the base build and on this build (interleaved, 3 rounds) and measures
the JS time of every animation frame (requestAnimationFrame callbacks, i.e. the room's whole draw) and the frames per second over 6 s.
  BASE_A=http://127.0.0.1:8798/index.html BASE_B=http://127.0.0.1:8797/index.html python3 scripts/e7-fog-cost.py [room=krata] [rounds=3]"""
import importlib.util, os, sys, statistics as st
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('e4rooms', os.path.join(HERE, 'e4-rooms.py')); r4 = importlib.util.module_from_spec(spec); spec.loader.exec_module(r4)
A = os.environ.get('BASE_A', 'http://127.0.0.1:8798/index.html'); B = os.environ.get('BASE_B', 'http://127.0.0.1:8797/index.html')
room = sys.argv[1] if len(sys.argv) > 1 else 'krata'; rounds = int(sys.argv[2]) if len(sys.argv) > 2 else 3
PATCH = """()=>{window.__ft=[];window.__fn=0;const o=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=cb=>o(t=>{const s=performance.now();cb(t);window.__ft.push(performance.now()-s);window.__fn++;});}"""
def run(base):
    r4.BASE = base; r4.q5.BASE = base
    with sync_playwright() as p:
        browser, pg, errs = r4.setup(p, 'west')
        try:
            pg.wait_for_timeout(3000); r4.q5.dismiss(pg); pg.wait_for_timeout(1500); r4.q5.dismiss(pg)
            r4.open_room(pg, room, 3000); pg.evaluate(PATCH); pg.wait_for_timeout(500); pg.evaluate("()=>{window.__ft.length=0;window.__fn=0}")
            pg.wait_for_timeout(6000)
            ft = pg.evaluate("()=>window.__ft"); n = len(ft)
            ft.sort(); return n / 6.0, st.mean(ft), ft[int(.95 * len(ft))] if ft else 0, errs
        finally: browser.close()
res = {'A': [], 'B': []}
for i in range(rounds):
    for k, base in (('A', A), ('B', B)):
        fps, mean, p95, errs = run(base); res[k].append((fps, mean, p95)); print(i, k, 'fps %.1f  mean JS ms/frame %.3f  p95 %.3f' % (fps, mean, p95), errs, flush=True)
for k in 'AB':
    print(k, 'median fps %.1f  median mean-ms %.3f  median p95-ms %.3f' % tuple(st.median(x[j] for x in res[k]) for j in range(3)))
