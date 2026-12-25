#!/usr/bin/env python3
"""FB6-T1 play-through (real Chromium, 390x844): one walk through a zone gate = the next zone, first time, under the preloading page,
with every picture served slowly; and walking back. Starts its own server on a free port and stops it on exit.

    python3 scripts/verify-fb6-t1-travel.py [--shots DIR] [--delay 1.5] [--only th-asia,asia-west,...]

The scene state before each gate is set up in the page (the same setup the unit tests use); the walk onto the gate, the story pages,
the gate fight and the crossing are played with the game's own buttons and the arrow keys (foes are set to 1 hp / 0 attack)."""
import argparse, functools, http.server, json, os, sys, threading, time
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ap = argparse.ArgumentParser(); ap.add_argument('--shots'); ap.add_argument('--delay', type=float, default=1.5); ap.add_argument('--only'); ap.add_argument('--width', type=int, default=390)
ap.add_argument('--height', type=int, default=844); ap.add_argument('--overlay', help='folder whose files are served instead of the repo ones (to replay an older build)')
args = ap.parse_args()
if args.shots: os.makedirs(args.shots, exist_ok=True)
SLOW = [0.0]

class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def translate_path(self, path):
        real = super().translate_path(path)
        if args.overlay:
            other = os.path.join(args.overlay, os.path.relpath(real, ROOT))
            if os.path.isfile(other): return other
        return real
    def do_GET(self):
        if SLOW[0] and '.webp' in self.path: time.sleep(SLOW[0])
        super().do_GET()
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store'); super().end_headers()

class Server(http.server.ThreadingHTTPServer):
    def handle_error(self, request, client_address): pass   # a closed page drops its downloads

server = Server(('127.0.0.1', 0), functools.partial(Handler, directory=ROOT))
threading.Thread(target=server.serve_forever, daemon=True).start()
BASE = f'http://127.0.0.1:{server.server_port}/index.html'

STATE = """()=>({zone:G.zone,story:G.storyQueue.map(s=>s.key),notices:[...G.notices],battle:G.battle&&G.battle.kind+':'+G.battle.over,
 route:G.zoneTravel.active?G.zoneTravel.active.checkpoint:null,travel:G.mapTravel&&G.mapTravel.phase,loading:!!document.querySelector('.asset-loading'),
 dlg:[...document.querySelectorAll('dialog[open]')].map(d=>d.className).join('|')})"""
# every dialog / panel that ever appears, so a bare travel page that flashes by is still caught
WATCH = """()=>{window.__seen={panel:[],loading:0,bare:0};new MutationObserver(()=>{const p=document.querySelector('#map-travel-panel'),l=document.querySelector('.asset-loading');
 if(p&&!p.hidden&&p.style.display!=='none'&&p.textContent.trim()){const t=p.textContent.trim().replace(/\\s+/g,' ');if(!__seen.panel.includes(t))__seen.panel.push(t)}
 if(l&&!__seen.was)__seen.loading++;__seen.was=!!l;}).observe(document.body,{childList:true,subtree:true,attributes:true,characterData:true})}"""
CLICK = """()=>{const d=[...document.querySelectorAll('dialog[open]:not(.asset-loading)')].pop();if(!d||d.querySelector('.dungeon-stage'))return '';
 const p=d.querySelector('[data-fin],[data-comic-next],[data-notice-ok],[data-border-go],[data-close],button.gold,.tk-next:not([hidden])');if(p&&!p.disabled){p.click();return p.textContent.trim()}return ''}"""
TH = """async()=>{G.hpMax=G.hp=300;G.coin=1000;G.zoneEvents.th={prisonBreak:'cleared',devaTest:'cleared',frontierBreach:'cleared',sitaHanuman:'cleared',khunPhaen:'cleared',thBorderBoss:'cleared'};
 G.bossCleared.th=true;G.zoneCases.th=15;G.queueStory('boss-guide-th-praise');G.onChange()}"""
