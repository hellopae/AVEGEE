#!/usr/bin/env python3
"""Headed Chromium/Electron evidence. Run from the repository root with Python Playwright."""
import argparse
from collections import Counter
import gzip
import json
import math
import os
from pathlib import Path

from playwright.sync_api import sync_playwright

OUT = Path(__file__).resolve().parent
ROUTES = {'34': ('west', 'cyberhell')}
MOUNT = """async ([to,x,y])=>{
  const zt=await import('./src/zone-travel.js');
  const entry=document.querySelector('script[type=module][src*="/ui.js"]').src;
  const ui=await import(entry);
  for(const zone of ['th','asia','west','cyberhell'])G.bossCleared[zone]=true;
  G.zoneTravel.active=null;
  if(!zt.beginDungeon(G,to))return false;
  const {route}=zt.dungeonStatus(G),active=G.zoneTravel.active;
  active.checkpoint=route.checkpoints.length;
  active.cleared=active.defeated=route.checkpoints.map(c=>c.id);
  active.patrolDefeated=zt.dungeonPatrols(route.id).map(p=>p.id);
  active.position={x,y};
  window.__route=route.id;window.__dv=await import('./src/dungeon-view.js');
  ui.openDungeon();
  return true;
}"""
SAMPLER = """ms=>new Promise(resolve=>{
  let first,last; const frames=[],longTasks=[];
  const observer=new PerformanceObserver(list=>longTasks.push(...list.getEntries().map(e=>({at:e.startTime,ms:e.duration}))));
  observer.observe({entryTypes:['longtask']});
  function tick(t){
    first??=t;
    if(last!==undefined)frames.push(t-last);
    last=t;
    if(t-first<ms)requestAnimationFrame(tick);
    else{
      longTasks.push(...observer.takeRecords().map(e=>({at:e.startTime,ms:e.duration})));
      observer.disconnect();
      resolve({frames,longTasks});
    }
  }
  requestAnimationFrame(tick);
})"""
SETUP = """async()=>{
  const {TUTOR}=await import('./src/data.js');
  G.taught=TUTOR.map(x=>x.k);
  G.save=()=>true; G.paused=false; G.storyQueue=[]; G.pendingLevel=null;
  G.discoveryQueue=[]; G.pendingDiscovery=null; G.pendingRecovery=null;
  for(const k of ['th','asia','west','cyberhell']){
    G.zoneIntroSeen[k]=true;G.zoneTravel.visited[k]=true;G.zoneTravel.ports[k]=true;
  }
  for(const d of document.querySelectorAll('dialog[open]'))d.close();
}"""
ZONE = """to=>{
  if(G.zone===to)return true;
  Object.assign(G.player,G.harbourPoint());
  return G.moveZone(to);
}"""
POINT = """async progress=>window.__dv.dungeonSnap(window.__dv.dungeonPoint(progress,window.__route),window.__route)"""
CLICK = """async ([progress,zoom])=>{
  const p=await (""" + POINT + """)(progress);
  const {frontierCameraTarget}=await import('./src/frontier-view-metrics.js');
  const c=document.querySelector('#dungeon-root canvas'),r=c.getBoundingClientRect();
  const a=G.zoneTravel.active.position;
  const m=frontierCameraTarget(r.width,r.height,[a.x,a.y],false,zoom);
  return [r.left+m.x+p[0]*1672*m.scale,r.top+m.y+p[1]*941*m.scale];
}"""
BACKING = """()=>[...document.querySelectorAll('canvas')].filter(c=>c.getClientRects().length)
  .map(c=>[c.id||c.className,c.width,c.height,c.clientWidth,c.clientHeight])"""
BATTLE = """async()=>{
  G.mobs.length=0;
  Object.assign(G.player,{x:600,y:900,tx:600,ty:900});
  G.mobs.push({id:777,x:600,y:900,hp:300,kind:0});
  if(!G.startMobBattle(0))throw Error('Zone 4 battle fixture failed');
  if(!document.querySelector('.combat-arena')){
    const entry=document.querySelector('script[type=module][src*="/ui.js"]').src;
    (await import(entry)).openBattle();
  }
}"""
WAIT = 750


