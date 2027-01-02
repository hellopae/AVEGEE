"""FPS58: work used per second by the fight while it waits for a command, with one layer at a time switched off.
  python3 work58.py <port> <out.jsonl> <condition,...>      SECONDS=8   one browser per run, about a minute for 4 conditions
cpu = CPU seconds per wall second of each process of the test browser (CDP SystemInfo.getProcessInfo); main = renderer main thread ms per frame
(CDP Performance.getMetrics); gpu = AMD "Device Utilization %" (whole card, every program). Rows with CPU_Speed_Limit moving > 10 are marked drop."""
import collections,json,os,re,sys,time
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cerb58 import *
from playwright.sync_api import sync_playwright
port,out,wanted=sys.argv[1],sys.argv[2],sys.argv[3].split(',')
SECONDS=float(os.environ.get('SECONDS','8'))
# test-only switches written into the served sources: window.__abl.<name> skips that piece of work
PATCH={'scene-atmosphere.js':[('const stats=drawSceneAtmosphere(','const stats=window.__abl?.sky?{particles:0}:drawSceneAtmosphere('),
          ('const n=player.draw(','const n=window.__abl?.fluid?0:player.draw('),('blend.update(world,background);   // what changed','if(!window.__abl?.compose)blend.update(world,background);   // what changed'),
          ('blend.update(world,background,true);}','if(!window.__abl?.compose)blend.update(world,background,true);}'),('function tick(now){if(disposed)return;','function tick(now){if(disposed)return;if(window.__abl?.atmos){frame=requestAnimationFrame(tick);return;}')],
       'battle-light.js':[('frame = requestAnimationFrame(tick);\n    // Avoid','frame = requestAnimationFrame(tick);\n    if(window.__abl?.light)return;\n    // Avoid')],
       'yama-sword.js':[('const render=()=>{\n','const render=()=>{\n    if(window.__abl?.sword){nextWeapon(render);return;}\n')],
       'ui.js':[('  const elapsed = Math.max(0, now - last);\n  const dt = Math.min(120, elapsed); last = now;','  if (window.__abl?.maploop) { requestAnimationFrame(frame); return; }\n  const elapsed = Math.max(0, now - last);\n  const dt = Math.min(120, elapsed); last = now;')]}
missed=[]
def patched(route):
    name=route.request.url.split('?')[0].split('/')[-1]; r=route.fetch(); body=r.text()
    for a,b in PATCH[name]:
        if a not in body: missed.append((name,a[:50]))
        body=body.replace(a,b)
    if name=='ui.js': body+='\nexport const bench={openFrontierWalk,openDungeon,startPlay,refresh,openStation,openBattle,openTrial,setMapZoom,setFullMap};'
    route.fulfill(response=r,body=body)
HUD='#dlg .battle-team-hud,#dlg .battle-boss-hud,#dlg .battle-timeline,#dlg .battle-scene-talk,#dlg .command-wheel,#dlg .combat-menu,#dlg .battle-menu,#dlg .plate,#dlg .dlg-head,#dlg .battle-actions'
# name -> (flags, css)
COND={'base':({},''),
 'sky-draw':({'sky':1},''),
 'sky-layer':({'sky':1},'#dlg canvas.scene-atmosphere:not(.scene-atmosphere-ground){display:none!important}'),
 'fluid':({'fluid':1},''),
 'compose':({'compose':1},''),
 'atmos-all':({'atmos':1},''),
 'light':({'light':1},''),
 'shadow-rim':({},'#dlg .bl-ground,#dlg .bl-rim{display:none!important}'),
 'chars':({'sword':1},'#dlg .cam-world .fig,#dlg .cam-world .battle-squad{visibility:hidden!important}'),
 'breath':({},'#dlg .cam-world *{animation-play-state:paused!important}'),
 'sword':({'sword':1},''),
 'hud':({},HUD+'{display:none!important}'),
 'anim-all':({},'*,*::before,*::after{animation-play-state:paused!important}'),
 'maploop':({'maploop':1},''),
 'still':({'atmos':1,'light':1,'sword':1,'maploop':1},'*,*::before,*::after{animation-play-state:paused!important}'),
}
APPLY="""([flags,css])=>{window.__abl=flags;let s=document.getElementById('abl58');if(!s){s=document.createElement('style');s.id='abl58';document.head.append(s)}s.textContent=css}"""
COUNT="""(()=>{window.__frames=0;window.__gaps=[];let last=0;const t=now=>{window.__frames++;if(last)__gaps.push(now-last);last=now;requestAnimationFrame(t)};requestAnimationFrame(t)})()"""
def draws(pg,ps_root,seconds=3):
    """screen redraws per second: viz Display::DrawAndSwap in a short trace, taken after the CPU window"""
    ev=[]; done=[]
    ps_root.on('Tracing.dataCollected',lambda e:ev.extend(e['value'])); ps_root.on('Tracing.tracingComplete',lambda e:done.append(1))
    ps_root.send('Tracing.start',{'transferMode':'ReportEvents','traceConfig':{'includedCategories':['viz','cc','benchmark']}})
    pg.wait_for_timeout(seconds*1000); ps_root.send('Tracing.end')
    for _ in range(300):
        if done: break
        pg.wait_for_timeout(100)
    ps_root.remove_all_listeners('Tracing.dataCollected') if hasattr(ps_root,'remove_all_listeners') else None
    names=collections.Counter(e.get('name') for e in ev if e.get('ph') in ('X','B'))
    if os.environ.get('NAMES'): print([x for x in names.most_common() if re.search('Draw|Swap|Submit',x[0])])
    return round(names.get('Display::DrawAndSwap',0)/seconds,1)
