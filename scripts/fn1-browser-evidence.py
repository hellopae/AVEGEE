#!/usr/bin/env python3
"""Run against scripts/serve-nocache.py 8798. Writes FN1/GT evidence into the worktree.

Playwright uses fresh, disposable Chromium contexts. For the 'before' crops,
serve changed modules from the baseline commit in that browser context only.
"""
import io
import json
import os
import subprocess
from pathlib import Path
from urllib.parse import urlsplit

from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'output/review/2026-12-10-fn1-border'
URL = os.environ.get('BASE', 'http://127.0.0.1:8798/index.html')
BASE_REF = os.environ.get('FN1_BASE_REF', 'bec6d625')

# requested foot position, legal position close to the base
ROUTE_SHOTS = [
    ('photo-1-merchant', 'west', 'cyberhell', (1272, 385), (1268, 375)),
    ('photo-2-terrace', 'west', 'cyberhell', (652, 436), (652, 420)),
    ('border-12', 'th', 'asia', (504, 583), (502, 574)),
    ('border-23', 'asia', 'west', (993, 751), (993, 740)),
]
POST_SHOTS = [
    ('courtyard-th', 'th', (238, 480), (249, 479)),
    ('courtyard-asia', 'asia', (80, 508), (80, 506)),
    ('courtyard-west', 'west', (638, 725), (638, 715)),
    ('courtyard-cyberhell', 'cyberhell', (459, 676), (459, 666)),
]

FIXTURE = """async()=>{
 const {SEIZED_EVENT,Z4G_KEYS}=await import('./src/seized-keys.js');
 const {setWeatherEnabled}=await import('./src/map-ambient.js');
 setWeatherEnabled(false);
 G.save=()=>true;
 for(const z of ['th','asia','west','cyberhell']){
   G.zoneIntroSeen[z]=true; G.zoneTravel.visited[z]=true; G.zoneTravel.ports[z]=true;
   G.bossCleared[z]=true;
   G.zoneEvents[z]??={};
   if(G.bossGuides.zones[z]) Object.assign(G.bossGuides.zones[z],{following:false,farewell:true});
 }
 G.zoneEvents.cyberhell.signalClose='cleared';
 G.home67={};
 const zoneDef=G.zoneDef.bind(G);
 G.zoneDef=()=>({...zoneDef(),mobs:[]});
 window.fn1={seized:SEIZED_EVENT,keys:Z4G_KEYS};
}"""

RESET = """async(zone)=>{
 const {FRONTIER}=await import('./src/data.js');
 const F=await import('./src/frontier.js');
 G.battle=null; G.pendingRecovery=null; G.mapTravel=null; G.zoneTravel.active=null;
 G.storyQueue.length=0; G.notices.length=0; G.pendingReward=null;
 for(const d of document.querySelectorAll('dialog[open]'))d.close();
 window.fn1Cleanup?.();
 if(G.zone!==zone){
   const p=G.harbourPoint(); Object.assign(G.player,{x:p.x,y:p.y,path:null,tx:null,ty:null});
   if(!G.moveZone(zone))throw Error('Could not position fixture in '+zone);
 }
 G.storyQueue.length=0; G.notices.length=0; G.pendingReward=null;
 G.breachPending=()=>null; G.breachMarch=()=>null;
 F.clearFrontierSession();
 const {x,y}=FRONTIER;
 Object.assign(G.player,{x:x-170,y,path:null,tx:null,ty:null});
 G.paused=false;
 return [FRONTIER.x,FRONTIER.y];
}"""

MOUNT_ROUTE = """async([to,x,y])=>{
 const T=await import('./src/zone-travel.js'), V=await import('./src/dungeon-view.js');
 if(!T.beginDungeon(G,to))throw Error('Could not begin visual route fixture');
 const a=G.zoneTravel.active, status=T.dungeonStatus(G);
 a.checkpoint=status.route.checkpoints.length; a.cleared=status.route.checkpoints.map(c=>c.id);
 a.position={x:(x+.5)/1672,y:(y+.5)/941};
 const host=document.createElement('div');
 host.id='fn1-route';host.style.cssText='position:fixed;inset:0;z-index:99999;background:#000';
 document.body.append(host);
 const stop=V.mountDungeonView(host,G,{});
 window.fn1Cleanup=()=>{stop();host.remove();window.fn1Cleanup=null};
 return [a.position.x*1672,a.position.y*941];
}"""

POST_POS = """async()=>{
 const F=await import('./src/frontier.js'), p=F.frontierSession(G.zone).player;
 return [p.x*1672,p.y*941];
}"""

POST_POINT = """async([x,y])=>{
 const {followCamera}=await import('./src/scene-style.js');
 const F=await import('./src/frontier.js'), p=F.frontierSession(G.zone).player;
 const r=document.querySelector('#frw-cv').getBoundingClientRect();
 const scale=Math.max(r.width/1672,r.height/941);
 const cam=followCamera(null,{w:r.width,h:r.height},{w:1672*scale,h:941*scale},p,16,true);
 return [r.left+cam.ox+x*scale,r.top+cam.oy+y*scale];
}"""

