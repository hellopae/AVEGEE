"""FPS57: the owner's two scenes, before and after in the same run, with the CPU slowed 1x / 1.5x / 2x (CDP), in High mode.
  python3 real57.py <out.json> <rounds> <scene: battle|town> name=port[?query] [name=port ...]
Env: RATES=1,1.5,2 · SECONDS=4 (battle) · TRACE=1 split of one 3 s window per rate (main / compositor / raster / GPU process) ·
HEADLESS=1 when the machine is in use (say so in the report) · SHOTS=<dir> one picture per variant.
battle = border fight, Yama + Nira + Musashi against one foe, standing at the command menu (owner's clip 12.11.48)
town   = zone 1, walking heaven -> bridge -> snow (the part of the owner's clip 12.16.47 with water on screen); plaza = court plaza -> up
Throttling by CDP slows the renderer's main thread only, not the raster threads or the GPU process."""
import json,os,re,subprocess,sys,tempfile,threading,time
here=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,here); import guard
from playwright.sync_api import sync_playwright
out,rounds,scene=sys.argv[1],int(sys.argv[2]),sys.argv[3]
variants=[(a.split('=',1)[0],a.split('=',1)[1]) for a in sys.argv[4:]]
src=open(os.path.join(here,'bench.py')).read().split('def scene_list(pg):')[0]
port='0'; label='x'; outdir='x'; mode='high'; wanted=[]
exec(src.replace("port,outdir,label,mode=sys.argv[1:5]; wanted=sys.argv[5:]\nos.makedirs(os.path.join(outdir,label),exist_ok=True)","pass"))
HEADLESS=bool(os.environ.get('HEADLESS'))
RATES=[float(x) for x in os.environ.get('RATES','1,1.5,2').split(',')]
def util(cls):
    s=subprocess.run(['ioreg','-l','-w0','-r','-c',cls],capture_output=True,text=True).stdout
    m=re.search(r'"Device Utilization %"=(\d+)',s); return int(m.group(1)) if m else None

BATTLE="""async()=>{await zone('asia');G.bossGuides={version:2,zones:{asia:{won:true,following:true,farewell:false}}}
 if(!zt.beginDungeon(G,'west'))return 'no route';const route=zt.dungeonStatus(G).route,a=G.zoneTravel.active;a.position={x:.5,y:.62}
 G.mobs.push({id:900,kind:6,dungeonToken:route.id+':patrol:1',x:G.player.x,y:G.player.y});const b=G.startMobBattle(G.mobs.length-1);if(!b)return 'battle refused';u.openBattle()
 if(!await until(()=>D.querySelector('.combat-arena')&&!D.classList.contains('battle-staging')))return 'arena did not open';await wait(4000)
 return 'ok '+G.battleActors().map(a=>a.k).join(',')+' vs '+b.foes.length}"""
TOWN="""async()=>{await zone('th');u.setFullMap(false);u.setMapZoom(1);Object.assign(G.player,{x:2536,y:520,path:null});await wait(2500);return 'ok'}"""
LEGS={'town':[(2536,520),(3000,440),(3400,600)],'plaza':[(1917,1750),(2000,1150),(2536,520)]}
# counts every frame; for the town it walks the legs (click-to-walk, the game's own path finder) for as long as it measures
RUN="""async([legs,seconds])=>{const f=[];let i=0
 if(legs){Object.assign(G.player,{x:legs[0][0],y:legs[0][1],path:null,tx:null,ty:null});await wait(1200);G.walkTo(...legs[1]);i=1}
 const t0=await raf();f.push(t0)
 while(f.at(-1)-t0<seconds*1000){f.push(await raf());if(legs&&!G.player.path?.length&&G.player.tx==null&&i<legs.length-1){i++;G.walkTo(...legs[i])}}
 const g=f.slice(1).map((t,n)=>t-f[n]),s=[...g].sort((a,b)=>a-b)
 return {fps:+(1000*g.length/(f.at(-1)-f[0])).toFixed(1),p50:+s[s.length>>1].toFixed(1),p95:+s[Math.floor(s.length*.95)].toFixed(1),max:Math.round(s.at(-1)),over50:g.filter(x=>x>50).length,over100:g.filter(x=>x>100).length,
   at:legs?[Math.round(G.player.x),Math.round(G.player.y)]:null}}"""

