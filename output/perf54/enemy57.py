"""FPS57: an enemy's turn - when do the number and the flinch reach the screen, compared with the moment the blow's sound is booked for?
  python3 enemy57.py <port> <outdir> <case: team|solo|boss> [reps]
team = border fight Yama + Nira + Musashi against one foe · solo = Yama alone against one small foe · boss = zone 1 boss against Yama's team
Looks, every animation frame, at the arena that is ON TOP (the held one during a repaint): `late_number` is the hidden DOM number, `drawn_number` the canvas number on screen. `late` = ms from the booked blow to the first
frame with a number on our side. noYama / unfitted as in fx2-frames.py. Env: CPU=<rate> · SHOTS=1 frame pictures of the first rep · W H DPR · REDUCED=1"""
import base64, json, os, re, sys, tempfile
from playwright.sync_api import sync_playwright
here = os.path.dirname(os.path.abspath(__file__))
BRAVE = '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser'
SETUP = open(os.path.join(here, 'bench.py')).read().split('SETUP="""')[1].split('"""')[0]
def ui(route):
    r = route.fetch(); body = r.text()
    a = 'foeHurt.at = Math.max(Date.now(), at);'
    assert a in body
    body = body.replace(a, a + 'window.__blow=foeHurt.at;')
    b = 'dash.hit = true; phaseAt = Date.now();'
    assert b in body
    body = body.replace(b, b + "if(dash.side==='foe')window.__blow=Date.now();")
    route.fulfill(response=r, body=body + '\nexport const bench={openFrontierWalk,openDungeon,startPlay,refresh,openStation,openBattle,openTrial};')
CASE = {
 'team': """async()=>{await zone('asia');G.bossGuides={version:2,zones:{asia:{won:true,following:true,farewell:false}}}
    if(!zt.beginDungeon(G,'west'))return 'no route';const route=zt.dungeonStatus(G).route,a=G.zoneTravel.active;a.position={x:.5,y:.62}
    G.mobs.push({id:900,kind:6,dungeonToken:route.id+':patrol:1',x:G.player.x,y:G.player.y});const b=G.startMobBattle(G.mobs.length-1);if(!b)return 'battle refused';u.openBattle();return 'ok'}""",
 'solo': """async()=>{await zone('asia');G.bossGuides={version:2,zones:{asia:{won:true,following:false,farewell:true}}}
    const ga=G.guardActive;G.guardActive=()=>false;const acts=G.battleActors.bind(G);G.battleActors=()=>acts().filter(a=>a.id==='you')
    G.mobs.push({id:900,kind:0,x:G.player.x,y:G.player.y});const b=G.startMobBattle(G.mobs.length-1);if(!b)return 'battle refused';u.openBattle();return 'ok'}""",
 'boss': """async()=>{await zone('th');const br=G.bossReady;G.bossReady=()=>true;G.bossCleared.th=false;const b=G.startZoneBoss();G.bossReady=br;if(!b)return 'boss refused';b.prepStarted=true;u.openBattle();return 'ok'}""",
}
PROBE = """()=>{window.__p=[];window.__blow=0;const D=document.querySelector('#dlg');let last=performance.now()
  const shown=e=>{if(!e)return false;const s=getComputedStyle(e);return s.visibility!=='hidden'&&s.display!=='none'&&+s.opacity>.05}
  const look=()=>{const a=D.querySelector(':scope > .repaint-hold')||D.querySelector(':scope > .combat-arena');if(!a)return null
    const you=a.querySelector('.fig.you');if(!you)return null
    const img=you.querySelector(':scope > img:not(.fx)'),pose=you.querySelector(':scope > canvas.combat-pose-atlas')
    const drawn=(shown(img)&&img.complete&&img.naturalWidth>0)||(pose&&shown(pose)&&you.dataset.poseFrame!=null)||
      [...you.querySelectorAll(':scope > canvas[class*=sword], :scope > [class*=sword] canvas')].some(shown)
    const number=!!a.querySelector('.fig.you .dmg')||[...a.querySelectorAll('.battle-squad span')].some(s=>s.textContent.startsWith('▼'))
    const hurt=[...a.querySelectorAll('[data-pose-mode=hurt]')].length
    return {drawn:!!drawn,fitted:!!a.dataset.formation,held:a.classList.contains('repaint-hold'),covered:!!D.querySelector('.action-cutscene'),number,hurt,you:you.dataset.poseMode||'',arena:a.__n||(a.__n=Math.random().toString(36).slice(2,6))}}
  const tick=()=>{if(!window.__p)return;const t=performance.now(),x=look();if(x)__p.push({t,w:Date.now(),dt:t-last,...x});last=t;requestAnimationFrame(tick)}
  requestAnimationFrame(tick)}"""
def fxr(route):
    """the number the player sees is drawn on a canvas (battle-fx drawNum); the DOM .dmg is hidden in these fights"""
    r = route.fetch(); body = r.text(); a = "function drawNum(c, o, k) {"
    assert a in body
    body = body.replace(a, a + "if(!o._s){o._s=1;(window.__log||=[]).push(['number drawn',Date.now()]);}", 1)
    route.fulfill(response=r, body=body)