def boot(page, url):
    if url:
        page.goto(url, wait_until='commit')
    enter = page.locator('#enter-button')
    start = page.locator('#t-start')
    page.locator('#enter-button:visible, #splash.playing:visible, #t-start:visible').first.wait_for(timeout=90000)
    if enter.is_visible():
        enter.click()
    page.locator('#splash-skip:visible, #t-start:visible').first.wait_for(timeout=20000)
    if page.locator('#splash-skip').is_visible() and not start.is_visible():
        page.locator('#splash-skip').click()
    start.click(timeout=60000)
    page.locator('[data-save-slot]').first.click()
    page.locator('#intro-skip').click(timeout=90000)
    page.locator('#dlg').wait_for(state='hidden')
    page.evaluate(SETUP)


def zone(page, name):
    assert page.evaluate(ZONE, name), f'Could not enter {name}'
    page.wait_for_function("to=>G.zone===to&&!G.assetsLoading&&!G.pendingZone", arg=name, timeout=90000)
    page.wait_for_timeout(850)
    page.evaluate(SETUP)


def mount(page, route, progress):
    origin, destination = ROUTES[route]
    zone(page, origin)
    p = page.evaluate("""async ([id,t])=>{
      const d=await import('./src/dungeon-view.js');return d.dungeonSnap(d.dungeonPoint(t,id),id);
    }""", [f'{origin}:{destination}', progress])
    assert page.evaluate(MOUNT, [destination, *p])
    page.locator('#dungeon-root .dungeon-load').wait_for(state='hidden')
    page.wait_for_timeout(WAIT)


def unmount(page):
    page.evaluate("""()=>{
      document.querySelector('#dlg[open]')?.close();
      G.zoneTravel.active=null;
    }""")
    page.wait_for_timeout(200)


def click_route(page, progress, zoom):
    x, y = page.evaluate(CLICK, [progress, zoom])
    assert 0 < x < 1600 and 0 < y < 900, (progress, x, y)
    page.mouse.click(x, y)


def write_json(path, data):
    path.write_text(json.dumps(data, indent=2) + '\n')


def summary(frames):
    data = sorted(frames)
    q = lambda p: data[math.ceil(len(data)*p)-1]
    return dict(n=len(data), fpsP50=round(1000/q(.5),2), p50=round(q(.5),2),
                p95=round(q(.95),2), max=round(data[-1],2),
                over50=sum(t>50 for t in data), over100=sum(t>100 for t in data))


def profile_summary(profile):
    nodes = {n['id']:n for n in profile['nodes']}
    parents = {child:n['id'] for n in nodes.values() for child in n.get('children', [])}
    self_ms, inclusive = Counter(), Counter()
    for i, delta in zip(profile['samples'], profile['timeDeltas']):
        names = []
        while i:
            f = nodes[i]['callFrame']
            module=f['url'].split('?')[0].split('/')[-1]
            names.append(f"{f['functionName'] or '(anonymous)'} {module}:{f['lineNumber']+1}")
            i = parents.get(i)
        self_ms[names[0]] += delta / 1000
        for name in set(names):
            inclusive[name] += delta / 1000
    ranked = lambda c: [[name,round(ms,1)] for name,ms in c.most_common(30)]
    return dict(selfMs=ranked(self_ms), inclusiveMs=ranked(inclusive))