ROUTE_POINT = """async([x,y,level])=>{
 const M=await import('./src/frontier-view-metrics.js'), R=await import('./src/route-geometry.js');
 const canvas=document.querySelector('#fn1-route .dungeon-stage canvas,#dungeon-root .dungeon-stage canvas');
 const r=canvas.getBoundingClientRect(), a=G.zoneTravel.active;
 const row=R.routeRow(a.route);
 const zoom=row.zoomLevels?.[level]??[1,1.5][level];
 const cam=M.frontierCameraTarget(r.width,r.height,[a.position.x,a.position.y],false,zoom);
 return [r.left+cam.x+x*cam.scale,r.top+cam.y+y*cam.scale];
}"""

def open_game(browser, before=False):
    ctx = browser.new_context(viewport={'width': 1450, 'height': 816}, reduced_motion='reduce')
    if before:
        paths = subprocess.check_output(['git', 'diff', '--name-only', BASE_REF], cwd=ROOT, text=True).splitlines()
        old = {path: subprocess.check_output(['git', 'show', f'{BASE_REF}:{path}'], cwd=ROOT)
               for path in paths if path.endswith('.js') or path == 'index.html'}
        def serve(route):
            name = urlsplit(route.request.url).path.lstrip('/')
            if name in old:
                kind = 'text/html' if name.endswith('.html') else 'text/javascript'
                route.fulfill(body=old[name], content_type=kind)
            else:
                route.continue_()
        ctx.route('**/*', serve)
    pg = ctx.new_page()
    errors = []
    pg.on('pageerror', lambda e: errors.append(str(e)))
    pg.goto(URL, wait_until='commit')
    pg.locator('#enter-button:visible, #splash.playing:visible, #t-start:visible').first.wait_for(timeout=60000)
    if pg.locator('#enter-button').is_visible():
        pg.locator('#enter-button').click()
    pg.locator('#t-start').click()
    pg.locator('[data-save-slot]').first.click()
    pg.locator('#intro-skip').click()
    pg.evaluate(FIXTURE)
    return ctx, pg, errors

def reset(pg, zone):
    pg.evaluate(RESET, zone)
    pg.wait_for_timeout(170)

def post(pg, zone, at=None):
    reset(pg, zone)
    pg.evaluate("""async(at)=>{
      const F=await import('./src/frontier.js'), {FRONTIER}=await import('./src/data.js');
      if(at)Object.assign(F.frontierSession(G.zone).player,{x:(at[0]+.5)/1672,y:(at[1]+.5)/941});
      G.walkTo(FRONTIER.x,FRONTIER.y);
      Object.assign(G.player,{x:FRONTIER.x,y:FRONTIER.y,path:null,tx:null,ty:null});
      G.onChange();
    }""", at)
    pg.locator('dialog[open] #frw-cv').wait_for(timeout=12000)
    pg.wait_for_timeout(300)

def capture(pg, point, marker, label):
    x, y = point
    mx, my = marker
    shot = Image.open(io.BytesIO(pg.screenshot())).convert('RGB')
    w, h = 228, 162
    left, top = max(0, min(shot.width-w, round(x-w/2))), max(0, min(shot.height-h, round(y-h*.69)))
    image = shot.crop((left, top, left+w, top+h)).resize((w*2,h*2))
    d = ImageDraw.Draw(image)
    a, b = (mx-left)*2, (my-top)*2
    d.line((a-6,b,a+6,b), fill='#8dff96',width=2)
    d.line((a,b-6,a,b+6), fill='#8dff96',width=2)
    d.rectangle((0,0,image.width,24),fill='#151822')
    d.text((9,7),label, fill='white')
    return image

def save_sheet(path, rows):
    w,h=rows[0][0].size
    sheet=Image.new('RGB',(len(rows[0])*w,len(rows)*h))
    for j,row in enumerate(rows):
        for i,image in enumerate(row):
            sheet.paste(image,(i*w,j*h))
    sheet.save(OUT/path,quality=92)