CATS=['toplevel','devtools.timeline','disabled-by-default-devtools.timeline','v8','blink','cc','gpu','viz','__metadata']
def union(iv):
    iv.sort(); tot=0; end=-1
    for a,b in iv:
        if b<=end: continue
        tot+=b-max(a,end); end=b
    return tot
def split(ev,span_ms,frames):
    names={(e['pid'],e['tid']):e['args']['name'] for e in ev if e.get('name')=='thread_name'}
    pids={e['pid']:e['args']['name'] for e in ev if e.get('name')=='process_name'}
    main=[k for k,v in names.items() if v=='CrRendererMain']
    busy={k:sum(1 for e in ev if (e.get('pid'),e.get('tid'))==k and e.get('name')=='FireAnimationFrame') for k in main}
    page=max(busy,key=busy.get) if busy else None
    X=[e for e in ev if e.get('ph')=='X' and 'dur' in e]
    def thread(match): return union([[e['ts'],e['ts']+e['dur']] for e in X if e['name'] in ('RunTask','ThreadControllerImpl::RunTask') and match((e['pid'],e['tid']))])/1000
    r={'main':thread(lambda k:k==page),
       'compositor':thread(lambda k:names.get(k)=='Compositor' and page and k[0]==page[0]),
       'raster':thread(lambda k:names.get(k,'').startswith('CompositorTileWorker') and page and k[0]==page[0]),
       'gpuMain':thread(lambda k:names.get(k)=='CrGpuMain'),
       'viz':thread(lambda k:names.get(k)=='VizCompositorThread')}
    def kinds(*n): return union([[e['ts'],e['ts']+e['dur']] for e in X if (e['pid'],e['tid'])==page and e['name'] in n])/1000
    r['js']=kinds('FunctionCall','FireAnimationFrame','TimerFire','EventDispatch','EvaluateScript')
    r['style_layout']=kinds('UpdateLayoutTree','Layout')
    r['paint']=kinds('PrePaint','Paint','Layerize','Commit','UpdateLayer')
    r['gc']=kinds('MinorGC','MajorGC','V8.GCScavenger','V8.GCFinalizeMC','BlinkGC.AtomicPhase')
    n=max(frames,1)
    return {k:round(v/n,2) for k,v in r.items()}

def cool(pg,limit=float(os.environ.get('COOL_MAX','150'))):
    # hold every frame and hide the page until macOS gives the CPU its speed back - otherwise the second variant pays for the first one's heat
    if therm()>=100: return 0
    t=time.time(); pg.evaluate('__freeze(true)')
    while therm()<100 and time.time()-t<limit: time.sleep(4)
    time.sleep(4); pg.evaluate('__freeze(false)'); pg.wait_for_timeout(1200); return round(time.time()-t)