def main():
    port, outdir, case = sys.argv[1:4]; reps = int(sys.argv[4]) if len(sys.argv) > 4 else 3
    os.makedirs(outdir, exist_ok=True)
    W, H, DPR = int(os.environ.get('W', 1792)), int(os.environ.get('H', 958)), float(os.environ.get('DPR', 2))
    out = []
    with sync_playwright() as pw, tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as prof:
        c = pw.chromium.launch_persistent_context(prof, executable_path=BRAVE, headless=True, viewport={'width': W, 'height': H}, device_scale_factor=DPR,
            args=['--mute-audio', '--no-first-run', '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] + ([] if os.environ.get('INTEL') else ['--force_high_performance_gpu']), reduced_motion='reduce' if os.environ.get('REDUCED') else 'no-preference')
        pg = c.pages[0]; errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text[:300]))
        pg.route(re.compile(r'/src/ui\.js'), ui); pg.route(re.compile(r'/src/battle-fx\.js'), fxr); pg.add_init_script("localStorage.setItem('avegee.lang','th');localStorage.setItem('avegee.graphics','high');")
        cdp = c.new_cdp_session(pg)
        for rep in range(reps):
            cdp.send('Emulation.setCPUThrottlingRate', {'rate': 1})
            pg.goto(f'http://127.0.0.1:{port}/?blockout=1', wait_until='domcontentloaded')
            print('renderer', pg.evaluate("()=>{const g=document.createElement('canvas').getContext('webgl');const x=g&&g.getExtension('WEBGL_debug_renderer_info');return x?g.getParameter(x.UNMASKED_RENDERER_WEBGL):'none'}"), flush=True)
            pg.wait_for_function("window.G&&document.documentElement.dataset.bootReady==='true'&&(!document.querySelector('#enter-gate').hidden||document.querySelector('#splash').hidden)", timeout=240000)
            if pg.locator('#enter-button').is_visible(): pg.locator('#enter-button').click()
            pg.locator('#t-start').wait_for(timeout=120000)
            pg.evaluate("()=>{window.__keep=[G.onChange,G.save]}"); pg.evaluate(SETUP); pg.evaluate("()=>{[G.onChange,G.save]=window.__keep}")
            pg.wait_for_timeout(800)
            r = pg.evaluate(CASE[case])
            if r != 'ok': raise SystemExit(r)
            pg.wait_for_function("document.querySelector('#dlg .combat-arena')&&!document.querySelector('#dlg').classList.contains('battle-staging')", timeout=60000)
            pg.wait_for_timeout(3500)
            if os.environ.get('CPU'): cdp.send('Emulation.setCPUThrottlingRate', {'rate': float(os.environ['CPU'])})
            frames = []
            shots = os.environ.get('SHOTS') == '1' and rep == 0
            def onframe(e):
                frames.append((e['metadata']['timestamp'], e['data']))
                try: cdp.send('Page.screencastFrameAck', {'sessionId': e['sessionId']})
                except Exception: pass
            # the real flow: Yama swings at the foe, the foe's turn follows by itself (opening the fight a second time would leave two copies of the screen's code running)
            pg.evaluate("""()=>{const b=G.battle;for(const f of b.foes){f.hp=f.maxHp}b.turnQueue.remaining=[{id:'you',side:'ally'},...b.foes.map(f=>({id:f.id,side:'foe'}))];G.beginBattleTurns()}""")
            pg.locator('#dlg [data-command="attack"]').click(force=True); pg.wait_for_timeout(700)
            pg.evaluate(PROBE); pg.evaluate('window.__log=[]')
            if shots:
                cdp.on('Page.screencastFrame', onframe)
                cdp.send('Page.startScreencast', {'format': 'jpeg', 'quality': 75, 'maxWidth': 1344, 'maxHeight': 900, 'everyNthFrame': 1})
            pg.evaluate("()=>{window.__t0=performance.now();window.__w0=Date.now()}")
            pg.locator('#dlg .fig.foe.choose-target').first.click(force=True)
            pg.wait_for_function("window.__blow>0", timeout=30000)
            pg.wait_for_timeout(1400)
            if shots: cdp.send('Page.stopScreencast')
            d = pg.evaluate("()=>{const p=__p;window.__p=null;return {p,blow:window.__blow,w0:window.__w0,t0:window.__t0,you:G.battle&&G.battle.dmg&&G.battle.dmg.you,crew:G.battle&&G.battle.dmg&&G.battle.dmg.crew,hit:G.battle&&G.battle.dmg&&(G.battle.dmg.hitActor?.id||G.battle.dmg.targetActorId||(G.battle.dmg.you>0?'you':null))}}")
            for i, (ts, data) in enumerate(frames):
                ms = round(ts * 1000 - d['blow'])
                if -500 < ms < 900: open(f'{outdir}/f{i:04d}_{ms:+05d}.jpg', 'wb').write(base64.b64decode(data))
            seen = d['p']
            first = next((x for x in seen if x['number'] and x['w'] >= d['blow'] - 120), None)
            firstHurt = next((x for x in seen if x['hurt'] and x['w'] >= d['blow'] - 120), None)
            after = [x for x in seen if d['blow'] - 60 <= x['w'] <= d['blow'] + 500]
            row = {'rep': rep, 'late_number': first and first['w'] - d['blow'], 'late_hurt': firstHurt and firstHurt['w'] - d['blow'], 'hit': d['hit'], 'you': d['you'], 'crew': d['crew'],
                   'noYama': sum(1 for x in seen if not x['drawn'] and not x['covered']), 'unfitted': sum(1 for x in seen if not x['fitted'] and not x['covered']),
                   'max_frame': round(max([x['dt'] for x in after] or [0])), 'arenas_after_blow': len({x['arena'] for x in seen if d['blow'] - 60 <= x['w'] <= d['blow'] + 500}), 'errors': errs[:3]}
            drawn = next((x[1] for x in pg.evaluate('window.__log||[]') if x[1] >= d['blow'] - 120), None)
            row['drawn_number'] = drawn and drawn - d['blow']
            row['unfitted_at'] = [(x['w'] - d['blow'], x['arena'], x['held']) for x in seen if not x['fitted'] and not x['covered']]
            out.append(row); print(case, row, flush=True)
        json.dump(out, open(f'{outdir}/{case}.json', 'w'), ensure_ascii=False)
        c.close()
main()