ASIA = """async()=>{const b=await import('./src/boss-guides.js');G.hpMax=G.hp=600;G.coin=5000;G.zone='asia';G.giveLamp();G.bossCleared.th=G.bossCleared.asia=true;G.orochi.route='archive';
 G.zoneTravel.visited={th:true,asia:true};b.recordBossGuideWin(G,{over:'win',zone:'asia',kind:'zoneBoss'});G.inviteBossGuide();G.onChange()}"""
WEST = """async()=>{const b=await import('./src/boss-guides.js');G.hpMax=G.hp=900;G.coin=5000;G.zone='west';G.giveLamp();G.bossCleared.th=G.bossCleared.asia=G.bossCleared.west=true;
 G.zoneTravel.visited={th:true,asia:true,west:true};b.recordBossGuideWin(G,{over:'win',zone:'west',kind:'zoneBoss'});G.home67={phase:'waiting'};G.joinHome67();
 for(let i=0;i<9&&G.storyQueue.length;i++)G.completeStory();G.notices=[];G.pendingReward=null;G.onChange()}"""
AT_POST = """async()=>{const d=await import('./src/data.js');Object.assign(G.player,{x:d.FRONTIER.x,y:d.FRONTIER.y,tx:d.FRONTIER.x,ty:d.FRONTIER.y,path:null})}"""
TO_END = """async(f)=>{const z=await import('./src/zone-travel.js'),v=await import('./src/dungeon-view.js');const a=G.zoneTravel.active,r=z.dungeonStatus(G).route;a.checkpoint=r.checkpoints.length;
 a.cleared=r.checkpoints.map(c=>c.id);a.defeated=[...a.cleared];a.patrolDefeated=z.dungeonPatrols(r.id).map(p=>p.id);const e=v.dungeonPoint(f,r.id),x=v.dungeonPoint(1,r.id);a.position={x:e[0],y:e[1]};a.guidePosition=null;return [x[0]-e[0],x[1]-e[1]]}"""

AIM = """async()=>{const z=await import('./src/zone-travel.js'),v=await import('./src/dungeon-view.js');const r=z.dungeonStatus(G)?.route.id,p=G.zoneTravel.active.position;
 let best=1,bd=9;for(let t=.9;t<=1.0001;t+=.0025){const q=v.dungeonPoint(t,r),d=Math.hypot(q[0]-p.x,q[1]-p.y);if(d<bd){bd=d;best=t}}
 return [[p.x,p.y],v.dungeonPoint(Math.min(1,best+.012),r)]}"""

def shot(pg, name):
    if args.shots: pg.screenshot(path=f'{args.shots}/{name}.png')

def settle(pg, secs=60):
    """play whatever is on screen (story pages, notices, the gate fight) until nothing is left"""
    quiet, shown = 0, set()
    end = time.time() + secs * 4
    while time.time() < end:
        pg.wait_for_timeout(350)
        s = pg.evaluate(STATE)
        if s['loading'] and 'loading' not in shown: shown.add('loading'); pg.wait_for_timeout(400); shot(pg, f'{TAG[0]}-preloading')
        if s['battle'] and not s['battle'].endswith(('win', 'lose')):
            pg.evaluate("()=>{const b=G.battle;if(b&&!b.over)for(const f of b.foes){f.hp=Math.min(f.hp,1);f.atk=[0,0]}}")
            pg.evaluate("()=>{[...document.querySelectorAll('.actor-segment')].find(b=>b.offsetParent&&b.textContent.trim().startsWith('โจมตี'))?.click()}"); pg.wait_for_timeout(250)
            pg.evaluate("()=>{const live=(G.battle?.foes||[]).find(f=>f.hp>0)?.id;([...document.querySelectorAll('.cam-world [data-foe-id]')].find(e=>e.dataset.foeId==String(live))||document.querySelector('.cam-world [data-foe-id]'))?.click()}")
        pg.evaluate(CLICK)
        # FB7 GU5: a gate crossing ends in the destination's gate court, which is a window of its own
        idle = not (s['dlg'] not in ('', 'frontier-map-dialog') or s['battle'] or s['story'] or s['notices'] or s['travel'] or s['loading'])
        quiet = quiet + 1 if idle else 0
        if quiet >= 10: return s
    raise AssertionError(f'the scene never settled: {s}')

