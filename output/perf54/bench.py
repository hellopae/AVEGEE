"""FPS54: frame timing of every scene, in a real Brave window sized like the owner's screen (temporary profile).
  python3 bench.py <port> <outdir> <label> <performance|high> <scene ...>
Scene ids: town-walk:<zone> town-zoom:<zone> room:<zone>:<key> gate:<zone> road:<0-2> pav:<0-2> cave:<zone>
           battle-town:<zone> battle-road:<0-2> battle-boss:<zone> court:<zone> verdict:<zone> talk:<zone> chat:<zone>
           soak:<seconds>          group names: town gates roads interiors battles courts rooms:<zone>
           list                    print every scene id (room list read from the code) and quit
Env: CSS='...' injects a style (ablation) · ABLATE=1 measures every blend layer set hidden one at a time · SHOTS=0 skips pictures.
A scene that cannot be opened is reported as NOT MEASURED with the reason."""
import json,os,re,subprocess,sys,tempfile,time
from playwright.sync_api import sync_playwright
BRAVE='/Applications/Brave Browser.app/Contents/MacOS/Brave Browser'
ZONES=['th','asia','west','cyberhell']
port,outdir,label,mode=sys.argv[1:5]; wanted=sys.argv[5:]
os.makedirs(os.path.join(outdir,label),exist_ok=True)

def therm():
    s=subprocess.run(['pmset','-g','therm'],capture_output=True,text=True).stdout
    m=re.search(r'CPU_Speed_Limit\s*=\s*(\d+)',s); return int(m.group(1)) if m else 100

def ui(route):
    r=route.fetch(); route.fulfill(response=r,body=r.text()+'\nexport const bench={openFrontierWalk,openDungeon,startPlay,refresh,openStation,openBattle,openTrial,openBorderPavilion,openCaveInterior,openChallenge,openTalk,openVerdictScene,setMapZoom,setFullMap,zoomLevel:()=>mapCam.level};')

FREEZE="""{window.addEventListener('visibilitychange',e=>e.stopImmediatePropagation(),true);const raw=window.requestAnimationFrame.bind(window);let frozen=false;const held=[];window.requestAnimationFrame=cb=>raw(t=>{if(frozen)held.push(cb);else cb(t)})
window.__freeze=(on,hide=true)=>{frozen=on;document.documentElement.style.visibility=on&&hide?'hidden':'';if(!on)for(const cb of held.splice(0))raw(cb)}}"""
INIT="""localStorage.setItem('avegee.lang','th');localStorage.setItem('avegee.graphics','%s');window.__laf=[];new PerformanceObserver(l=>{for(const e of l.getEntries())__laf.push([Math.round(e.startTime),Math.round(e.duration),e.scripts.map(s=>[s.sourceURL.split('?')[0].split('/').at(-1),s.sourceFunctionName||s.invoker.slice(0,40),Math.round(s.duration)])])}).observe({type:'long-animation-frame'})"""

