"""FPS54: border road 2 as in the owner's recording of 1 Jan 22:22 - High Resolution, 1792x958 at 2x, the trip still unfinished (checkpoint 1 of 3, patrols alive),
Musashi following, snow, minimap, the game's own save()/onChange left in place (bench.py stubs them). Slow back-and-forth walk.
  python3 road2.py <port> <outdir> <label> [seconds] [runs]      env: CSS='...'  SHOT=1  MODE=performance  HOT=1 (heat the CPU first and keep a light load on)"""
import json,os,re,subprocess,sys,tempfile,time
from playwright.sync_api import sync_playwright
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'bench.py')).read().split('def therm():')[0].split('ZONES=')[0])
BRAVE='/Applications/Brave Browser.app/Contents/MacOS/Brave Browser'
port,outdir,label=sys.argv[1:4]; seconds=float(sys.argv[4]) if len(sys.argv)>4 else 20; runs=int(sys.argv[5]) if len(sys.argv)>5 else 2
mode=os.environ.get('MODE','high'); os.makedirs(outdir,exist_ok=True)
def therm():
    s=subprocess.run(['pmset','-g','therm'],capture_output=True,text=True).stdout
    m=re.search(r'CPU_Speed_Limit\s*=\s*(\d+)',s); return int(m.group(1)) if m else 100
def ui(route):
    r=route.fetch(); route.fulfill(response=r,body=r.text()+'\nexport const bench={openDungeon,startPlay};')
INIT="""localStorage.setItem('avegee.lang','th');localStorage.setItem('avegee.graphics','%s');window.__laf=[];new PerformanceObserver(l=>{for(const e of l.getEntries())__laf.push([Math.round(e.startTime),Math.round(e.duration),e.scripts.map(s=>[s.sourceURL.split('?')[0].split('/').at(-1),s.sourceFunctionName||s.invoker.slice(0,40),Math.round(s.duration),Math.round(s.forcedStyleAndLayoutDuration)])])}).observe({type:'long-animation-frame'})"""
SETUP="""async()=>{window.u=(await import('./src/ui.js')).bench;const data=await import('./src/data.js'),zt=await import('./src/zone-travel.js')
  G.taught=[...data.TUTOR.map(t=>t.k),'trial-calculation','interrogation-traits']
  for(const k of ['th','asia','west','cyberhell']){G.zoneIntroSeen[k]=true;G.zoneTravel.visited[k]=true;G.zoneTravel.ports[k]=true}
  G.bossCleared.th=true;G.bossCleared.asia=true;G.storyQueue=[];G.notices=[];G.cancelCourtArrival(G.queue[0].id);G.courtClosed=true;u.startPlay(false)
  G.zone=G.outfit='asia';data.syncSceneZone('asia');G.pendingZone=null
  await (await import('./src/preload.js')).preloadZone('asia','asia')
  G.bossGuides={version:2,zones:{asia:{won:true,following:true,farewell:false}}}
  if(!zt.beginDungeon(G,'west'))return 'no route';const a=G.zoneTravel.active,route=zt.dungeonStatus(G).route
  a.checkpoint=1;a.cleared=[route.checkpoints[0].id];G.paused=false;G.storyQueue=[];G.notices=[];G.over=null;G.dungeonChaseCooldown=true
  a.position={x:%s,y:%s}
  const nav=await import('./src/dungeon-view.js'),near=zt.dungeonPatrols(route.id).map(p=>{const q=nav.dungeonPoint(p.progress,route.id);return [Math.hypot((q[0]-a.position.x)*1.79,q[1]-a.position.y),p.id]}).sort((m,n)=>m[0]-n[0])
  a.patrolDefeated=near.slice(0,3).map(n=>n[1]);window.__near=near.map(n=>+n[0].toFixed(2));u.openDungeon()
  const d=document.querySelector('#dlg');const t0=performance.now()
  while(!(d.querySelector('canvas[tabindex]')&&!G.sceneLoading&&d.querySelector('.dungeon-load')?.hidden!==false)){if(performance.now()-t0>150000)return 'road did not open';await new Promise(r=>setTimeout(r,200))}
  const gl=document.createElement('canvas').getContext('webgl');return [innerWidth,innerHeight,devicePixelRatio,(await import('./src/graphics-setting.js')).getGraphicsMode(),gl?.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)]}"""
