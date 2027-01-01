"""FPS53: walk the three border roads in a real Brave window, sized like the owner's screen. python3 walk.py <port> <label> [performance|high] [routes 012] [css to inject]"""
import json,sys,re,tempfile
from playwright.sync_api import sync_playwright
port,label=sys.argv[1],sys.argv[2]; mode=sys.argv[3] if len(sys.argv)>3 else ''; routes=[int(c) for c in (sys.argv[4] if len(sys.argv)>4 else '012')]
BRAVE='/Applications/Brave Browser.app/Contents/MacOS/Brave Browser'
def ui(route):
    r=route.fetch(); route.fulfill(response=r,body=r.text()+'\nexport const bench={openFrontierWalk,openDungeon,startPlay};')
with sync_playwright() as pw, tempfile.TemporaryDirectory() as prof:
    c=pw.chromium.launch_persistent_context(prof,executable_path=BRAVE,headless=False,no_viewport=True,args=['--start-maximized','--no-first-run','--window-position=0,0','--window-size=1792,1095'],ignore_default_args=['--enable-automation'])
    pg=c.pages[0]; errs=[]; import time; T0=time.time(); pg.on('close',lambda *_:print('page closed',round(time.time()-T0,1),flush=True)); pg.on('crash',lambda *_:print('page CRASHED',round(time.time()-T0,1),flush=True)); c.on('close',lambda *_:print('browser closed',round(time.time()-T0,1),flush=True)); pg.on('pageerror',lambda e:errs.append(str(e)[:200])); pg.route(re.compile(r'/src/ui\.js'),ui)
    pg.add_init_script("localStorage.setItem('avegee.lang','th');"+(f"localStorage.setItem('avegee.graphics','{mode}');" if mode else '')+"window.__laf=[];new PerformanceObserver(l=>{for(const e of l.getEntries())__laf.push([Math.round(e.startTime),Math.round(e.duration),Math.round(e.renderStart-e.startTime),e.scripts.map(s=>[s.sourceURL.split('?')[0].split('/').at(-1),s.sourceFunctionName,Math.round(s.duration)])])}).observe({type:'long-animation-frame'})")
    pg.goto(f'http://127.0.0.1:{port}/?blockout=1',wait_until='domcontentloaded'); pg.bring_to_front()
    pg.wait_for_function("window.G&&document.documentElement.dataset.bootReady==='true'&&(!document.querySelector('#enter-gate').hidden||document.querySelector('#splash').hidden)",timeout=60000)
    if pg.locator('#enter-button').is_visible(): pg.locator('#enter-button').click()
    pg.locator('#t-start').wait_for(timeout=30000)
    info=pg.evaluate("""async()=>{window.u=(await import('./src/ui.js')).bench;window.data=await import('./src/data.js');window.zt=await import('./src/zone-travel.js')
      const gs=await import('./src/graphics-setting.js');G.taught=[...data.TUTOR.map(t=>t.k),'trial-calculation','interrogation-traits'];G.onChange=()=>{};G.save=()=>true
      for(const k of ['th','asia','west','cyberhell']){G.zoneIntroSeen[k]=true;G.bossCleared[k]=true;G.zoneTravel.visited[k]=true;G.zoneTravel.ports[k]=true}
      G.storyQueue=[];G.notices=[];G.cancelCourtArrival(G.queue[0].id);G.courtClosed=true;u.startPlay(false)
      const gl=document.createElement('canvas').getContext('webgl');return [innerWidth,innerHeight,devicePixelRatio,gs.getGraphicsMode(),gl?.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)]}""")
    print(label,info,flush=True); pg.wait_for_timeout(3000); out={'info':info}
    V=[('all',''),('ground','[data-frontier-layer=ground]'),('dusk+spill','[data-frontier-layer=dusk],[data-frontier-layer=spill]'),('spill','[data-frontier-layer=spill]'),('veil','[data-frontier-layer=veil]'),('weather','[data-frontier-layer=weather]'),('base-fx','[data-frontier-layer=base-fx]'),('scenery','[data-frontier-layer=scenery]'),('sprite','[data-frontier-layer=sprite]'),('everything','.frontier-layers'),('all-again','')]
    for i in routes:
        r=pg.evaluate("""async ([i,V])=>{const d=document.querySelector('#dlg');const raf=()=>new Promise(requestAnimationFrame);const wait=ms=>new Promise(r=>setTimeout(r,ms))
          const z=['th','asia','west'][i];G.zone=G.outfit=z;data.syncSceneZone(z);G.pendingZone=null;G.over=null;G.courtClosed=true;G.storyQueue=[];G.notices=[];G.paused=false;if(!zt.beginDungeon(G,['asia','west','cyberhell'][i]))return 'no route'
          const a=G.zoneTravel.active,route=zt.dungeonStatus(G).route;a.checkpoint=route.checkpoints.length;a.cleared=route.checkpoints.map(c=>c.id);a.position={x:.5,y:[.4,.62,.6][i]}
          u.openDungeon();await wait(3500);const st=document.head.appendChild(document.createElement('style'));const out=[]
          const key=(k,on)=>(d.querySelector('canvas[tabindex]')||document.body).dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{key:k,bubbles:true}))
          let side=0;for(const [n,sel] of V){st.textContent=sel?sel+'{display:none!important}':'';await wait(300);const k=side++%2?'ArrowLeft':'ArrowRight';key(k,true);const f=[await raf()];const e=f[0]+2200;while(f.at(-1)<e)f.push(await raf());key(k,false)
            out.push([n,+(1000*(f.length-1)/(f.at(-1)-f[0])).toFixed(1)])}
          st.remove();const layers=[...d.querySelectorAll('[data-frontier-layer]')].filter(c=>!c.hidden).map(c=>[c.dataset.frontierLayer,c.width,c.height]);return {out,layers}}""",[i,V])
        print('route',i+1,json.dumps(r),flush=True); pg.evaluate("()=>{const d=document.querySelector('#dlg');d.close();G.zoneTravel.active=null}"); pg.wait_for_timeout(500)
    c.close()
