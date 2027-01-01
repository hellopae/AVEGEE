"""FPS54: the same held frame with the composed light layer and with the CSS blend modes it replaces.
  python3 compare.py <port> <outdir> <scene ...>   (scene ids of bench.py). Prints how far the two pictures are apart (levels of 255)."""
import io,os,re,sys,tempfile
from PIL import Image,ImageChops
from playwright.sync_api import sync_playwright
here=os.path.dirname(os.path.abspath(__file__)); port,outdir=sys.argv[1:3]; scenes=sys.argv[3:]; os.makedirs(outdir,exist_ok=True)
src=open(os.path.join(here,'bench.py')).read().split('def scene_list(pg):')[0]
exec(src.replace("port,outdir,label,mode=sys.argv[1:5]; wanted=sys.argv[5:]\nos.makedirs(os.path.join(outdir,label),exist_ok=True)","mode=os.environ.get('MODE','high')"))
SHOW="""on=>{for(const c of document.querySelectorAll('canvas[data-blend-composed]')){const host=c.parentElement;if(on){c.style.display='';host.classList.add('blend-composed')}else{c.style.display='none';host.classList.remove('blend-composed')}}return document.querySelectorAll('canvas[data-blend-composed]').length}"""
def stats(a,b):
    d=ImageChops.difference(a,b).convert('L'); h=d.histogram(); n=sum(h); acc=0; out={}
    for level,count in enumerate(h):
        acc+=count
        for q in (.5,.95,.99):
            if q not in out and acc>=n*q: out[q]=level
    mean=[sum(a.getchannel(i).getdata())/n-sum(b.getchannel(i).getdata())/n for i in range(3)]
    return {'p50':out[.5],'p95':out[.95],'p99':out[.99],'meanRGB':[round(m,2) for m in mean]}
with sync_playwright() as pw, tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as prof:
    c=pw.chromium.launch_persistent_context(prof,executable_path=BRAVE,headless=False,no_viewport=True,args=['--mute-audio','--start-maximized','--no-first-run','--window-position=0,0','--window-size=1792,1095'],ignore_default_args=['--enable-automation'])
    pg=c.pages[0]; errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:200])); pg.route(re.compile(r'/src/ui\.js'),ui); pg.add_init_script(INIT%mode); pg.add_init_script(FREEZE)
    for sid in scenes:
        kind,*args=sid.split(':')
        pg.goto(f'http://127.0.0.1:{port}/?blockout=1',wait_until='domcontentloaded'); pg.bring_to_front()
        pg.wait_for_function("window.G&&document.documentElement.dataset.bootReady==='true'&&(!document.querySelector('#enter-gate').hidden||document.querySelector('#splash').hidden)",timeout=120000)
        if pg.locator('#enter-button').is_visible(): pg.locator('#enter-button').click()
        pg.locator('#t-start').wait_for(timeout=60000); pg.evaluate(SETUP); pg.wait_for_timeout(2000)
        if kind.startswith('battle'): args=args+['idle']
        opened=pg.evaluate(OPEN[kind],args)
        if isinstance(opened,str): print(sid,'NOT OPENED',opened); continue
        pg.wait_for_timeout(5000)
        pg.evaluate('__freeze(true,false)'); pg.add_style_tag(content='*,*::before,*::after{animation-play-state:paused!important;transition:none!important}'); pg.wait_for_timeout(700)
        shot=lambda:Image.open(io.BytesIO(pg.screenshot(type='png'))).convert('RGB')
        n=pg.evaluate(SHOW,True); pg.wait_for_timeout(300); a=shot(); pg.evaluate(SHOW,False); pg.wait_for_timeout(300); b=shot()
        name=sid.replace(':','-'); a.save(os.path.join(outdir,name+'-composed.jpg'),quality=88); b.save(os.path.join(outdir,name+'-cssblend.jpg'),quality=88)
        print(sid,'composed layers',n,stats(a,b),flush=True)
    if errs: print('errors',errs[:5])
    c.close()