def walk_out(pg, f=.955, secs=60):
    """the trail near its end, then onto the gate with the arrow keys - the player's own path"""
    pg.evaluate(TO_END, f)
    pg.evaluate("()=>window.__borderWalk()"); pg.wait_for_selector('.dungeon-stage', timeout=30000)
    pg.wait_for_selector('.asset-loading', state='detached', timeout=90000); pg.wait_for_selector('.dungeon-load', state='hidden', timeout=90000); pg.wait_for_timeout(1200)
    end, i, last = time.time() + secs, 0, None
    while time.time() < end:
        if not pg.evaluate("()=>!!document.querySelector('dialog.dungeon-dialog[open] .dungeon-stage')"): return   # the road kept behind a gate scene has a stage too
        pg.evaluate("()=>document.querySelector('.dungeon-stage canvas')?.focus()")
        pos, aim = pg.evaluate(AIM)
        keys = ([] if abs(aim[0] - pos[0]) <= .003 else ['ArrowRight' if aim[0] > pos[0] else 'ArrowLeft']) + ([] if abs(aim[1] - pos[1]) <= .003 else ['ArrowDown' if aim[1] > pos[1] else 'ArrowUp'])
        if last and abs(pos[0] - last[0]) + abs(pos[1] - last[1]) < .002: i += 1   # against a statue or a rail: try one axis at a time
        last = pos
        cur = keys if i % 3 == 0 or len(keys) < 2 else [keys[i % 3 - 1]]
        for k in cur: pg.keyboard.down(k)
        pg.wait_for_timeout(180)
        for k in cur: pg.keyboard.up(k)
    raise AssertionError(f'could not walk onto the gate: {pg.evaluate("()=>G.zoneTravel.active")}')

def boot(browser):
    phone = args.width < 800
    ctx = browser.new_context(viewport={'width': args.width, 'height': args.height}, has_touch=phone, is_mobile=phone); pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(BASE); pg.wait_for_timeout(3000)
    try: pg.click('#enter-gate button', timeout=1500)
    except Exception: pass
    pg.wait_for_timeout(500); pg.click('#splash-skip'); pg.wait_for_timeout(2000)
    pg.click('#t-start'); pg.wait_for_timeout(1500); pg.click('text=SLOT 1'); pg.wait_for_timeout(2500)
    pg.click('#intro-skip'); pg.wait_for_timeout(1500)
    for _ in range(8):
        if not pg.evaluate("()=>{const ds=[...document.querySelectorAll('dialog[open]:not(.asset-loading)')];ds.forEach(d=>d.close());return ds.length}"): break
        pg.wait_for_timeout(300)
    return ctx, pg, errs

def gate(pg, frm, to, setup):
    pg.evaluate(setup); settle(pg)
    pg.evaluate(AT_POST); pg.wait_for_selector('dialog.frontier-map-dialog[open]', timeout=30000); pg.wait_for_selector('.asset-loading', state='detached', timeout=90000); pg.wait_for_timeout(500)
    pg.evaluate("()=>[...document.querySelectorAll('dialog[open]')].forEach(d=>d.close())"); pg.wait_for_timeout(500)
    assert pg.evaluate("t=>G.beginBorderDungeon(t)", to), 'the trail did not open'
    pg.evaluate(WATCH); SLOW[0] = args.delay
    walk_out(pg)   # ONE walk
    s = settle(pg); SLOW[0] = 0
    seen = pg.evaluate('()=>window.__seen'); shot(pg, f'{TAG[0]}-arrived')
    assert s['zone'] == to, f'first walk ended in {s["zone"]}, not {to}: {s}'
    assert s['route'] is None, f'the trail is still open: {s}'
    assert s['dlg'] == 'frontier-map-dialog', f'did not come out in the gate court: {s}'
    assert seen['loading'] >= 1, f'no preloading page: {seen}'
    assert not seen['panel'], f'a bare travel page showed: {seen["panel"]}'
    return f'{frm} -> {to} on the first walk; preloading pages {seen["loading"]}; no travel panel'

