"""FPS57: a move as a timeline - command to first movement, contact, number and turn end - old against new, on a slowed CPU.
  python3 charge58.py <out.json> <rounds> name=port ...      (versions are alternated inside every round)
  MOVE=flameCharge|teamJudgment  RATES=2,3  (CDP CPU throttling)   W H DPR
Times are ms from the click on the target (page clock). gaps = every animation frame longer than 100 ms between that click and the end of
the move, sum = the time inside them. Headless: no window is opened. The machine's own CPU limit is printed with every row."""
import json, os, re, subprocess, sys, tempfile, time
from playwright.sync_api import sync_playwright
here = os.path.dirname(os.path.abspath(__file__))
BRAVE = '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser'
SETUP = open(os.path.join(here, 'bench.py')).read().split('SETUP="""')[1].split('"""')[0]
FIGHT = open(os.path.join(here, 'enemy57.py')).read().split("'team': \"\"\"")[1].split('"""')[0]
MARKS = (('const runDash = async', None),
    ('await bounded(stage._battleSpriteFit, () => false);', "window.__m?.('fit');"), 

    ('onPosition:position => { dash.position = position;', "if(Math.abs(position.x)+Math.abs(position.y)>1)window.__m?.('move');"),
    ('onPose:() => {', "window.__m?.('arrive');"), ('dash.hit = true; phaseAt = Date.now();', "window.__m?.('hit');"),
    ('onReturn:() => {', "window.__m?.('return');"), ('onFinish:() => {\n        flame?.remove();', "window.__m?.('finish');"))
def ui(route):
    r = route.fetch(); body = r.text()
    for at, add in (('dash = { side, key, depths, actor,', "window.__m?.('measured');"), ('// Guard also takes the melee path', "window.__m?.('painted');")):
        assert at in body, at
        body = body.replace(at, add + at if at.startswith('dash') else add + '\n' + at, 1)
    for at, add in MARKS:
        if at not in body and at.startswith('onFinish'): at = 'finishing = true;\n        flame?.remove();'   # FPS57 turn recovery
        assert at in body, at
        if add: body = body.replace(at, at + add, 1)
    at = 'finishWave(); paint(); holdFinaleExit(b); refresh();'
    assert at in body
    body = body.replace(at, at + "window.__m?.('teamEnd');", 1)
    route.fulfill(response=r, body=body + '\nexport const bench={openFrontierWalk,openDungeon,startPlay,refresh,openStation,openBattle,openTrial};')
def fx(route):
    r = route.fetch(); body = r.text(); a = 'function drawNum(c, o, k) {'
    assert a in body
    route.fulfill(response=r, body=body.replace(a, a + "if(!o._s){o._s=1;window.__m?.('number');}", 1))
PROBE = """()=>{window.__L=[];window.__t=null;window.__gaps=[]
  window.__m=n=>{if(window.__t!=null)__L.push([n,Math.round(performance.now()-__t)])}
  addEventListener('click',e=>{if(window.__t==null&&e.target.closest?.('.fig.foe.choose-target'))window.__t=performance.now()},true)
  let last=performance.now();const tick=()=>{if(!window.__L)return;const now=performance.now();if(__t!=null&&now-last>100&&last>=__t-50)__gaps.push([Math.round(last-__t),Math.round(now-last)]);last=now;requestAnimationFrame(tick)};requestAnimationFrame(tick)
  new MutationObserver(()=>{const c=!!document.querySelector('.action-cutscene');if(c!==window.__card){window.__card=c;if(window.__m)__m(c?'card':'card-off')}}).observe(document.body,{childList:true,subtree:true})}"""
def load():
    return subprocess.run(['sh', os.path.join(here, 'load.sh')], capture_output=True, text=True).stdout.strip()
def quiet(limit=900):
    """wait while the owner's Brave is busy (above 40 % in one renderer): no test browser on top of a game being played"""
    end = time.time() + limit
    while time.time() < end:
        try:
            if float(load().split('owner_renderer=')[1]) <= 40: return
        except (IndexError, ValueError):
            return
        time.sleep(20)
    raise SystemExit('the machine stayed busy')
