"""FPS56: the whole game screen, one held frame, drawn with and without the cell cutting. Saves side-by-side pictures and counts differing pixels.
  python3 pairs56.py <port> <outdir> <zone ...>"""
import io,json,os,re,subprocess,sys,tempfile,time
from playwright.sync_api import sync_playwright
from PIL import Image,ImageChops,ImageDraw
here=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,here); import guard
port,out=sys.argv[1:3]; zones=sys.argv[3:]
src=open(os.path.join(here,'bench.py')).read().split('def scene_list(pg):')[0]
exec(src.replace("port,outdir,label,mode=sys.argv[1:5]; wanted=sys.argv[5:]\nos.makedirs(os.path.join(outdir,label),exist_ok=True)","mode='high'"))
def ink(route):
    body=route.fetch().text(); old="export function worthCutting(runs, w, h, limit = .85) {"
    assert old in body
    route.fulfill(body=body.replace(old,old+" if (window.__nocut) return [[0, 0, w, h]];"),content_type='text/javascript; charset=utf-8')
HOLD="""async([level,px,py])=>{__freeze(false);u.setMapZoom(level);Object.assign(G.player,{x:px,y:py,path:null});await wait(3500);__freeze(true,false);await wait(300)
  window.__sc=await import('./src/scene.js?v=mapfx-m1-l1');window.__T=performance.now()+5000;return 1}"""
DRAW="""nocut=>{window.__nocut=nocut;const cv=document.querySelector('#cv'),g=cv.getContext('2d');window.__T-=1;window.__sc.render(g,G,window.__T,null,null);window.__nocut=false;return 1}"""
VIEWS=[('far-start',0,700,520),('near-start',2,700,520),('far-walked',0,1500,1100),('near-walked',2,1500,1100)]
res={}
with sync_playwright() as pw, tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as prof:
    guard.start(prof)
    c=pw.chromium.launch_persistent_context(prof,executable_path=BRAVE,headless=False,no_viewport=True,args=['--mute-audio','--start-maximized','--no-first-run','--window-position=0,0','--window-size=1792,1095'],ignore_default_args=['--enable-automation'])
    pg=c.pages[0]; errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:200])); pg.route(re.compile(r'/src/ui\.js'),ui); pg.route(re.compile(r'/src/fluid-ink\.js'),ink)
    pg.add_init_script(INIT%mode); pg.add_init_script(FREEZE)
    pg.goto(f'http://127.0.0.1:{port}/?blockout=1',wait_until='domcontentloaded'); pg.bring_to_front()
    pg.wait_for_function("window.G&&document.documentElement.dataset.bootReady==='true'&&(!document.querySelector('#enter-gate').hidden||document.querySelector('#splash').hidden)",timeout=240000)
    if pg.locator('#enter-button').is_visible(): pg.locator('#enter-button').click()
    pg.locator('#t-start').wait_for(timeout=120000); pg.evaluate(SETUP); pg.wait_for_timeout(2000)
    shot=lambda: Image.open(io.BytesIO(pg.screenshot(type='png',scale='css'))).convert('RGB')
    for z in zones:
        pg.evaluate("async z=>{__freeze(false);await zone(z);u.setFullMap(false)}",z)
        for name,level,px,py in VIEWS:
            pg.evaluate(HOLD,[level,px,py])
            for i in range(4): pg.evaluate(DRAW,True); pg.wait_for_timeout(120)
            pg.evaluate(DRAW,True); pg.wait_for_timeout(250); a=shot()
            pg.evaluate(DRAW,bool(os.environ.get('CONTROL'))); pg.wait_for_timeout(250); b=shot()
            d=ImageChops.difference(a,b).convert('L'); h=d.histogram()
            row={'pixels':a.width*a.height,'differ':sum(h[1:]),'over8':sum(h[9:]),'box':d.point(lambda v:255 if v>8 else 0).getbbox()}
            res[f'{z}-{name}']=row; print(z,name,row,flush=True); json.dump(res,open(os.path.join(out,'pairs.json'),'w'))
            W,H=a.size; p=Image.new('RGB',(W*2+12,H+34),'black'); p.paste(a,(0,34)); p.paste(b,(W+12,34))
            t=ImageDraw.Draw(p); t.text((8,10),f'{z} {name} : BEFORE (whole rectangles)',fill='white'); t.text((W+20,10),'AFTER (only the cells that show)',fill='white')
            p.resize((1800,round((H+34)*1800/(W*2+12))),Image.LANCZOS).save(os.path.join(out,f'{z}-{name}-pair.jpg'),quality=88)
    if errs: print('page errors',errs[:5])
    c.close()