def measure(page, cdp, args, data, name, action, ms):
    cap = page.evaluate(BACKING)
    start = None
    if name.startswith('border'):
        start = page.evaluate("()=>Object.values(G.zoneTravel.active.position)")
    if name == 'town1':
        start = page.evaluate("()=>[G.player.x,G.player.y]")
    if args.profile:
        cdp.send('Profiler.enable')
        cdp.send('Profiler.setSamplingInterval', {'interval':1000})
        cdp.send('Profiler.start')
    action()
    sample = page.evaluate(SAMPLER, ms)
    frames = sample['frames']
    result = dict(**summary(frames), canvas=cap, rawFrames=frames, longTasks=sample['longTasks'])
    if name.startswith('border'):
        result['position']=page.evaluate("()=>Object.values(G.zoneTravel.active.position)")
    if name == 'town1':
        result['position']=page.evaluate("()=>[G.player.x,G.player.y]")
    if start is not None:
        result['start']=start
        assert math.dist(start,result['position']) > (.02 if name.startswith('border') else 30), result
    data['scenes'][name]=result
    print(args.phase,args.dpr,name,summary(frames),result.get('position'),flush=True)
    if args.profile:
        profile=cdp.send('Profiler.stop')['profile']
        result['profile']=profile_summary(profile)
        path=OUT / f'{args.phase}-dpr{args.dpr}-{name}.cpuprofile.gz'
        with gzip.open(path,'wt') as f:
            json.dump(profile,f,separators=(',',':'))
        cdp.send('Profiler.disable')
    write_json(OUT / f'{args.phase}-dpr{args.dpr}.json',data)


def run_bench(page, cdp, args, data):
    zone(page,'th')
    page.evaluate("()=>Object.assign(G.player,{x:1900,y:1650,tx:1900,ty:1650})")
    page.wait_for_timeout(WAIT)
    measure(page,cdp,args,data,'town1',lambda: page.keyboard.down('ArrowUp'),7200)
    page.keyboard.up('ArrowUp')
    for name,start,goal,ms in [('border-walk',.12,.24,4200),('border-bridge',.405,.535,3500)]:
        mount(page,'34',start)
        zoom = page.evaluate("""async()=>{
          const {routeRow}=await import('./src/route-geometry.js');
          return (routeRow(window.__route).zoomLevels||window.__dv.BORDER_ZOOM)[0];
        }""")
        measure(page,cdp,args,data,name,lambda: click_route(page,goal,zoom),ms)
        unmount(page)
    zone(page,'cyberhell')
    page.evaluate(BATTLE)
    page.locator('.combat-arena:visible').wait_for()
    page.wait_for_timeout(1600)
    measure(page,cdp,args,data,'battle4',lambda:None,7200)


def main(p,args):
    if args.cdp:
        browser=p.chromium.connect_over_cdp(args.cdp)
        context=browser.contexts[0]
        page=context.pages[0]
    else:
        browser=p.chromium.launch(headless=args.headless, args=['--autoplay-policy=no-user-gesture-required','--window-size=1600,1000'])
        context=browser.new_context(viewport={'width':1600,'height':900},device_scale_factor=args.dpr)
        page=context.new_page()
    errs=[]
    page.on('pageerror',lambda err: errs.append(str(err)))
    cdp=context.new_cdp_session(page)
    if args.cdp:
        cdp.send('Emulation.setDeviceMetricsOverride',dict(width=1600,height=900,deviceScaleFactor=args.dpr,mobile=False))
    try:
        boot(page,None if args.cdp else f'{args.url}?mapdpr={args.dpr}')
        if args.cdp:
            page.evaluate("async()=>(await import('./src/graphics-setting.js')).setGraphicsMode('high')")
        data=dict(phase=args.phase,dpr=args.dpr,version=browser.version,view=page.evaluate(
            '()=>({w:innerWidth,h:innerHeight,dpr:devicePixelRatio,visibility:document.visibilityState})'),
            headless=args.headless,scenes={},errors=errs)
        assert data['view'] == dict(w=1600,h=900,dpr=args.dpr,visibility='visible'), data['view']
        run_bench(page,cdp,args,data)
    finally:
        browser.close()


if __name__ == '__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('phase')
    parser.add_argument('dpr',type=int,choices=[1,2])
    parser.add_argument('--headless', action='store_true')
    parser.add_argument('--profile', action='store_true')
    parser.add_argument('--cdp')
    parser.add_argument('--url',default=os.environ.get('BASE','http://127.0.0.1:8799/index.html'))
    with sync_playwright() as playwright:
        main(playwright,parser.parse_args())
