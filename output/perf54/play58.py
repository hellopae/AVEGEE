"""FPS57: a run closer to the owner's - one headed Brave window on the AMD card, not a fresh fight: the town is walked, then a border road,
then a border fight with a fire charge and a team move. Only while the machine is idle (guard.py).
  python3 play58.py <out.json> name=port ...
Every stage reports frames per second, frames longer than 100 ms, the longest one and the graphics card's own counters."""
import json, os, re, subprocess, sys, tempfile, time
from playwright.sync_api import sync_playwright
here = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, here)
import guard
exec(open(os.path.join(here, 'charge58.py')).read().split('def main():')[0].replace('here = os.path.dirname(os.path.abspath(__file__))', 'here = %r' % here))
exec('def card():' + open(os.path.join(here, 'memrun58.py')).read().split('def card():')[1].split('def dump(')[0])
REC = """()=>{window.__F=[];let last=performance.now();const t=()=>{const n=performance.now();__F.push(n-last);last=n;requestAnimationFrame(t)};requestAnimationFrame(t)}"""
TAKE = """()=>{const f=__F.splice(0);const sum=f.reduce((a,b)=>a+b,0)||1,s=[...f].sort((a,b)=>a-b);return {fps:+(1000*f.length/sum).toFixed(1),p95:Math.round(s[Math.floor(s.length*.95)]||0),
  worst:Math.round(s.at(-1)||0),over100:f.filter(x=>x>100).length,seconds:+(sum/1000).toFixed(1)}}"""
GL = "()=>{const g=document.createElement('canvas').getContext('webgl');return g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)}"
def therm():
    m = re.search(r'CPU_Speed_Limit\s*=\s*(\d+)', subprocess.run(['pmset', '-g', 'therm'], capture_output=True, text=True).stdout)
    return int(m.group(1)) if m else 100
def cool(limit=900):
    """both versions start from a cool machine: the second one would otherwise pay for the heat of the first"""
    end = time.time() + limit
    while therm() < 95 and time.time() < end:
        time.sleep(10)
    time.sleep(60)
def bench(route):
    ui_route = route
    r = ui_route.fetch(); body = r.text()
    at = 'finishWave(); paint(); holdFinaleExit(b); refresh();'
    body = body.replace(at, at + 'window.__team=1;', 1)
    ui_route.fulfill(response=r, body=body + '\nexport const bench={openFrontierWalk,openDungeon,startPlay,refresh,openStation,openBattle,openTrial,setFullMap,setMapZoom};')
def keys(pg, seconds, order):
    end = time.time() + seconds
    while time.time() < end:
        for k in order:
            guard.check(); pg.keyboard.down(k); pg.wait_for_timeout(1500); pg.keyboard.up(k)
            if time.time() >= end: break