def visuals(browser):
    crops, positions = {}, {}
    for before in [True, False]:
        phase = 'before' if before else 'after'
        ctx,pg,errors = open_game(browser, before)
        try:
            for name, frm, to, blocked, near in ROUTE_SHOTS:
                for kind, at in [('load',blocked),('near base',near)]:
                    reset(pg,frm)
                    actual=pg.evaluate(MOUNT_ROUTE,[to,*at])
                    pg.locator('#fn1-route canvas').wait_for()
                    pg.wait_for_timeout(800)
                    zoom=1 if name.startswith('photo') else 0
                    if zoom:
                        pg.locator('#fn1-route [data-zoom=more]').click()
                        pg.wait_for_timeout(280)
                    point=pg.evaluate(ROUTE_POINT,[*blocked,zoom])
                    marker=pg.evaluate(ROUTE_POINT,[*actual,zoom])
                    crops[name,phase,kind]=capture(pg,point,marker,f'{phase}  |  {kind}  |  foot {actual[0]:.1f}, {actual[1]:.1f}')
                    positions[name,phase,kind]=actual
                print('crop',phase,name,flush=True)
            for name,zone,blocked,near in POST_SHOTS:
                for kind,at in [('load',blocked),('near base',near)]:
                    post(pg,zone,at)
                    actual=pg.evaluate(POST_POS)
                    point=pg.evaluate(POST_POINT,blocked)
                    marker=pg.evaluate(POST_POINT,actual)
                    crops[name,phase,kind]=capture(pg,point,marker,f'{phase}  |  {kind}  |  foot {actual[0]:.1f}, {actual[1]:.1f}')
                    positions[name,phase,kind]=actual
                print('crop',phase,name,flush=True)
            assert not errors, errors
        finally:
            ctx.close()
    for name, *_ in ROUTE_SHOTS+POST_SHOTS:
        save_sheet('browser-'+name+'.webp',[[crops[name,p,k] for k in ['load','near base']] for p in ['before','after']])
    return {' / '.join(k):[round(n,2) for n in p] for k,p in positions.items()}

def click_post(pg, x, y):
    point=pg.evaluate(POST_POINT,[x,y])
    pg.mouse.click(*point)

def screen(pg,name):
    Image.open(io.BytesIO(pg.screenshot())).convert('RGB').save(OUT/(name+'.webp'),quality=90)

def journeys(browser):
    ctx,pg,errors=open_game(browser)
    result=[]
    go='[data-border-go]'
    try:
        for zone,back,forward,y in [('asia','th','west',480),('west','asia','cyberhell',469)]:
            post(pg,zone)
            click_post(pg,124,y)
            pg.wait_for_function("""async(y)=>{const F=await import('./src/frontier.js'),p=F.frontierSession(G.zone).player;return p.x>.066&&p.x<.081&&Math.abs(p.y*941-y)<6}""",arg=y)
            screen(pg,zone+'-left')
            pg.keyboard.down('ArrowLeft')
            pg.wait_for_function('(to)=>G.zone===to',arg=back,timeout=20000)
            pg.keyboard.up('ArrowLeft')
            screen(pg,zone+'-left-arrival')
            result.append({'from':zone,'exit':'left','arrived':back,'method':'tap then hold Left'})
            # Accept the actual departure. Start the expedition with a fixture
            # that has finished the fights, a short walk before the far gate.
            post(pg,zone)
            pg.evaluate("""async()=>{
              const {dungeonStatus}=await import('./src/zone-travel.js');
              const {dungeonPoint}=await import('./src/dungeon-view.js');
              const begin=G.beginBorderDungeon;
              G.beginBorderDungeon=function(to){
                if(!begin.call(this,to))return false;
                this.beginBorderDungeon=begin;
                const s=dungeonStatus(this),a=this.zoneTravel.active;
                a.checkpoint=s.route.checkpoints.length;a.cleared=s.route.checkpoints.map(c=>c.id);
                a.defeated=[...a.cleared];
                const end=dungeonPoint(1,s.route.id);
                let progress=1, p=end;
                while(Math.hypot(end[0]-p[0],end[1]-p[1])<.040){
                  progress-=.002;p=dungeonPoint(progress,s.route.id);
                }
                a.position={x:p[0],y:p[1]};
                window.fn1.forwardGate=[end[0]*1672,end[1]*941];
                return true;
              }
            }""")
            click_post(pg,836,848)
            pg.locator(go).wait_for(timeout=12000)
            assert pg.locator(go).count()==1
            screen(pg,zone+'-lower')
            pg.locator(go).click()
            pg.locator('#dungeon-root canvas').wait_for(timeout=15000)
            route=pg.evaluate("()=>G.zoneTravel.active.route")
            assert route==f'{zone}:{forward}'
            pg.wait_for_timeout(1100)
            screen(pg,zone+'-lower-expedition')
            gate=pg.evaluate('()=>window.fn1.forwardGate')
            pg.mouse.click(*pg.evaluate(ROUTE_POINT,[*gate,0]))
            pg.wait_for_function('(to)=>G.zone===to',arg=forward,timeout=20000)
            screen(pg,zone+'-lower-arrival')
            result.append({'from':zone,'exit':'lower','arrived':forward,'expedition':route,
                           'method':'tap, accept Kan, then tap far gate with cleared-checkpoint fixture'})
        assert not errors, errors
    finally:
        ctx.close()
    return result

if __name__=='__main__':
    OUT.mkdir(parents=True,exist_ok=True)
    with sync_playwright() as p:
        browser=p.chromium.launch()
        try:
            mode=os.environ.get('FN1_EVIDENCE','all')
            if mode in ['all','journeys']:
                journeys_result=journeys(browser)
                (OUT/'journeys.json').write_text(json.dumps(journeys_result,indent=2)+'\n')
            if mode in ['all','visuals']:
                (OUT/'browser-feet.json').write_text(json.dumps(visuals(browser),indent=2)+'\n')
        finally:
            browser.close()
