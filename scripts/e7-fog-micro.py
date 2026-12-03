#!/usr/bin/env python3
"""E7: the cost of the zone 3 floor fog in isolation (Chromium, software rasteriser = the pessimistic case).
Runs the exact canvas work of one fog repaint (room-fx.js paintFog: clear, 3 drawImage of the baked banks, 1 mask drawImage) and the one extra drawImage the compose step adds,
on layers of the size the room really uses (ROOM_FX.maxPixels = 110000 px), 600 times, and divides by the repaint rate (every ROOM_FX.fogFrameMs).
  BASE=http://127.0.0.1:8797/index.html python3 scripts/e7-fog-micro.py"""
import os
from playwright.sync_api import sync_playwright
BASE = os.environ.get('BASE', 'http://127.0.0.1:8797/index.html')
JS = """async()=>{
  const m=await import('./src/room-fx.js'); const tex=m.fogTexture(); if(!tex) return 'no texture';
  const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
  const out={};
  for(const [name,w,h] of [['desktop room 1406x752 -> layer',454,242],['phone room 390x211 -> layer',390,211]]){
    const fog=mk(w,h),mask=mk(w,h),comp=mk(w,h),c=fog.getContext('2d'),mc=mask.getContext('2d'),cc=comp.getContext('2d');
    mc.fillStyle='#fff';mc.fillRect(w*.1,h*.4,w*.8,h*.5);
    const once=(o)=>{c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);c.globalAlpha=.34;const sh=h*.5;
      for(const [yy,k] of [[.56,1],[.8,1.25]]){const W=w*k,x=-o*W;c.drawImage(tex,x,h*yy-sh*k*.5,W,sh*k);c.drawImage(tex,x+W,h*yy-sh*k*.5,W,sh*k);}
      c.globalAlpha=1;c.globalCompositeOperation='destination-in';c.drawImage(mask,0,0);c.globalCompositeOperation='source-over';
      cc.drawImage(fog,0,0);};
    for(let i=0;i<50;i++)once(i/50);
    const N=600,t0=performance.now();for(let i=0;i<N;i++){once(i/N);} cc.getImageData(0,0,1,1);const t1=performance.now();
    out[name]=((t1-t0)/N);
  }
  return out;}"""
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1440, 'height': 900}); pg.goto(BASE); pg.wait_for_timeout(2500)
    r = pg.evaluate(JS); print('ms per fog repaint (incl. the extra compose drawImage):', r)
    rate = 140.0
    for k, v in (r.items() if isinstance(r, dict) else []): print(f'  {k}: {v:.3f} ms per repaint -> {v / rate * 16.7:.4f} ms averaged per 60 Hz frame (repaint every {rate:.0f} ms)')
    b.close()