def once(pw, name, port):
    stages = []
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as prof:
        guard.start(prof)
        c = pw.chromium.launch_persistent_context(prof, executable_path=BRAVE, headless=False, no_viewport=True, ignore_default_args=['--enable-automation'],
            args=['--mute-audio', '--start-maximized', '--no-first-run', '--window-position=0,0', '--window-size=1792,1095', '--force_high_performance_gpu'])
        try:
            pg = c.pages[0]; errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.route(re.compile(r'/src/ui\.js'), bench)
            pg.add_init_script("localStorage.setItem('avegee.lang','th');localStorage.setItem('avegee.graphics','high');")
            pg.goto(f'http://127.0.0.1:{port}/?blockout=1', wait_until='domcontentloaded'); pg.bring_to_front()
            renderer = pg.evaluate(GL); view = pg.evaluate("()=>[innerWidth,innerHeight,devicePixelRatio]")
            print(name, 'WebGL renderer:', renderer, 'window', view, flush=True)
            pg.wait_for_function("window.G&&document.documentElement.dataset.bootReady==='true'", timeout=240000)
            if pg.locator('#enter-button').is_visible(): pg.locator('#enter-button').click()
            pg.locator('#t-start').wait_for(timeout=120000)
            pg.evaluate("()=>{window.__keep=[G.onChange,G.save]}"); pg.evaluate(SETUP); pg.evaluate("()=>{[G.onChange,G.save]=window.__keep}")
            pg.evaluate(REC)
            def stage(label, extra=None):
                row = {'stage': label, **pg.evaluate(TAKE), **card(), 'cpu': therm(), **(extra or {})}
                stages.append(row); print(name, row, flush=True)
            def reset(): pg.evaluate("()=>{__F.length=0}")
            # 1. the town of zone 1
            pg.evaluate("async()=>{await zone('th');u.setFullMap(false);u.setMapZoom(1);Object.assign(G.player,{x:2536,y:520,path:null});await wait(2000)}"); reset()
            for x, y in ((3000, 440), (3400, 600), (2536, 520)):
                guard.check(); pg.evaluate(f"()=>G.walkTo({x},{y})"); pg.wait_for_timeout(5000)
            stage('town walk')
            # 2. a border road
            ok = pg.evaluate("""async()=>{await zone('asia');G.bossGuides={version:2,zones:{asia:{won:true,following:true,farewell:false}}}
                if(!zt.beginDungeon(G,'west'))return 'no route';u.openDungeon();await wait(3000);return 'ok'}""")
            if ok != 'ok': raise SystemExit(ok)
            reset(); pg.locator('#dlg .dungeon-stage canvas').first.focus()
            keys(pg, 14, ('ArrowRight', 'ArrowDown', 'ArrowRight', 'ArrowUp'))
            stage('border walk')
            # 3. the border fight
            ok = pg.evaluate("""()=>{const route=zt.dungeonStatus(G).route,D=document.querySelector('#dlg');if(D.open)D.close()
                G.mobs.push({id:900,kind:6,dungeonToken:route.id+':patrol:1',x:G.player.x,y:G.player.y});const b=G.startMobBattle(G.mobs.length-1);if(!b)return 'battle refused';u.openBattle();return 'ok'}""")
            if ok != 'ok': raise SystemExit(ok)
            reset()
            pg.wait_for_function("document.querySelector('#dlg .combat-arena')&&!document.querySelector('#dlg').classList.contains('battle-staging')", timeout=90000)
            stage('fight opening')
            pg.wait_for_timeout(6000); stage('fight idle, command wheel')
            for move, label in (('flameCharge', 'fire charge'), ('teamJudgment', 'team move'), ('flameCharge', 'fire charge again'), ('teamJudgment', 'team move again')):
                guard.check()
                pg.evaluate("""()=>{G.abilities.flameCharge=true;G.abilities.teamJudgment=true;G.mp=G.mpMax;G.hp=G.hpMax;window.__team=0;const b=G.battle;if(!b)return;b.actorId='you';b.commandBusy=false
                    for(const f of b.foes){f.maxHp=Math.max(f.maxHp,60000);f.hp=f.maxHp}}""")
                try: pg.wait_for_selector('#dlg [data-command="power"]:not([disabled])', timeout=45000)
                except Exception: stages.append({'stage': label, 'missing': 'no command wheel'}); print(name, label, 'no command wheel', flush=True); continue
                pg.wait_for_timeout(1500)
                if not pg.locator(f'#dlg [data-act="{move}"]:visible, #dlg [data-execute="{move}"]:visible').count():
                    pg.locator('#dlg [data-command="power"]').click(force=True); pg.wait_for_timeout(900)
                reset(); started = time.time()
                if not pg.evaluate(f"()=>{{const e=document.querySelector('#dlg [data-act={move}],#dlg [data-execute={move}]');e?.click();return !!e}}"):
                    stages.append({'stage': label, 'missing': True}); print(name, label, 'not offered', flush=True); continue
                pg.wait_for_timeout(500)
                if pg.locator('#dlg .fig.foe.choose-target').count(): pg.locator('#dlg .fig.foe.choose-target').first.click(force=True)
                peak = {'use': 0, 'free': 10 ** 9}; length = 12 if move == 'teamJudgment' else 5
                while time.time() - started < length:
                    s = card(); peak = {'use': max(peak['use'], s.get('use', 0)), 'free': min(peak['free'], s.get('free', 10 ** 9))}; pg.wait_for_timeout(250)
                stage(label, {'peak_use': peak['use'], 'least_free': peak['free']})
                pg.wait_for_timeout(6000); reset()
            print(name, 'errors', errs[:3], flush=True)
            return {'version': name, 'renderer': renderer, 'view': view, 'stages': stages, 'errors': errs[:3]}
        finally:
            c.close()
def main():
    out = sys.argv[1]; rows = []
    with sync_playwright() as pw:
        for name, port in [a.split('=') for a in sys.argv[2:]]:
            quiet(); cool(); print(name, load(), 'idle', int(guard.idle()), 's', flush=True)
            rows.append(once(pw, name, port)); json.dump(rows, open(out, 'w'))
main()
