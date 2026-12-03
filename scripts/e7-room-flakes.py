#!/usr/bin/env python3
"""E7 evidence: the snow / rain of a room (zone 3 / 4) - DOM order of the layers and the particle map of the room canvas (see e7-flakes.py).
  BASE=http://127.0.0.1:8797/index.html python3 scripts/e7-room-flakes.py <outprefix> <zone> <roomkey> [frames=40]"""
import importlib.util, io, os, sys
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
def load(name, f):
    s = importlib.util.spec_from_file_location(name, os.path.join(HERE, f)); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); return m
r4 = load('e4rooms', 'e4-rooms.py'); fl = load('e7fl', 'e7-flakes.py')
prefix, zone, key = sys.argv[1], sys.argv[2], sys.argv[3]; n = int(sys.argv[4]) if len(sys.argv) > 4 else 40
with sync_playwright() as p:
    browser, pg, errs = r4.setup(p, zone)
    try:
        pg.wait_for_timeout(3000); r4.q5.dismiss(pg); pg.wait_for_timeout(1500); r4.q5.dismiss(pg)   # the zone-arrival comic comes late
        r4.open_room(pg, key, 3000)
        pg.wait_for_timeout(1500)
        print(pg.evaluate("""()=>{const cv=document.querySelector('#st-cv');if(!cv)return 'no canvas';const out=[];for(const n of cv.parentElement.children)out.push(n.tagName+'.z'+(n.style.zIndex||'-')+(n.width?':'+n.width+'x'+n.height:''));return out.join(' | ')}"""))
        c = pg.evaluate("()=>{const r=document.querySelector('#st-cv')?.getBoundingClientRect();return r&&r.width?{x:r.x,y:r.y,width:r.width,height:r.height}:null}")
        frames = []
        for _ in range(n):
            frames.append(np.asarray(Image.open(io.BytesIO(pg.screenshot(clip=c))).convert('RGB'), dtype=np.int16)); pg.wait_for_timeout(60)
        fl.report(np.stack(frames), prefix, 'rain' if zone == 'cyberhell' else 'snow', thresh=60); print('errors', errs)
    finally: browser.close()