SETUP="""async()=>{window.u=(await import('./src/ui.js')).bench;window.data=await import('./src/data.js');window.zt=await import('./src/zone-travel.js')
  const gs=await import('./src/graphics-setting.js')
  G.taught=[...data.TUTOR.map(t=>t.k),'trial-calculation','interrogation-traits'];G.onChange=()=>{};G.save=()=>true
  for(const k of ['th','asia','west','cyberhell']){G.zoneIntroSeen[k]=true;G.bossCleared[k]=true;G.zoneTravel.visited[k]=true;G.zoneTravel.ports[k]=true}
  G.storySeen['z1-kan-lamp']=true;G.storyQueue=[];G.notices=[];G.cancelCourtArrival(G.queue[0].id);G.courtClosed=true;u.startPlay(false)
  window.D=document.querySelector('#dlg')
  window.quiet=()=>{G.storyQueue=[];G.notices=[];G.over=null;G.paused=false;G.pendingZone=null;G.pendingRecovery=null;G.player.path=null}
  window.raf=()=>new Promise(requestAnimationFrame);window.wait=ms=>new Promise(r=>setTimeout(r,ms))
  window.until=async(fn,ms=15000)=>{const t=performance.now();while(!fn()){if(performance.now()-t>ms)return false;await wait(100)}return true}
  window.shut=async()=>{Object.assign(G.player,{x:700,y:520,path:null});try{window.__room?.destroy?.()}catch(e){};if(D.open)D.close();G.battle=null;G.mobs=[];G.zoneTravel.active=null;quiet();await wait(700);G.battle=null;G.mobs=[]}
  window.stations=()=>{for(const def of data.STATIONS)if(!G.stations.some(s=>s.def.k===def.k))G.stations.push({...G.stations[0],def,slots:[],build:0,fire:0,repair:0,crewK:null});for(const s of G.stations){s.fire=0;s.build=0;s.repair=0}}
  window.zone=async z=>{await shut();G.zone=G.outfit=z;data.syncSceneZone(z);quiet();G.courtClosed=true
    if(window.__zone!==z){G.assetsLoading=true;try{await (await import('./src/preload.js')).preloadZone(z,z)}finally{G.assetsLoading=false}window.__zone=z}
    u.refresh();await wait(1200);if(D.open){D.close();await wait(500)}quiet()}
  window.key=(k,on)=>(D.open&&D.querySelector('canvas[tabindex]')||document.body).dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{key:k,bubbles:true}))
  const gl=document.createElement('canvas').getContext('webgl')
  return [innerWidth,innerHeight,devicePixelRatio,gs.getGraphicsMode(),gl?.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)]}"""

# ---------- what every layer on screen looks like ----------
LAYERS="""()=>{const vis=el=>{const r=el.getBoundingClientRect();if(r.width<2||r.height<2||r.right<=0||r.bottom<=0||r.left>=innerWidth||r.top>=innerHeight)return null
    for(let n=el;n&&n.nodeType===1;n=n.parentElement){const s=getComputedStyle(n);if(s.display==='none'||s.visibility==='hidden'||+s.opacity===0)return null}
    if(D.open&&!D.contains(el))return null;return r}
  const name=el=>el.tagName.toLowerCase()+(el.id?'#'+el.id:'')+[...el.classList].slice(0,3).map(c=>'.'+c).join('')+Object.keys(el.dataset).slice(0,2).map(k=>'['+k+'='+el.dataset[k].slice(0,16)+']').join('')
  const blend=[],backdrop=[],filter=[],canvases=[]
  for(const el of document.querySelectorAll('*'))for(const pseudo of [null,'::before','::after']){const s=getComputedStyle(el,pseudo)
    if(pseudo&&(s.content==='none'||s.display==='none'))continue
    const b=s.mixBlendMode,bd=s.backdropFilter||s.webkitBackdropFilter,f=s.filter,cv=!pseudo&&el.tagName==='CANVAS'
    if(!cv&&b==='normal'&&(!bd||bd==='none')&&(!f||f==='none'))continue
    const r=vis(el);if(!r)continue;const size=Math.round(r.width)+'x'+Math.round(r.height)
    if(b!=='normal')blend.push([name(el)+(pseudo||''),b,size])
    if(bd&&bd!=='none')backdrop.push([name(el)+(pseudo||''),bd,size])
    if(f&&f!=='none'&&r.width*r.height>40000)filter.push([name(el)+(pseudo||''),f.slice(0,60),size])
    if(cv)canvases.push([name(el),el.width,el.height,size])}
  return {blend,backdrop,filter,canvases,dlg:D.open?D.className:''}}"""

