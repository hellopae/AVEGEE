#!/usr/bin/env python3
"""E7: reduced motion - the zone 3 floor fog stands still (the weather canvas of the room is identical 2.5 s apart) and carries fog; normal motion = it changes.
  BASE=http://127.0.0.1:8797/index.html python3 scripts/e7-fog-reduced.py"""
import importlib.util, os
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
s = importlib.util.spec_from_file_location('e4rooms', os.path.join(HERE, 'e4-rooms.py')); r4 = importlib.util.module_from_spec(s); s.loader.exec_module(r4)
r4.BASE = os.environ.get('BASE', 'http://127.0.0.1:8797/index.html'); r4.q5.BASE = r4.BASE
SNAP = """()=>{const cv=document.querySelector('#st-cv');if(!cv)return null;const cs=[...cv.parentElement.querySelectorAll('canvas')].filter(c=>c!==cv&&c.style.zIndex==='0');
 return cs.map(c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let h=0,a=0;for(let i=3;i<d.length;i+=4){h=(h*31+d[i]+(d[i-3]<<2))>>>0;a+=d[i];}return [c.width,c.height,h,a]});}"""
for reduced in (True, False):
    with sync_playwright() as p:
        browser = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
        ctx = browser.new_context(viewport={'width': 1440, 'height': 900}, reduced_motion='reduce' if reduced else 'no-preference'); pg = ctx.new_page()
        pg.route('**/src/ui.js*', r4.hook); pg.goto(r4.BASE); pg.wait_for_timeout(2500); pg.click('text=START'); pg.wait_for_timeout(2000); pg.click('text=New Game >> nth=0'); pg.wait_for_timeout(2500); pg.click('#intro-skip'); pg.wait_for_timeout(1500)
        pg.evaluate("()=>{for(const k of ['th','asia','west','cyberhell'])G.zoneIntroSeen[k]=true;}"); r4.q5.goto_zone(pg, 'west')
        for _ in range(6): pg.wait_for_timeout(1500); r4.q5.dismiss(pg)
        r4.open_room(pg, 'krata', 2500); a = pg.evaluate(SNAP); pg.wait_for_timeout(2500); b = pg.evaluate(SNAP); c = pg.evaluate(SNAP)
        print('reduced' if reduced else 'normal ', 'weather canvases [w,h,hash,alpha-sum]: t0', a, ' t+2.5s', b, ' same:', a == b)
        browser.close()