def procs(b): return {p['id']:(p['type'],p['cpuTime']) for p in b.send('SystemInfo.getProcessInfo')['processInfo']}
def metrics(p): return {m['name']:m['value'] for m in p.send('Performance.getMetrics')['metrics']}
with sync_playwright() as pw:
    with fight(pw,port,query=os.environ.get('QUERY',''),route=(re.compile(r'/src/(ui|scene-atmosphere|battle-light|yama-sword)\.js'),patched)) as (br,pg,team,errs):
        bs=br.new_browser_cdp_session(); ps=pg.context.new_cdp_session(pg); ps.send('Performance.enable',{'timeDomain':'timeTicks'})
        pg.evaluate(COUNT)
        for cond in wanted:
            flags,css=COND[cond]; pg.evaluate(APPLY,[flags,css]); pg.wait_for_timeout(1200)
            if owner_busy(): print('owner is using Brave - stopping'); break
            t0=therm(); p0=procs(bs); m0=metrics(ps); f0=pg.evaluate('(__gaps.length=0,__frames)'); w0=time.time(); gpu=[]
            while time.time()-w0<SECONDS:
                pg.wait_for_timeout(1000); gpu.append(gpu_util())
            p1=procs(bs); m1=metrics(ps); f1=pg.evaluate('__frames'); wall=time.time()-w0; t1=therm(); gaps=pg.evaluate('__gaps')
            cpu={}
            for pid,(ty,c) in p1.items():
                if pid in p0: cpu[ty]=cpu.get(ty,0)+c-p0[pid][1]
            cpu={k:round(v/wall,3) for k,v in cpu.items()}
            frames=max(f1-f0,1); main={k:round((m1[k]-m0[k])*1000/frames,2) for k in ('ScriptDuration','LayoutDuration','RecalcStyleDuration','TaskDuration')}
            g=[x for x in gpu if x is not None]
            row={'cond':cond,'port':port,'fps':round(frames/wall,1),'cpu':cpu,'total':round(sum(cpu.values()),3),'main':main,'gpu':round(sum(g)/len(g),1) if g else None,'limit':[t0,t1],'drop':abs(t0-t1)>10,'max':round(max(gaps or [0])),'time':time.strftime('%H:%M:%S')}
            if os.environ.get('DRAWS'): row['draws']=draws(pg,ps_root=bs)
            open(out,'a').write(json.dumps(row)+'\n')
            print(f"{cond:11} {port} fps {row['fps']:5} cpu total {row['total']:5} {cpu} main {main['TaskDuration']} (js {main['ScriptDuration']} style {main['RecalcStyleDuration']} layout {main['LayoutDuration']}) gpu {row['gpu']} draws/s {row.get('draws')} lim {row['limit']} max {row['max']}",flush=True)
        if errs: print('errors',errs[:3])
    if missed: print('PATCH MISSED',missed)