# every window in the order it appears, with the zone it appears in and whether the gate court stands behind it
WINDOWS = """()=>{window.__win=[];clearInterval(window.__winT);window.__winT=setInterval(()=>{const d=[...document.querySelectorAll('dialog[open]:not(.asset-loading)')].pop();
 const name=d?((d.className||'window')+' "'+((d.querySelector('h2,h3,.tk-name')?.textContent)||'').trim().slice(0,50)+'"'):'(town)';
 const row=G.zone+' '+name+(document.querySelector('.battle-place')?' [court behind]':'');if(__win.at(-1)!==row)__win.push(row)},80)}"""
PLAYER = """async()=>{const f=await import('./src/frontier.js');const s=f.frontierSession(G.zone),p=s.player;return {x:p.x,y:p.y}}"""
PLACE = """async([x,y])=>{const f=await import('./src/frontier.js');Object.assign(f.frontierSession(G.zone).player,{x,y,tx:null,ty:null})}"""

def walk_back(pg, frm, to, setup, exit='left'):
    """the zone's frontier: walk to the way back, cross, land in the destination's gate court by its lower steps, then walk up into the town"""
    pg.evaluate(setup); settle(pg)
    pg.evaluate("t=>{G.zoneTravel.visited[t]=true;G.zoneTravel.ports[t]=true}", to)
    pg.evaluate(AT_POST); pg.wait_for_selector('dialog.frontier-map-dialog[open]', timeout=30000); pg.wait_for_selector('.asset-loading', state='detached', timeout=90000); pg.wait_for_timeout(1500)
    pg.evaluate(WATCH); pg.evaluate(WINDOWS); SLOW[0] = args.delay
    d = pg.evaluate(PLAYER)
    start, key = (([.11, .51], 'ArrowLeft') if exit == 'left' else ([.5, .83], 'ArrowDown'))
    pg.evaluate(PLACE, start)
    end = time.time() + 40
    while time.time() < end and pg.evaluate('()=>G.zone') == frm and not pg.evaluate("()=>!!document.querySelector('.asset-loading')"):
        if not pg.evaluate("()=>{const c=document.querySelector('dialog.frontier-map-dialog[open] canvas');c?.focus();return !!c}"): break   # a scene of the zone being left (the cave, the father)
        pg.keyboard.down(key); pg.wait_for_timeout(500); pg.keyboard.up(key)
    s = settle(pg, 120); SLOW[0] = 0
    seen = pg.evaluate('()=>window.__seen'); shot(pg, f'{TAG[0]}-arrived')
    for row in pg.evaluate('()=>window.__win'): print('     window:', row)
    assert s['zone'] == to, f'walking back ended in {s["zone"]}, not {to}: {s} (started at {d})'
    assert seen['loading'] >= 1 and not seen['panel'], f'{seen}'
    assert s['dlg'] == 'frontier-map-dialog', f'did not come out in the gate court: {s}'
    pg.wait_for_timeout(2500)
    p = pg.evaluate(PLAYER)
    assert pg.evaluate('()=>G.zone') == to and pg.evaluate("()=>!!document.querySelector('dialog.frontier-map-dialog[open] canvas')"), 'thrown straight back out of the court'
    assert abs(p['x'] - .5) < .01 and abs(p['y'] - .81) < .01, f'not standing by the lower steps: {p}'
    shot(pg, f'{TAG[0]}-court')
    pg.evaluate(WINDOWS)
    end = time.time() + 45
    while time.time() < end and pg.evaluate("()=>!!document.querySelector('dialog.frontier-map-dialog[open] canvas')"):
        pg.evaluate("()=>document.querySelector('dialog.frontier-map-dialog canvas')?.focus()")
        pg.keyboard.down('ArrowUp'); pg.wait_for_timeout(500); pg.keyboard.up('ArrowUp')
        q = pg.evaluate(PLAYER)
        if abs(q['y'] - p['y']) < .005:   # against a demon or a statue: a step aside, always to the same side so it really gets past
            pg.keyboard.down('ArrowLeft'); pg.wait_for_timeout(500); pg.keyboard.up('ArrowLeft')
        p = q
    assert not pg.evaluate("()=>!!document.querySelector('dialog.frontier-map-dialog[open] canvas')"), f'could not walk up into the town: {p}'
    pg.wait_for_timeout(3000); shot(pg, f'{TAG[0]}-town')
    for row in pg.evaluate('()=>window.__win'): print('     then:', row)
    return f'{frm} -> {to} back through the frontier; landed in the gate court by the lower steps, walked up into the town'