# ---------- timing of one scene: `play` names the input pattern while the frames are counted ----------
MEASURE="""async([play,seconds])=>{const f=[];__laf.length=0;let run=true,held=null
  const press=k=>{if(k===held)return;if(held)key(held,false);held=k;if(k)key(k,true)}
  const t0=await raf();f.push(t0);let step=-1
  const pos=()=>play==='room'?window.__room?.pos?.().slice(0,2):G.zoneTravel.active?[G.zoneTravel.active.position?.x,G.zoneTravel.active.position?.y]:[G.player.x,G.player.y]
  const start=pos();let moved=0
  while(f.at(-1)-t0<seconds*1000){const t=await raf();f.push(t);const dt=t-t0
    const p=pos();if(p&&start)moved=Math.max(moved,Math.hypot(p[0]-start[0],p[1]-start[1]))
    if(play==='walk'||play==='road'||play==='yard')press({walk:['d','w','a','s'],road:['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'],yard:['a','d','s','w']}[play][Math.floor(dt/1300)%4])
    else if(play==='room')press(dt<700?'w':['a','d','d','a'][Math.floor((dt-700)/800)%4])
    else if(play==='zoom'){const k=Math.floor(dt/700);if(k!==step){step=k;u.setMapZoom([0,1,2,3,2,1][k%6])}}
    else if(play==='attack'){const click=q=>{const el=D.querySelector(q);if(el&&!el.disabled){el.click();return true}return false}
      if(step<0&&dt>800&&click('[data-command=attack]'))step=0
      else if(step===0&&dt>1200&&click('.fig.foe.choose-target'))step=1}
  }
  press(null)
  const g=f.slice(1).map((t,n)=>t-f[n]),s=[...g].sort((a,b)=>a-b),scripts={}
  for(const [,,list] of __laf)for(const [file,fn,d] of list)scripts[file+':'+fn]=(scripts[file+':'+fn]||0)+d
  return {fps:+(1000*g.length/(f.at(-1)-f[0])).toFixed(1),p95:+s[Math.floor(s.length*.95)].toFixed(1),max:Math.round(s.at(-1)),over25:g.filter(x=>x>25).length,over50:g.filter(x=>x>50).length,frames:g.length,
    moved:+moved.toFixed(3),long:__laf.length,top:Object.entries(scripts).sort((a,b)=>b[1]-a[1]).slice(0,4),visible:document.visibilityState,focus:document.hasFocus()}}"""

