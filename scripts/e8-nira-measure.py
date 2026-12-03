#!/usr/bin/env python3
"""E8 measurement: Nira's standing sprite vs the 8-frame rig walk in every region, drawn by the game's own art.js at the same height on one canvas.
For each region/frame/facing the alpha>=128 bounding box (shadow excluded) is measured: feet line (bottom), top, and the horizontal span relative to the foot x.
  BASE=http://127.0.0.1:8798/index.html python3 scripts/e8-nira-measure.py [outprefix]    -> prints a table, writes <outprefix>-sheet.png (stand + 8 frames, both ways)"""
import importlib.util, json, os, sys
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
BASE = os.environ.get('BASE', 'http://127.0.0.1:8798/index.html'); os.environ.setdefault('BASE', BASE)
spec = importlib.util.spec_from_file_location('e12', os.path.join(HERE, 'e12-fx-evidence.py'))
e12 = importlib.util.module_from_spec(spec); spec.loader.exec_module(e12); e12.BASE = BASE; e12.q5.BASE = BASE
out = sys.argv[1] if len(sys.argv) > 1 else None
JS = """async(region)=>{
 const art=await import('./src/art.js');G.zone=region;
 const H=200,CW=260,CH=260,FX=130,FY=230;
 const c=document.createElement('canvas');c.width=CW;c.height=CH;const ctx=c.getContext('2d',{willReadFrequently:true});
 const bbox=()=>{const d=ctx.getImageData(0,0,CW,CH).data;let x0=1e9,x1=-1,y0=1e9,y1=-1;for(let y=0;y<CH;y++)for(let x=0;x<CW;x++)if(d[(y*CW+x)*4+3]>=128){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
   return x1<0?null:{top:FY-y0,bottom:FY-y1,left:x0-FX,right:x1-FX};};
 const sheet=document.createElement('canvas');sheet.width=CW*9;sheet.height=CH*2;const sx=sheet.getContext('2d');
 const rows={};
 for(let tries=0;tries<80;tries++){ctx.clearRect(0,0,CW,CH);art.drawStandee(ctx,'crew-nira',FX,FY,H,0,'',1,false,region,false);const b=bbox();if(b)break;await new Promise(r=>setTimeout(r,100));}
 for(const [fi,face] of [[0,1],[1,-1]]){
  ctx.clearRect(0,0,CW,CH);art.drawStandee(ctx,'crew-nira',FX,FY,H,0,'',face,false,region,false);rows['stand'+(face>0?'R':'L')]=bbox();sx.drawImage(c,0,fi*CH);
  const frames=[];
  for(let f=0;f<8;f++){let ok=false;for(let tries=0;tries<80&&!ok;tries++){ctx.clearRect(0,0,CW,CH);ok=art.drawCrewWalk(ctx,'crew-nira',FX,FY,H,f*7+1,face);if(!ok)await new Promise(r=>setTimeout(r,100));}
   frames.push(bbox());sx.drawImage(c,(f+1)*CW,fi*CH);}
  rows['walk'+(face>0?'R':'L')]=frames;}
 return {rows,png:sheet.toDataURL('image/png')};}"""
with sync_playwright() as p:
    browser, pg, errs = e12.boot(p, 800, 600)
    pg.on('console', lambda m: errs.append('console.error ' + m.text) if m.type == 'error' else None)
    pg.on('response', lambda r: errs.append(f'{r.status} {r.url}') if r.status >= 400 else None)
    try:
        for region in ('th', 'asia', 'west', 'cyberhell'):
            r = pg.evaluate(JS, region)
            print('==', region)
            for k in ('standR', 'standL'): print(' ', k, r['rows'][k])
            for k in ('walkR', 'walkL'):
                fr = r['rows'][k]; print(' ', k, 'bottom', [f and f['bottom'] for f in fr], 'top', [f and f['top'] for f in fr])
                print('     left/right of foot', [f and (f['left'], f['right']) for f in fr])
            if out:
                import base64
                open(f'{out}-{region}-sheet.png', 'wb').write(base64.b64decode(r['png'].split(',')[1]))
        print('errors', errs)
    finally:
        browser.close()