res=json.load(open(out)) if os.path.exists(out) else []
with sync_playwright() as pw, tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as prof:
    if not HEADLESS: guard.start(prof)
    if HEADLESS:
        c=pw.chromium.launch_persistent_context(prof,executable_path=BRAVE,headless=True,viewport={'width':1792,'height':958},device_scale_factor=2,args=['--mute-audio','--no-first-run','--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']+([] if os.environ.get('INTEL') else ['--force_high_performance_gpu']))
    else:
        c=pw.chromium.launch_persistent_context(prof,executable_path=BRAVE,headless=False,no_viewport=True,args=['--mute-audio','--start-maximized','--no-first-run','--window-position=0,0','--window-size=1792,1095'],ignore_default_args=['--enable-automation'])
    pg=c.pages[0]; errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:200])); pg.route(re.compile(r'/src/ui\.js'),ui); pg.add_init_script(INIT%mode); pg.add_init_script(FREEZE)
    cdp=c.new_cdp_session(pg)
    for n in range(rounds):
        for name,where in (variants if n%2==0 else variants[::-1]):
            if not HEADLESS: guard.check()
            p,_,query=where.partition('?')
            cdp.send('Emulation.setCPUThrottlingRate',{'rate':1}); pg.goto('about:blank'); time.sleep(2)
            pg.goto(f'http://127.0.0.1:{p}/?blockout=1'+('&'+query if query else ''),wait_until='domcontentloaded'); pg.bring_to_front()
            pg.wait_for_function("window.G&&document.documentElement.dataset.bootReady==='true'&&(!document.querySelector('#enter-gate').hidden||document.querySelector('#splash').hidden)",timeout=120000)
            if pg.locator('#enter-button').is_visible(): pg.locator('#enter-button').click()
            pg.locator('#t-start').wait_for(timeout=60000); info=pg.evaluate(SETUP); pg.wait_for_timeout(1500)
            opened=pg.evaluate(BATTLE if scene=='battle' else TOWN)
            if not opened.startswith('ok'): raise SystemExit(opened)
            pg.wait_for_timeout(2500)
            legs=None if scene=='battle' else LEGS[scene]
            seconds=float(os.environ.get('SECONDS','4' if scene=='battle' else '8'))
            for rate in RATES:
                cdp.send('Emulation.setCPUThrottlingRate',{'rate':1}); cool(pg)
                cdp.send('Emulation.setCPUThrottlingRate',{'rate':rate}); pg.wait_for_timeout(700)
                box={}; timer=threading.Timer(seconds*.6+(1.2 if legs else 0),lambda:box.update(intel=util('IntelAccelerator'),amd=util('AMDRadeonX6000_AMDNavi14GraphicsAccelerator')))
                t0=therm(); timer.start(); m=pg.evaluate(RUN,[legs,seconds]); timer.join()
                row={'scene':scene,'variant':name,'round':n,'rate':rate,**m,'cpu':[t0,therm()],'gpu':box,'headless':HEADLESS,'renderer':info[4][:60],'view':info[:3],'team':opened,'time':time.strftime('%H:%M:%S')}
                if os.environ.get('TRACE'):
                    ev=[]; done=[]
                    h1=lambda e:ev.extend(e['value']); h2=lambda e:done.append(1)
                    cdp.on('Tracing.dataCollected',h1); cdp.on('Tracing.tracingComplete',h2)
                    cdp.send('Tracing.start',{'transferMode':'ReportEvents','traceConfig':{'includedCategories':CATS}})
                    tm=pg.evaluate(RUN,[legs,3])
                    cdp.send('Tracing.end')
                    for _ in range(300):
                        if done: break
                        pg.wait_for_timeout(100)
                    cdp.remove_listener('Tracing.dataCollected',h1); cdp.remove_listener('Tracing.tracingComplete',h2)
                    frames=sum(1 for e in ev if e.get('name')=='FireAnimationFrame') 
                    nframes=round(tm['fps']*3)
                    row['split']=split(ev,3000,nframes); row['traceFps']=tm['fps']
                res.append(row); json.dump(res,open(out,'w'))
                print(f"{scene:6} r{n} {name:8} x{rate:<4} fps {m['fps']:5} p95 {m['p95']:5} max {m['max']:4} >100 {m['over100']} cpu {row['cpu']} gpu {box.get('intel')}/{box.get('amd')}"+(f" split {row['split']}" if 'split' in row else ''),flush=True)
            if os.environ.get('SHOTS'):
                os.makedirs(os.environ['SHOTS'],exist_ok=True); cdp.send('Emulation.setCPUThrottlingRate',{'rate':1}); pg.screenshot(path=os.path.join(os.environ['SHOTS'],f'{scene}-{name}.jpg'),type='jpeg',quality=85,scale='css')
    if errs: print('page errors',errs[:5])
    c.close()