# T8c the seized world: his own lord freed, the walk back is the only way (the same state the unit tests build)
SEIZED = """async(zone)=>{const b=await import('./src/boss-guides.js'),k=await import('./src/seized-keys.js');G.hpMax=G.hp=900;G.coin=5000;G.giveLamp();G.bossCleared.th=G.bossCleared.asia=G.bossCleared.west=true;
 G.zoneEvents.west={colS10:'cleared'};G.zoneEvents.cyberhell={cyberRescue:'cleared',cyberBreach:'cleared',cyberSala:'cleared',cyberSignal:'cleared'};G.zoneCases.cyberhell=10;G.inventory.luciferEye=1;G.home67Joined=true;G.home67={phase:'harbor',gift:true};
 Object.assign(b.bossGuideState(G,'west'),{won:true,following:false,farewell:true});G.zoneTravel.visited={th:true,asia:true,west:true,cyberhell:true};G.zoneTravel.ports={th:true,asia:true,west:true,cyberhell:true};
 G.storySeen['cyber-signal-open']=true;for(const z of ['th','asia','west'])if(z!==zone)G.zoneSave[z]={stations:[{k:'sala'},{k:'tarang'}],queue:[],held:[],items:[],courtArrivals:[],crew:[],guard:null};
 if(zone==='west'){G.zoneEvents.west.returnGuard='cleared';G.zoneEvents.west.signalWest='cleared'}
 if(zone==='asia'){G.zoneEvents.asia={returnGuard:'cleared',signalAsia:'cleared'};G.zoneEvents.west.returnGuard=G.zoneEvents.west.signalWest='cleared'}
 G.zone=zone;G.refreshZoneEvents();G.notices=[];G.storyQueue.length=0;
 for(const e of ['z3-arrive','z34-arrive','outfit-west-auto'])G.storySeen[e]=true;G.onChange()}"""