def once(pw, port, rate, move):
    W, H, DPR = int(os.environ.get('W', 1792)), int(os.environ.get('H', 958)), float(os.environ.get('DPR', 2))
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as prof:
        c = pw.chromium.launch_persistent_context(prof, executable_path=BRAVE, headless=True, viewport={'width': W, 'height': H}, device_scale_factor=DPR,
            args=['--mute-audio', '--no-first-run', '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] + ([] if os.environ.get('INTEL') else ['--force_high_performance_gpu']))
        try:
            pg = c.pages[0]; errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
            pg.route(re.compile(r'/src/ui\.js'), ui); pg.route(re.compile(r'/src/battle-fx\.js\?'), fx)
            pg.add_init_script("localStorage.setItem('avegee.lang','th');localStorage.setItem('avegee.graphics','high');")
            pg.goto(f'http://127.0.0.1:{port}/?blockout=1', wait_until='domcontentloaded')
            renderer = pg.evaluate("()=>{const g=document.createElement('canvas').getContext('webgl');const x=g&&g.getExtension('WEBGL_debug_renderer_info');return x?g.getParameter(x.UNMASKED_RENDERER_WEBGL):'none'}")
            pg.wait_for_function("window.G&&document.documentElement.dataset.bootReady==='true'&&(!document.querySelector('#enter-gate').hidden||document.querySelector('#splash').hidden)", timeout=240000)
            if pg.locator('#enter-button').is_visible(): pg.locator('#enter-button').click()
            pg.locator('#t-start').wait_for(timeout=120000)
            pg.evaluate("()=>{window.__keep=[G.onChange,G.save]}"); pg.evaluate(SETUP); pg.evaluate("()=>{[G.onChange,G.save]=window.__keep}")
            pg.wait_for_timeout(800)
            if pg.evaluate(FIGHT) != 'ok': raise SystemExit('no fight')
            pg.wait_for_function("document.querySelector('#dlg .combat-arena')&&!document.querySelector('#dlg').classList.contains('battle-staging')", timeout=90000)
            pg.wait_for_timeout(4000)
            pg.evaluate("""()=>{G.abilities.flameCharge=true;G.abilities.teamJudgment=true;G.mp=G.mpMax;const b=G.battle;b.actorId='you';for(const f of b.foes){f.maxHp=Math.max(f.maxHp,600);f.hp=f.maxHp}}""")
            cdp = c.new_cdp_session(pg); cdp.send('Emulation.setCPUThrottlingRate', {'rate': rate})
            pg.locator('#dlg [data-command="power"]').click(force=True); pg.wait_for_timeout(900)
            pg.evaluate(PROBE)
            act = pg.locator(f'#dlg [data-act="{move}"], #dlg [data-execute="{move}"]').first
            if move == 'teamJudgment':
                pg.evaluate("()=>{window.__t=performance.now()}")
            if move == 'teamJudgment':   # the orb can be mid-animation: click the button itself
                if not act.is_visible(): pg.locator('#dlg [data-command="power"]').click(force=True); pg.wait_for_timeout(900)
                act.evaluate('e=>e.click()'); pg.wait_for_timeout(900)
            else:
                act.click(force=True); pg.wait_for_timeout(900)
            if pg.locator('#dlg .fig.foe.choose-target').count():
                pg.locator('#dlg .fig.foe.choose-target').first.click(force=True)
            end = 'teamEnd' if move == 'teamJudgment' else 'finish'
            try:
                pg.wait_for_function(f"__L.some(x=>x[0]==='{end}')", timeout=60000)
            except Exception:
                errs.append('never finished')
            pg.wait_for_timeout(1500)
            L, gaps = pg.evaluate("[__L,__gaps]")
            first = lambda n: next((t for k, t in L if k == n), None)
            last = lambda n: next((t for k, t in reversed(L) if k == n), None)
            total = last(end)
            g = [d for at, d in gaps if total is not None and at <= total]
            return {'renderer': renderer, 'move': move, 'fit': first('fit'), 'measured': first('measured'), 'painted': first('painted'), 'card': first('card'), 'first_move': first('move'), 'hit': first('hit'), 'number': first('number'), 'end': total,
                    'gaps': len(g), 'gap_ms': sum(g), 'worst': max(g or [0]), 'hits': [t for k, t in L if k == 'hit'], 'errors': errs[:2]}
        finally:
            c.close()
def main():
    out, rounds = sys.argv[1], int(sys.argv[2]); versions = [a.split('=') for a in sys.argv[3:]]
    move = os.environ.get('MOVE', 'flameCharge'); rows = []
    with sync_playwright() as pw:
        for rate in [float(r) for r in os.environ.get('RATES', '2,3').split(',')]:
            for i in range(rounds):
                for name, port in (versions if i % 2 == 0 else versions[::-1]):
                    quiet(); before = load(); row = {'rate': rate, 'round': i, 'version': name, **once(pw, port, rate, move), 'load': before + ' | after ' + load()}
                    rows.append(row); print(row, flush=True); json.dump(rows, open(out, 'w'))
main()
