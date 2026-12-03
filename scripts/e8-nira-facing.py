#!/usr/bin/env python3
"""E8 facing check: for every region and for the rig walk AND the v2 sheet walk (rig atlas blocked), draw Nira with the game's own art.js at face=+1 and face=-1 as
stand / work-stand / idle (the town idle atlas) / walk frames, and decide which way each picture looks (head-silhouette overlap with the rig walk at face +1, which is known to look right).
Expected: every picture looks RIGHT at face +1 and LEFT at face -1, so stand -> walk -> stand never turns.
  BASE=http://127.0.0.1:8798/index.html python3 scripts/e8-nira-facing.py [outprefix]"""
import base64, importlib.util, io, os, sys
from PIL import Image, ImageOps
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
BASE = os.environ.get('BASE', 'http://127.0.0.1:8798/index.html'); os.environ.setdefault('BASE', BASE)
spec = importlib.util.spec_from_file_location('e12', os.path.join(HERE, 'e12-fx-evidence.py'))
e12 = importlib.util.module_from_spec(spec); spec.loader.exec_module(e12); e12.BASE = BASE; e12.q5.BASE = BASE
out = sys.argv[1] if len(sys.argv) > 1 else None
JS = """async(region)=>{
 const art=await import('./src/art.js');const cs=await import('./src/combat-sprites.js');G.zone=region;
 const H=200,CW=260,CH=260,FX=130,FY=230;
 const c=document.createElement('canvas');c.width=CW;c.height=CH;const ctx=c.getContext('2d',{willReadFrequently:true});
 const cells={};
 const grab=async(name,fn)=>{let ok=false;for(let i=0;i<60&&!ok;i++){ctx.clearRect(0,0,CW,CH);ok=fn()!==false;if(ok){const d=ctx.getImageData(0,0,CW,CH).data;let n=0;for(let k=3;k<d.length;k+=4)if(d[k]>=128)n++;ok=n>200;}
   if(!ok)await new Promise(r=>setTimeout(r,100));}cells[name]=ok?c.toDataURL('image/png'):null;};
 for(const face of [1,-1]){const f=face>0?'R':'L';
  await grab('stand'+f,()=>art.drawStandee(ctx,'crew-nira',FX,FY,H,0,'',face,false,region,false));
  await grab('work'+f,()=>art.drawStandee(ctx,'crew-nira-work',FX,FY,H,0,'',face,false,region,false));
  await grab('standwalking'+f,()=>art.drawStandee(ctx,'crew-nira',FX,FY,H,0,'',face,true,region,false));
  await grab('idle'+f,()=>cs.drawAnimatedSprite(ctx,'nira:'+region,'idle',FX,FY,H,0,-face));
  for(const fr of [0,2,4,6])await grab('walk'+fr+f,()=>art.drawCrewWalk(ctx,'crew-nira',FX,FY,H,fr*7+1,face));}
 return cells;}"""
def load(u): return Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGBA')
def head(im):
    a = im.split()[3].point(lambda v: 255 if v >= 128 else 0); bb = a.getbbox()
    top = bb[1]; h = 60; cx = (bb[0] + bb[2]) // 2
    m = Image.new('L', (160, h), 0); m.paste(a.crop((cx - 80, top, cx + 80, top + h)), (0, 0)); return m
def iou(a, b):
    pa, pb = a.load(), b.load(); i = u = 0
    for y in range(a.size[1]):
        for x in range(a.size[0]):
            x1, x2 = pa[x, y] > 0, pb[x, y] > 0; i += x1 and x2; u += x1 or x2
    return i / max(u, 1)
def facing(im, ref):
    h = head(im); return 'right' if iou(h, ref) >= iou(ImageOps.mirror(h), ref) else 'left'
def run(mode):
    res = {}
    with sync_playwright() as p:
        browser, pg, errs = e12.boot(p, 800, 600)
        if mode == 'v2': pg.route('**/nira-rig-v1/**', lambda r: r.abort())
        pg.on('pageerror', lambda e: errs.append(str(e)))
        try:
            if mode == 'v2': pg.reload(); pg.wait_for_timeout(2500)
            for region in ('th', 'asia', 'west', 'cyberhell'):
                cells = pg.evaluate(JS, region); res[region] = cells
        finally:
            browser.close()
    return res
bad = 0
for mode in ('rig', 'v2'):
    res = run(mode)
    for region, cells in res.items():
        REF = globals().setdefault('REF', {})
        if mode == 'rig': REF[region] = head(load(cells['walk0R']))
        ref = REF[region]
        line = []
        for name, u in cells.items():
            if u is None: line.append(f'{name}:missing'); continue
            want = 'right' if name.endswith('R') else 'left'; got = facing(load(u), ref)
            ok = got == want; bad += not ok; line.append(f'{name}:{got}{"" if ok else " <-- WRONG"}')
            if out and name in ('standR', 'standL', 'walk0R', 'walk0L', 'idleR', 'idleL'):
                pass
        print(f'[{mode}] {region}:', ' '.join(line))
        if out:   # stand -> walk (3 frames) -> stand strip, face +1 on the top row and face -1 below, the rig (or v2) walk of this mode
            order = ['standR', 'walk0R', 'walk2R', 'walk4R', 'walk6R', 'standR']; orderL = [n[:-1] + 'L' for n in order]
            strip = Image.new('RGBA', (260 * 6, 260 * 2), (70, 50, 90, 255))
            for r, names in enumerate((order, orderL)):
                for i, n in enumerate(names):
                    if cells[n]: strip.alpha_composite(load(cells[n]), (i * 260, r * 260))
            strip.convert('RGB').resize((780, 260)).save(f'{out}-{mode}-{region}-strip.png')
print('WRONG:', bad)