# ---------- how each scene is opened: returns [play, seconds] or a string = why it could not ----------
OPEN={
 'town-walk':"async([z])=>{await zone(z);u.setFullMap(false);u.setMapZoom(1);Object.assign(G.player,{x:700,y:520});await wait(1500);return ['walk',6]}",
 'town-zoom':"async([z])=>{await zone(z);u.setFullMap(false);Object.assign(G.player,{x:800,y:520});await wait(1500);return ['zoom',5]}",
 'room':"""async([z,k])=>{await zone(z);stations();await (await import('./src/zone-rooms.js')).prepareRooms(z);window.__room=null;G.paused=false
    u.openStation(k);if(!await until(()=>D.querySelector('.st-room #st-cv')?.width>300&&window.__room))return 'room did not open: '+D.className
    await wait(2800);if(!D.querySelector('.st-room #st-cv'))return 'room replaced by: '+D.className;return ['room',5]}""",
 'gate':"""async([z])=>{await zone(z);Object.assign(G.player,data.FRONTIER,{path:null});u.openFrontierWalk()
    if(!await until(()=>D.open&&D.querySelector('canvas')))return 'yard did not open';await wait(3000);return ['yard',5]}""",
 'road':"""async([i])=>{i=+i;const z=['th','asia','west'][i];await zone(z);if(i===1)G.bossGuides={version:2,zones:{asia:{won:true,following:true,farewell:false}}}
    if(!zt.beginDungeon(G,['asia','west','cyberhell'][i]))return 'no route';const a=G.zoneTravel.active,route=zt.dungeonStatus(G).route
    a.checkpoint=route.checkpoints.length;a.cleared=route.checkpoints.map(c=>c.id);a.position={x:.5,y:[.4,.62,.6][i]};G.paused=false;u.openDungeon()
    if(!await until(()=>D.querySelector('canvas[tabindex]')&&!G.sceneLoading))return 'road did not open';await wait(3500);return ['road',6]}""",
 'pav':"""async([i])=>{i=+i;const z=['th','asia','west'][i];await zone(z);if(!zt.beginDungeon(G,['asia','west','cyberhell'][i]))return 'no route'
    u.openBorderPavilion();if(!await until(()=>D.querySelector('.pavilion-interior-bg')?.naturalWidth))return 'pavilion did not open';await wait(3000);return ['idle',5]}""",
 'cave':"""async([z])=>{await zone(z);u.openCaveInterior(()=>{});if(!await until(()=>D.querySelector('.cave-interior-bg')?.naturalWidth,8000))return 'no cave interior in this zone: '+D.className
    await wait(3000);return ['idle',5]}""",
 'battle-town':"""async([z,play])=>{await zone(z);stations();const ga=G.guardActive;G.guardActive=()=>false;G.mobs.push({id:900+G.mobs.length,kind:0,x:G.player.x,y:G.player.y})
    const b=G.startMobBattle(G.mobs.length-1);G.guardActive=ga;if(!b)return 'battle refused';u.openBattle()
    if(!await until(()=>D.querySelector('.combat-arena')&&!D.classList.contains('battle-staging')))return 'arena did not open';await wait(3500);return [play||'attack',6]}""",
 'battle-road':"""async([i,play])=>{i=+i;const z=['th','asia','west'][i],to=['asia','west','cyberhell'][i];await zone(z);if(i===1)G.bossGuides={version:2,zones:{asia:{won:true,following:true,farewell:false}}}
    if(!zt.beginDungeon(G,to))return 'no route '+JSON.stringify([G.zone,!!G.battle,!!G.over,!!G.pendingRecovery,!!G.mapTravel,!!G.zoneTravel.active,zt.openDungeonRoutes(G).map(r=>r.to)]);const route=zt.dungeonStatus(G).route,a=G.zoneTravel.active;a.position={x:.5,y:[.4,.62,.6][i]}
    G.mobs.push({id:900+G.mobs.length,kind:6,dungeonToken:route.id+':patrol:1',x:G.player.x,y:G.player.y});const b=G.startMobBattle(G.mobs.length-1);if(!b)return 'battle refused';if(z==='th')b.sceneBiome='border';u.openBattle()
    if(!await until(()=>D.querySelector('.combat-arena')&&!D.classList.contains('battle-staging')))return 'arena did not open';await wait(3500);return [play||'attack',6]}""",
 'battle-boss':"""async([z,play])=>{await zone(z);const br=G.bossReady;G.bossReady=()=>true;G.bossCleared[z]=false;const b=G.startZoneBoss();G.bossReady=br;G.bossCleared[z]=true;if(!b)return 'boss refused';u.openBattle()
    if(!await until(()=>D.querySelector('.combat-arena')&&!D.classList.contains('battle-staging')))return 'boss arena did not open: '+D.className;await wait(4500)
    const prep=D.querySelector('[data-prep-go]');if(prep){prep.click();await wait(2500)}return [play||'attack',6]}""",
 'court':"""async([z])=>{await zone(z);stations();const s=G.queue[0];if(!s)return 'no soul in the queue';G.cancelCourtArrival(s.id);u.openTrial()
    if(!await until(()=>D.querySelector('.trial-hud'),10000))return 'court did not open: '+D.className;await wait(3500)
    const lesson=D.querySelector('[data-trait-lesson-next]');if(lesson){lesson.click();await wait(300)}return ['idle',5]}""",
 'verdict':"""async([z])=>{await zone(z);G.pendingVerdictScene={id:'bench',zone:z,speaker:'หัวหน้าสาขา',title:'ให้ความเห็น',kind:'praise',score:90,stars:5,line:'ตัดสินได้ดี',tham:1};u.openVerdictScene()
    if(!await until(()=>D.querySelector('.verdict-scene img')?.naturalWidth,8000))return 'verdict screen did not open';await wait(2500);return ['idle',4]}""",
 'talk':"""async([z])=>{await zone(z);const cu=G.challengeUnlocked;G.challengeUnlocked=()=>true;u.openChallenge(()=>{});G.challengeUnlocked=cu;if(!await until(()=>D.querySelector('.tk-line'),8000))return 'talk did not open: '+D.className;await wait(3500);return ['idle',5]}""",
 'chat':"""async([z])=>{await zone(z);G.paused=false;const {talkTargets}=await import('./src/talk.js');const tg=talkTargets(G).find(t=>t.kind==='guard'||t.kind==='crew');if(!tg)return 'nobody to chat with';Object.assign(G.player,{x:tg.x+30,y:tg.y,path:null});await wait(1200);u.openTalk(tg.id);await wait(2000);if(!document.querySelector('.tk-line'))return 'map chat did not open';return ['idle',4]}""",
}

