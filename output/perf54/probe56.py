"""FPS55: switch things on and off inside one held scene, in turn, and time each state.
  python3 probe.py <port> <out.json> <scene> <cases.py> [rounds]      (scene ids of bench.py)
cases.py defines CASES=[(name, js_on, js_off), ...] ('as-is' is measured before every case), optional AFTER_OPEN (js run once on the scene).
Env: SECONDS=4 per state · SHOT=<dir> also screenshots every state · MODE=performance|high"""
import json,os,re,subprocess,sys,tempfile,time
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); import guard
from playwright.sync_api import sync_playwright
here=os.path.dirname(os.path.abspath(__file__)); port,out,scene,casefile=sys.argv[1:5]; rounds=int(sys.argv[5]) if len(sys.argv)>5 else 2
src=open(os.path.join(here,'bench.py')).read().split('def scene_list(pg):')[0]
exec(src.replace("port,outdir,label,mode=sys.argv[1:5]; wanted=sys.argv[5:]\nos.makedirs(os.path.join(outdir,label),exist_ok=True)","mode=os.environ.get('MODE','high')"))
spec={}; exec(open(casefile).read(),spec)
def gpu():
    r={}
    for k,cls in (('intel','IntelAccelerator'),('amd','AMDRadeonX6000_AMDNavi14GraphicsAccelerator')):
        s=subprocess.run(['ioreg','-l','-w0','-r','-c',cls],capture_output=True,text=True).stdout
        m=re.search(r'"Device Utilization %"=(\d+)',s); r[k]=int(m.group(1)) if m else None
    return r
def idle():
    s=subprocess.run(['ioreg','-c','IOHIDSystem'],capture_output=True,text=True).stdout
    m=re.search(r'"HIDIdleTime"\s*=\s*(\d+)',s); return round(int(m.group(1))/1e9) if m else None
res=[]
def rewrite(pairs):
    def handle(route):
        body=route.fetch().text()
        for old,new in pairs:
            assert old in body,old
            body=body.replace(old,new,1)
        route.fulfill(body=body,content_type='text/javascript; charset=utf-8')
    return handle
with sync_playwright() as pw, tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as prof:
    guard.start(prof)
    c=pw.chromium.launch_persistent_context(prof,executable_path=BRAVE,headless=False,no_viewport=True,args=['--mute-audio','--start-maximized','--no-first-run','--window-position=0,0','--window-size=1792,1095']+os.environ.get('BRAVE_ARGS','').split(),ignore_default_args=['--enable-automation'])
    pg=c.pages[0]; errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:200])); pg.route(re.compile(r'/src/ui\.js'),ui); pg.add_init_script(INIT%mode); pg.add_init_script(FREEZE)
    for pattern,pairs in spec.get('REWRITES',{}).items(): pg.route(re.compile(pattern),rewrite(pairs))
    pg.goto(f'http://127.0.0.1:{port}/?blockout=1',wait_until='domcontentloaded'); pg.bring_to_front()
    pg.wait_for_function("window.G&&document.documentElement.dataset.bootReady==='true'&&(!document.querySelector('#enter-gate').hidden||document.querySelector('#splash').hidden)",timeout=240000)
    if pg.locator('#enter-button').is_visible(): pg.locator('#enter-button').click()
    pg.locator('#t-start').wait_for(timeout=120000); print(pg.evaluate(SETUP),flush=True); pg.wait_for_timeout(2000)
    kind,*args=scene.split(':'); opened=pg.evaluate(OPEN[kind],args)
    if isinstance(opened,str): raise SystemExit(opened)
    if spec.get('AFTER_OPEN'): print('after-open',pg.evaluate(spec['AFTER_OPEN']),flush=True)
    seconds=float(os.environ.get('SECONDS','4'))
    cdp=c.new_cdp_session(pg); win=cdp.send('Browser.getWindowForTarget')['windowId']
    def state(v): cdp.send('Browser.setWindowBounds',{'windowId':win,'bounds':{'windowState':v}})
    def run(name,js):
        if therm()<100:   # minimised with the frames held until macOS gives the CPU speed back
            w=time.time(); pg.evaluate('__freeze(true)'); state('minimized')
            while therm()<100 and time.time()-w<240: time.sleep(5)
            state('normal'); time.sleep(1.5); state('maximized'); time.sleep(.5); pg.bring_to_front(); pg.evaluate('__freeze(false)'); pg.wait_for_timeout(1500)
        pg.wait_for_timeout(600)
        t0=therm()
        box={}
        import threading
        th=threading.Timer(seconds*.6,lambda:box.update(gpu())); th.start()
        m=pg.evaluate(MEASURE,[opened[0],seconds]); th.join()
        if spec.get('COUNT'): print('draws',pg.evaluate(spec['COUNT'])[:600],flush=True)
        row={'name':name,'fps':m['fps'],'p95':m['p95'],'max':m['max'],'cpu':[t0,therm()],'gpu':box,'idle':idle(),'top':m['top'][:2],'time':time.strftime('%H:%M:%S')}
        res.append(row); json.dump(res,open(out,'w')); print(f"{name:34} fps {m['fps']:5} p95 {m['p95']:6} max {m['max']:4} cpu {row['cpu']} gpu {box} idle {row['idle']}",flush=True)
        if os.environ.get('SHOT'):
            os.makedirs(os.environ['SHOT'],exist_ok=True); pg.screenshot(path=os.path.join(os.environ['SHOT'],f'{len(res):02d}-{name}.png'))
    for r in range(rounds):
        for name,on,off in spec['CASES']:
            run('as-is','1')
            pg.evaluate(on); pg.wait_for_timeout(300); run(name,on); pg.evaluate(off); pg.wait_for_timeout(300)
    run('as-is','1')
    if errs: print('page errors',errs[:5])
    c.close()
