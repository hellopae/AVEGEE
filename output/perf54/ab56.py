"""FPS56 (ab55 + idle guard, who starts alternates from pair to pair): the code before and after in turn, in the same browser (two servers: a copy of the base commit and the worktree).
  python3 ab55.py <basePort> <newPort> <out.json> <rounds> <scene ...>     (scene ids of bench.py)
Env: MODE=high|performance · SECONDS=5 timed per scene · SHOTS=<dir> picture of every run · START=after runs the new code first."""
import json,os,re,subprocess,sys,tempfile,threading,time
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); import guard
from playwright.sync_api import sync_playwright
here=os.path.dirname(os.path.abspath(__file__)); base,new,out,rounds=sys.argv[1],sys.argv[2],sys.argv[3],int(sys.argv[4]); scenes=sys.argv[5:]
src=open(os.path.join(here,'bench.py')).read().split('def scene_list(pg):')[0]
exec(src.replace("port,outdir,label,mode=sys.argv[1:5]; wanted=sys.argv[5:]\nos.makedirs(os.path.join(outdir,label),exist_ok=True)","mode=os.environ.get('MODE','high')"))
def util(cls):
    s=subprocess.run(['ioreg','-l','-w0','-r','-c',cls],capture_output=True,text=True).stdout
    m=re.search(r'"Device Utilization %"=(\d+)',s); return int(m.group(1)) if m else None
def idle():
    s=subprocess.run(['ioreg','-c','IOHIDSystem'],capture_output=True,text=True).stdout
    m=re.search(r'"HIDIdleTime"\s*=\s*(\d+)',s); return round(int(m.group(1))/1e9) if m else None
res=json.load(open(out)) if os.path.exists(out) else {}
order=[('before',base),('after',new)]
if os.environ.get('MID'): order.insert(1,('mid',os.environ['MID']))   # a third copy in between; the order rotates from round to round
if os.environ.get('START')=='after': order.reverse()
with sync_playwright() as pw, tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as prof:
    guard.start(prof)
    c=pw.chromium.launch_persistent_context(prof,executable_path=BRAVE,headless=False,no_viewport=True,args=['--mute-audio','--start-maximized','--no-first-run','--window-position=0,0','--window-size=1792,1095'],ignore_default_args=['--enable-automation'])
    pg=c.pages[0]; errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:200])); pg.route(re.compile(r'/src/ui\.js'),ui); pg.add_init_script(INIT%mode); pg.add_init_script(FREEZE)
    for sid in scenes:
        kind,*args=sid.split(':')
        for n in range(rounds):
            for variant,port in (order[n%len(order):]+order[:n%len(order)] if len(order)>2 else order if n%2==0 else order[::-1]):
                guard.check()
                pg.goto('about:blank'); w=time.time()
                while therm()<100 and time.time()-w<240: time.sleep(5)
                time.sleep(3)
                try:
                    pg.goto(f'http://127.0.0.1:{port}/?blockout=1',wait_until='domcontentloaded'); pg.bring_to_front()
                    pg.wait_for_function("window.G&&document.documentElement.dataset.bootReady==='true'&&(!document.querySelector('#enter-gate').hidden||document.querySelector('#splash').hidden)",timeout=120000)
                    if pg.locator('#enter-button').is_visible(): pg.locator('#enter-button').click()
                    pg.locator('#t-start').wait_for(timeout=60000); pg.evaluate(SETUP); pg.wait_for_timeout(2000)
                    opened=pg.evaluate(OPEN[kind],args)
                    if isinstance(opened,str): raise RuntimeError(opened)
                    pg.wait_for_timeout(3000)
                    if os.environ.get('CSS_'+variant): pg.add_style_tag(content=os.environ['CSS_'+variant]); pg.wait_for_timeout(300)
                    seconds=float(os.environ.get('SECONDS','5'))
                    box={}; timer=threading.Timer(seconds*.6,lambda:box.update(intel=util('IntelAccelerator'),amd=util('AMDRadeonX6000_AMDNavi14GraphicsAccelerator')))
                    t0=therm(); timer.start(); m=pg.evaluate(MEASURE,[opened[0],seconds]); timer.join()
                    row={'fps':m['fps'],'p95':m['p95'],'max':m['max'],'cpu':[t0,therm()],'gpu':box,'idle':idle(),'time':time.strftime('%H:%M:%S')}
                    if os.environ.get('SHOTS'):
                        os.makedirs(os.environ['SHOTS'],exist_ok=True); pg.screenshot(path=os.path.join(os.environ['SHOTS'],f"{sid.replace(':','-')}-{variant}-{n+1}.jpg"),type='jpeg',quality=85,scale='css')
                except Exception as e: row={'notMeasured':str(e).split('\n')[0][:160],'time':time.strftime('%H:%M:%S')}
                res.setdefault(sid,{}).setdefault(variant,[]).append(row); json.dump(res,open(out,'w')); print(f'{sid:18} {variant:6} {row}',flush=True)
    if errs: print('page errors',errs[:5])
    c.close()