def scene_list(pg):
    keys=pg.evaluate("""async()=>{const m=await import('./src/room-art-assets.js?v=minigame-review-20261011-j4-n1');return Object.fromEntries(Object.entries(m.WIDE_ROOM_ART).map(([z,r])=>[z,[...Object.keys(r),'tea','canteen']]))}""")
    return {'town':[f'town-{k}:{z}' for z in ZONES for k in ('walk','zoom')],
      **{f'rooms:{z}':[f'room:{z}:{k}' for k in keys[z]] for z in ZONES},
      'gates':[f'gate:{z}' for z in ZONES],'roads':[f'road:{i}' for i in range(3)],
      'interiors':[f'pav:{i}' for i in range(3)]+[f'cave:{z}' for z in ZONES[:3]],
      'battles':[f'battle-town:{z}' for z in ZONES]+[f'battle-road:{i}' for i in range(3)]+['battle-boss:th'],
      'courts':[f'{k}:{z}' for z in ZONES for k in ('court','verdict','talk','chat')]}

with sync_playwright() as pw, tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as prof:
    c=pw.chromium.launch_persistent_context(prof,executable_path=BRAVE,headless=False,no_viewport=True,args=['--mute-audio','--start-maximized','--no-first-run','--window-position=0,0','--window-size=1792,1095']+os.environ.get('BRAVE_ARGS','').split(),ignore_default_args=['--enable-automation'])
    pg=c.pages[0]; errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:200])); pg.route(re.compile(r'/src/ui\.js'),ui)
    pg.add_init_script(INIT%mode); pg.add_init_script(FREEZE)
    def boot():
        pg.goto(f'http://127.0.0.1:{port}/?blockout=1',wait_until='domcontentloaded'); pg.bring_to_front()
        pg.wait_for_function("window.G&&document.documentElement.dataset.bootReady==='true'&&(!document.querySelector('#enter-gate').hidden||document.querySelector('#splash').hidden)",timeout=60000)
        if pg.locator('#enter-button').is_visible(): pg.locator('#enter-button').click()
        pg.locator('#t-start').wait_for(timeout=30000)
        info=pg.evaluate(SETUP); pg.wait_for_timeout(2500)
        if os.environ.get('CSS'): pg.add_style_tag(content=os.environ['CSS'])
        return info
    info=boot(); print(label,info,'CPU_Speed_Limit',therm(),flush=True)
    groups=scene_list(pg)
    if wanted==['list']:
        for k,v in groups.items(): print(k,len(v),' '.join(v))
        c.close(); sys.exit()
    todo=[s for w in wanted for s in groups.get(w,[w])]
    cdp=c.new_cdp_session(pg); win=cdp.send('Browser.getWindowForTarget')['windowId']
    def state(v): cdp.send('Browser.setWindowBounds',{'windowId':win,'bounds':{'windowState':v}})
    def cool():
        # the window is minimised and the game holds its frames until macOS gives the CPU speed back
        if therm()>=95: return 0
        t=time.time(); pg.evaluate('__freeze(true)'); state('minimized')
        while therm()<100 and time.time()-t<150: time.sleep(5)
        state('normal'); time.sleep(1.5); state('maximized'); time.sleep(.5); pg.bring_to_front(); pg.evaluate('__freeze(false)'); pg.wait_for_timeout(1500); return round(time.time()-t)
    path=os.path.join(outdir,label+'.json'); res=json.load(open(path)) if os.path.exists(path) else {}
    for sid in todo:
        kind,*args=sid.split(':')
        if kind=='soak': continue
        try:
            cooled=cool()
            opened=pg.evaluate(OPEN[kind],args)
            if isinstance(opened,str): raise RuntimeError(opened)
            before=therm()
            if os.environ.get('ABLATE'):
                ab={}
                names=pg.evaluate(LAYERS)
                cases=[('as-is',''),('no-blend','*,*::before,*::after{mix-blend-mode:normal!important}'),('no-backdrop','*{backdrop-filter:none!important}'),('no-filter','*{filter:none!important}'),
                  ('no-canvas','#dlg canvas{visibility:hidden!important}'),('no-img','#dlg img{visibility:hidden!important}'),('no-anim','*,*::before,*::after{animation-play-state:paused!important;transition:none!important}')]
                for extra in [x for x in os.environ.get('CASES','').split('||') if x]:
                    n,css=extra.split('==',1); cases.append((n,css))
                if os.environ.get('ONLY'): cases=[x for x in cases if x[0] in os.environ['ONLY'].split(',')]
                for n,css in cases:
                    pg.evaluate("css=>{let s=document.getElementById('abl');if(!s){s=document.head.appendChild(document.createElement('style'));s.id='abl'}s.textContent=css}",css); pg.wait_for_timeout(500)
                    r=pg.evaluate(MEASURE,['idle' if opened[0]=='attack' else opened[0],3]); ab[n]=[r['fps'],r['p95']]
                    print('  ',sid,n,r['fps'],r['p95'],flush=True)
                pg.evaluate("()=>document.getElementById('abl')?.remove()")
                res[sid]={'ablate':ab,'layers':names,'cpu':[before,therm()]}
            else:
                m=pg.evaluate(MEASURE,opened)
                layers=pg.evaluate(LAYERS)
                want={'room':'town-interior','gate':'frontier-map','road':'dungeon','court':'town-interior','battle-town':'rpg','battle-road':'rpg','battle-boss':'rpg'}.get(kind,'')
                if want not in layers['dlg']: raise RuntimeError('scene was replaced during timing by: '+layers['dlg'])
                m.update(layers=layers,cpu=[before,therm()],cooled=cooled,errors=errs[-3:])
                if os.environ.get('SHOTS')!='0': pg.screenshot(path=os.path.join(outdir,label,sid.replace(':','-')+'.jpg'),type='jpeg',quality=55,scale='css')
                res[sid]=m
                print(f"{sid:28} fps {m['fps']:5} p95 {m['p95']:5} max {m['max']:4} >25 {m['over25']:3} cv {len(layers['canvases'])} blend {len(layers['blend'])} bdrop {len(layers['backdrop'])} cpu {m['cpu']} moved {m['moved']} {m['visible']} {layers['dlg'][:40]}",flush=True)
        except Exception as e:
            why=str(e).split('\n')[0][:220]; res[sid]={'notMeasured':why}; print(sid,'NOT MEASURED',why,flush=True)
            try: boot()
            except Exception as e2: print('reboot failed',str(e2)[:200]); break
        json.dump(res,open(path,'w'),ensure_ascii=False)
    for s in todo:
        if s.startswith('soak:'):
            length=float(s.split(':')[1]); start=time.time(); series=[]; i=0
            while time.time()-start<length:
                z=ZONES[i%4]; road=i%3
                for sid in (f'town-walk:{z}',f'room:{z}:{["sala","krata","dab","lokan"][i%4]}',f'gate:{z}',f'road:{road}',f'battle-road:{road}'):
                    kind,*args=sid.split(':')
                    try:
                        opened=pg.evaluate(OPEN[kind],args)
                        if isinstance(opened,str): raise RuntimeError(opened)
                        m=pg.evaluate(MEASURE,[opened[0],4])
                        mem=pg.evaluate("()=>[Math.round(performance.memory.usedJSHeapSize/1e6),document.getElementsByTagName('canvas').length,document.getElementsByTagName('*').length]")
                        row=[round(time.time()-start),sid,m['fps'],m['p95'],m['max'],m['over25'],mem,therm()]
                    except Exception as e: row=[round(time.time()-start),sid,'NOT MEASURED',str(e).split('\n')[0][:160]]
                    series.append(row); print(row,flush=True); res['soak']=series; json.dump(res,open(path,'w'),ensure_ascii=False)
                    if time.time()-start>=length: break
                i+=1
    if errs: print('page errors',errs[:5])
    c.close()
