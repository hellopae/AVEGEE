"""FPS54: before (CSS blend modes, ?blend=css) and after (composed layer) in turn, same browser, same held scene.
  python3 ab.py <port> <out.json> <rounds> <scene ...>   (scene ids of bench.py)"""
import json,os,re,subprocess,sys,tempfile,time
from playwright.sync_api import sync_playwright
here=os.path.dirname(os.path.abspath(__file__)); port,out,rounds=sys.argv[1],sys.argv[2],int(sys.argv[3]); scenes=sys.argv[4:]
src=open(os.path.join(here,'bench.py')).read().split('def scene_list(pg):')[0]
exec(src.replace("port,outdir,label,mode=sys.argv[1:5]; wanted=sys.argv[5:]\nos.makedirs(os.path.join(outdir,label),exist_ok=True)","mode=os.environ.get('MODE','high')"))
res=json.load(open(out)) if os.path.exists(out) else {}
with sync_playwright() as pw, tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as prof:
    c=pw.chromium.launch_persistent_context(prof,executable_path=BRAVE,headless=False,no_viewport=True,args=['--mute-audio','--start-maximized','--no-first-run','--window-position=0,0','--window-size=1792,1095']+os.environ.get('BRAVE_ARGS','').split(),ignore_default_args=['--enable-automation'])
    pg=c.pages[0]; pg.route(re.compile(r'/src/ui\.js'),ui); pg.add_init_script(INIT%mode); pg.add_init_script(FREEZE)
    if os.environ.get('INITJS'): pg.add_init_script(os.environ['INITJS'])
    pg.goto('about:blank'); print('renderer',pg.evaluate("()=>{const g=document.createElement('canvas').getContext('webgl',{powerPreference:'default'});return g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)}"),flush=True)
    for sid in scenes:
        kind,*args=sid.split(':')
        for n in range(rounds):
            for variant,query in (('before','&blend=css'),('after','')):
                pg.goto('about:blank'); w=time.time()   # idle page while the CPU comes back to full speed
                while therm()<100 and time.time()-w<240: time.sleep(5)
                try:
                    pg.goto(f'http://127.0.0.1:{port}/?blockout=1{query}',wait_until='domcontentloaded'); pg.bring_to_front()
                    pg.wait_for_function("window.G&&document.documentElement.dataset.bootReady==='true'&&(!document.querySelector('#enter-gate').hidden||document.querySelector('#splash').hidden)",timeout=240000)
                    if pg.locator('#enter-button').is_visible(): pg.locator('#enter-button').click()
                    pg.locator('#t-start').wait_for(timeout=120000); pg.evaluate(SETUP); pg.wait_for_timeout(2000)
                    opened=pg.evaluate(OPEN[kind],args)
                    if isinstance(opened,str): raise RuntimeError(opened)
                    t0=therm(); m=pg.evaluate(MEASURE,opened); row={'fps':m['fps'],'p95':m['p95'],'max':m['max'],'cpu':[t0,therm()],'time':time.strftime('%H:%M:%S')}
                except Exception as e: row={'notMeasured':str(e).split('\n')[0][:160],'time':time.strftime('%H:%M:%S')}
                res.setdefault(sid,{}).setdefault(variant,[]).append(row); json.dump(res,open(out,'w')); print(sid,variant,row,flush=True)
    c.close()