def trail_story(pg, checkpoint, story, setup):
    """a story page that starts on the 3 - 4 trail (the cave, the colosseum) must show and be readable, not leave a dark page"""
    pg.evaluate(setup); settle(pg); pg.evaluate(AT_POST); pg.wait_for_selector('dialog.frontier-map-dialog[open]', timeout=30000); pg.wait_for_selector('.asset-loading', state='detached', timeout=90000)
    pg.evaluate("()=>[...document.querySelectorAll('dialog[open]')].forEach(d=>d.close())"); pg.wait_for_timeout(500)
    assert pg.evaluate("()=>G.beginBorderDungeon('cyberhell')")
    at = pg.evaluate("""async([n,story])=>{const z=await import('./src/zone-travel.js'),v=await import('./src/dungeon-view.js'),a=G.zoneTravel.active,route=z.dungeonStatus(G).route;
      a.checkpoint=n;a.cleared=route.checkpoints.slice(0,n).map(c=>c.id);a.defeated=[...a.cleared];a.patrolDefeated=z.dungeonPatrols(route.id).map(p=>p.id);if(story!=='z34-arrive')G.storySeen['z34-arrive']=true;
      const t=v.dungeonCheckpointProgress(route.id)[n],p=v.dungeonPoint(t-.06,route.id);a.position={x:p[0],y:p[1]};a.guidePosition=null;return {to:v.dungeonPoint(t,route.id),from:p}}""", [checkpoint, story])
    pg.evaluate("()=>window.__borderWalk()"); pg.wait_for_selector('.dungeon-stage', timeout=30000); pg.wait_for_selector('.asset-loading', state='detached', timeout=90000); pg.wait_for_selector('.dungeon-load', state='hidden', timeout=90000); pg.wait_for_timeout(1000)
    keys = ['ArrowRight' if at['to'][0] > at['from'][0] else 'ArrowLeft', 'ArrowDown' if at['to'][1] > at['from'][1] else 'ArrowUp']
    end = time.time() + 40
    while time.time() < end and not pg.evaluate("k=>!!G.storyQueue.some(s=>s.key===k)||!!G.storySeen[k]", story):
        pg.evaluate("()=>document.querySelector('.dungeon-stage canvas')?.focus()")
        for k in keys: pg.keyboard.down(k)
        pg.wait_for_timeout(200)
        for k in keys: pg.keyboard.up(k)
    pg.wait_for_timeout(2500); shot(pg, f'{TAG[0]}-story')
    text = pg.evaluate("()=>[...document.querySelectorAll('dialog[open]')].map(d=>d.textContent.trim()).join(' ')")
    assert len(text) > 40, f'dark page, nothing to read: {pg.evaluate(STATE)}'
    for _ in range(12):
        if pg.evaluate("k=>!!G.storySeen[k]&&!G.storyQueue.length", story): break
        pg.evaluate(CLICK); pg.wait_for_timeout(700)
    assert pg.evaluate("k=>!!G.storySeen[k]", story), f'the story never finished: {pg.evaluate(STATE)}'
    return f'{story} shows on the trail and can be read'

CASES = {
    'th-asia': None,   # set up below: the invitation is a second step after the praise scene
    'asia-west': lambda pg: gate(pg, 'asia', 'west', ASIA),
    'west-cyberhell': lambda pg: gate(pg, 'west', 'cyberhell', WEST),
    'cave-3-4': lambda pg: trail_story(pg, 0, 'z34-arrive', WEST),
    'colosseum-3-4': lambda pg: trail_story(pg, 2, 'col-gate', WEST),
    'back-asia-th': lambda pg: walk_back(pg, 'asia', 'th', ASIA),
    'back-west-asia': lambda pg: walk_back(pg, 'west', 'asia', WEST),
    'seized-4-3': lambda pg: walk_back(pg, 'cyberhell', 'west', f"async()=>{{await ({SEIZED})('cyberhell')}}", 'bottom'),
    'seized-3-2': lambda pg: walk_back(pg, 'west', 'asia', f"async()=>{{await ({SEIZED})('west')}}"),
    'seized-2-1': lambda pg: walk_back(pg, 'asia', 'th', f"async()=>{{await ({SEIZED})('asia')}}"),
}
TAG, failed = [''], 0
with sync_playwright() as p:
    browser = p.chromium.launch(channel='chromium', args=['--use-angle=metal', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
    for name in (args.only.split(',') if args.only else CASES):
        TAG[0] = name; ctx, pg, errs = boot(browser)
        try:
            if name == 'th-asia':
                pg.evaluate(TH); settle(pg); pg.evaluate('()=>G.inviteBossGuide()'); settle(pg)
                print('PASS', name, gate(pg, 'th', 'asia', '()=>{}'), flush=True)
            else: print('PASS', name, CASES[name](pg), flush=True)
            if errs: raise AssertionError(f'page errors: {errs[:3]}')
        except Exception as e:
            failed += 1; SLOW[0] = 0; shot(pg, f'{name}-FAIL'); print('FAIL', name, str(e)[:600], errs[:3], flush=True)
        ctx.close()
    browser.close()
server.shutdown()
sys.exit(1 if failed else 0)