# slow walk: short steps right/left along the plaza (1.5 s each way); `speed` = distance walked against what 20 s of key time should give
MEASURE="""async seconds=>{const d=document.querySelector('#dlg'),raf=()=>new Promise(requestAnimationFrame)
  const key=(k,on)=>(d.querySelector('canvas[tabindex]')||document.body).dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{key:k,bubbles:true}))
  __laf.length=0;const f=[],steps=[];let held=null,walked=0,battle=false;const a=G.zoneTravel.active;let prev={...a.position}
  const t0=await raf();f.push(t0)
  while(f.at(-1)-t0<seconds*1000){const t=await raf();f.push(t);const k=['ArrowRight','ArrowLeft'][Math.floor((t-t0)/1500)%2]
    if(k!==held){if(held)key(held,false);held=k;key(k,true)}
    const p=G.zoneTravel.active?.position;if(!p||G.battle){battle=true;break}
    walked+=Math.hypot((p.x-prev.x)/.000048,(p.y-prev.y)/.000082);prev={...p}}
  if(held)key(held,false)
  const g=f.slice(1).map((t,n)=>t-f[n]),s=[...g].sort((a,b)=>a-b),total=f.at(-1)-f[0],scripts={}
  for(const [,,list] of __laf)for(const [file,fn,dur] of list)scripts[file+':'+fn]=(scripts[file+':'+fn]||0)+dur
  const clamp=g.reduce((n,x)=>n+Math.max(0,x-50),0)
  return {fps:+(1000*g.length/total).toFixed(1),p95:+s[Math.floor(s.length*.95)].toFixed(1),p99:+s[Math.floor(s.length*.99)].toFixed(1),max:Math.round(s.at(-1)),over25:g.filter(x=>x>25).length,over50:g.filter(x=>x>50).length,over100:g.filter(x=>x>100).length,
    speed:+(walked/total).toFixed(3),timeLostToClamp:+(clamp/total).toFixed(3),long:__laf.length,top:Object.entries(scripts).sort((a,b)=>b[1]-a[1]).slice(0,5),worst:__laf.slice().sort((a,b)=>b[1]-a[1]).slice(0,4),battle}}"""
LAYERS="""()=>{const d=document.querySelector('#dlg');return {near:window.__near,canvases:[...d.querySelectorAll('canvas')].filter(c=>c.offsetParent!==null||c.clientWidth).map(c=>[c.dataset.frontierLayer||c.className||c.id,c.width,c.height,getComputedStyle(c).display]),
  blend:[...document.querySelectorAll('*')].filter(e=>getComputedStyle(e).mixBlendMode!=='normal'&&e.offsetParent!==null).map(e=>e.className),enemies:G.zoneTravel.active?.patrolDefeated?.length,save:(()=>{const t=performance.now();G.save();return +(performance.now()-t).toFixed(1)})()}}"""
burn=[]
def heat(n):
    for _ in range(n): burn.append(subprocess.Popen(['nice','-n','19','yes'],stdout=subprocess.DEVNULL))
def cool_down(keep=0):
    while len(burn)>keep: p=burn.pop(); p.kill(); p.wait()
res={'runs':[]}
try:
  with sync_playwright() as pw, tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as prof:
    c=pw.chromium.launch_persistent_context(prof,executable_path=BRAVE,headless=False,no_viewport=True,args=['--mute-audio','--start-maximized','--no-first-run','--window-position=0,0','--window-size=1792,1095'],ignore_default_args=['--enable-automation'])
    pg=c.pages[0]; errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:200])); pg.route(re.compile(r'/src/ui\.js'),ui); pg.add_init_script(INIT%mode)
    if os.environ.get('OLD'):   # the road view as it was at <OLD> (before/after on the same server)
        old=subprocess.run(['git','-C',os.path.dirname(os.path.abspath(__file__)),'show',os.environ['OLD']+':src/dungeon-view.js'],capture_output=True,text=True,check=True).stdout
        pg.route(re.compile(r'/src/dungeon-view\.js'),lambda r:r.fulfill(body=old,content_type='text/javascript'))
    if os.environ.get('THROTTLE'): c.new_cdp_session(pg).send('Emulation.setCPUThrottlingRate',{'rate':float(os.environ['THROTTLE'])})
    pg.goto(f'http://127.0.0.1:{port}/?blockout=1',wait_until='domcontentloaded'); pg.bring_to_front()
    pg.wait_for_function("window.G&&document.documentElement.dataset.bootReady==='true'&&(!document.querySelector('#enter-gate').hidden||document.querySelector('#splash').hidden)",timeout=240000)
    if pg.locator('#enter-button').is_visible(): pg.locator('#enter-button').click()
    pg.locator('#t-start').wait_for(timeout=120000)
    x,y=os.environ.get('AT','.47,.47').split(',')
    info=pg.evaluate(SETUP%(x,y)); print(label,info,'start',time.strftime('%H:%M:%S'),flush=True)
    if os.environ.get('CSS'): pg.add_style_tag(content=os.environ['CSS'])
    pg.wait_for_timeout(6000)
    for i in range(runs):
        t=time.time()
        while therm()<100 and time.time()-t<float(os.environ.get('WAIT','120')) and not os.environ.get('HOT'): time.sleep(5)
        if os.environ.get('HOT'):
            heat(16-len(burn)); t=time.time()
            while therm()>50 and time.time()-t<150: time.sleep(3)
            cool_down(int(os.environ.get('KEEP','4')))
        before=therm(); m=pg.evaluate(MEASURE,seconds); m['cpu']=[before,therm()]; m['time']=time.strftime('%H:%M:%S')
        res['runs'].append(m); print(json.dumps({k:v for k,v in m.items() if k not in('worst',)}),flush=True); print('  worst',json.dumps(m['worst'])[:600],flush=True)
    res['layers']=pg.evaluate(LAYERS); print('layers',json.dumps(res['layers']),flush=True)
    if os.environ.get('SHOT'): pg.screenshot(path=os.path.join(outdir,label+'.jpg'),type='jpeg',quality=60,scale='css')
    if errs: print('errors',errs[:3])
    c.close()
finally:
    cool_down()
    json.dump(res,open(os.path.join(outdir,label+'.json'),'w'),ensure_ascii=False)
