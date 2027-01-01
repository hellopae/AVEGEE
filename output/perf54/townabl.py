"""FPS54: which part of the town renderer costs the frame. Calls inside src/scene.js render() are switched off one at a time (served copy only, nothing on disk changes).
  python3 townabl.py <port> <out.json> <scene> [name ...]     scene = town-walk:th etc. Names = functions called by render(); 'ALL' = the whole render call."""
import json,os,re,subprocess,sys,tempfile,time
from playwright.sync_api import sync_playwright
here=os.path.dirname(os.path.abspath(__file__)); port,out,scene=sys.argv[1:4]
NAMES=['drawTownTerrain','drawTownFluidFx','drawTownFlow','drawCodexPuffs','drawCodexClouds','drawZoneClouds','drawTownShadows','drawTownSceneryShadows','drawTownDistantScenery','drawTownClouds','drawMapAmbientSky','drawTownGround','updateTownShade']
names=sys.argv[4:] or NAMES
src=open(os.path.join(here,'bench.py')).read().split('def scene_list(pg):')[0]
exec(src.replace("port,outdir,label,mode=sys.argv[1:5]; wanted=sys.argv[5:]\nos.makedirs(os.path.join(outdir,label),exist_ok=True)","mode=os.environ.get('MODE','high')"))
def scene_js(route):
    body=route.fetch().text()
    head,sep,tail=body.partition('export function render(ctx, g, t, hover, sel, cameraView = null) {')
    assert sep
    for n in NAMES: tail,k=re.subn(r'(?<![\w.])%s\('%n, "((window.__skip&&window.__skip['%s'])?(()=>{}):%s)("%(n,n), tail)
    route.fulfill(body=head+sep+"if(window.__skip&&window.__skip.ALL)return;"+tail,content_type='text/javascript; charset=utf-8')
res={}
with sync_playwright() as pw, tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as prof:
    c=pw.chromium.launch_persistent_context(prof,executable_path=BRAVE,headless=False,no_viewport=True,args=['--mute-audio','--start-maximized','--no-first-run','--window-position=0,0','--window-size=1792,1095'],ignore_default_args=['--enable-automation'])
    pg=c.pages[0]; pg.route(re.compile(r'/src/ui\.js'),ui); pg.route(re.compile(r'/src/scene\.js'),scene_js); pg.add_init_script(INIT%mode); pg.add_init_script(FREEZE)
    pg.goto(f'http://127.0.0.1:{port}/?blockout=1',wait_until='domcontentloaded'); pg.bring_to_front()
    pg.wait_for_function("window.G&&document.documentElement.dataset.bootReady==='true'&&(!document.querySelector('#enter-gate').hidden||document.querySelector('#splash').hidden)",timeout=240000)
    if pg.locator('#enter-button').is_visible(): pg.locator('#enter-button').click()
    pg.locator('#t-start').wait_for(timeout=120000); pg.evaluate(SETUP); pg.wait_for_timeout(2000)
    kind,*args=scene.split(':'); opened=pg.evaluate(OPEN[kind],args)
    def run(name):
        w=time.time()
        while therm()<100 and time.time()-w<180: pg.evaluate('__freeze(true)'); time.sleep(5)
        pg.evaluate('__freeze(false)'); pg.wait_for_timeout(700)
        pg.evaluate("n=>{window.__skip=n?{[n]:1}:{}}",name); pg.wait_for_timeout(700)
        t0=therm(); m=pg.evaluate(MEASURE,[opened[0],4]); row=[m['fps'],m['p95'],t0,therm()]
        res.setdefault(name or 'as-is',[]).append(row); json.dump(res,open(out,'w')); print(scene,name or 'as-is',row,flush=True)
    for round_ in range(int(os.environ.get('ROUNDS','1'))):
        run('')
        for n in names: run(n)
    run('')
    c.close()
