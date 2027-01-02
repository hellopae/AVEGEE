"""FX2: watch every frame of a real fight move in a headless Brave, and time the blow.
  python3 fx2-frames.py <port> <outdir> <case> [move]
    case: small (zone mob, one charge kills) | boss (zone 1 boss) | finale (border boss story, the fire charge)
    move: flameCharge (default) | atk (Yama's plain blow) | crew (a team-mate's plain blow) | enemy (atk, with the enemies next in the turn order)
  Env: SHOTS=0 no screenshots · TRACE=1 main-thread time at the blow · CPU=<throttle rate> · REDUCED=1 · W H DPR · WAIT=ms

Per frame it looks at the arena that is ON TOP (the held one during a repaint, else the only one) and counts
  noYama   - Yama's figure has nothing drawn (no picture, no pose canvas, no sword canvas)
  unfitted - the figures are not placed yet (their ground shadows are dark blocks then)
Both must be 0. `layers` = how many different fight-light and weather canvases the arena on top has had: 1 of each - a repaint that
builds a new one makes the light of the scene jump. Frames under the action card or the story comic are not counted (the arena cannot be seen)."""
import base64, json, os, re, subprocess, sys, tempfile, time
from playwright.sync_api import sync_playwright

here = os.path.dirname(os.path.abspath(__file__))
BRAVE = '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser'
SETUP = open(os.path.join(here, 'bench.py')).read().split('SETUP="""')[1].split('"""')[0]

def ui(route):
    r = route.fetch()
    body = r.text().replace('dash.hit = true; phaseAt = Date.now();', "dash.hit = true; console.timeStamp('FX2HIT'); window.__hit=performance.now(); phaseAt = Date.now();")
    route.fulfill(response=r, body=body + '\nexport const bench={openFrontierWalk,openDungeon,startPlay,refresh,openStation,openBattle,openTrial};')

INIT = "localStorage.setItem('avegee.lang','th');localStorage.setItem('avegee.graphics','high');"

CASE = {
 'small': """async()=>{await zone('asia');stations();G.bossGuides={version:2,zones:{asia:{won:true,following:true,farewell:false}}}
    const ga=G.guardActive;G.guardActive=()=>false;G.mobs.push({id:900,kind:0,x:G.player.x,y:G.player.y});const b=G.startMobBattle(G.mobs.length-1);G.guardActive=ga
    if(!b)return 'battle refused';u.openBattle();return 'ok'}""",
 'boss': """async()=>{await zone('th');const br=G.bossReady;G.bossReady=()=>true;G.bossCleared.th=false;const b=G.startZoneBoss();G.bossReady=br;if(!b)return 'boss refused';b.prepStarted=true;u.openBattle();return 'ok'}""",
}
CASE['finale'] = CASE['boss']

PROBE = """()=>{window.__p=[];window.__hit=0;window.__fire=new Set();window.__sky=new Set();const D=document.querySelector('#dlg');let last=performance.now()
  const shown=e=>{if(!e)return false;const s=getComputedStyle(e);return s.visibility!=='hidden'&&s.display!=='none'&&+s.opacity>.05}
  const look=()=>{const a=D.querySelector(':scope > .repaint-hold')||D.querySelector(':scope > .combat-arena');if(!a)return null
    const you=a.querySelector('.fig.you');if(!you)return null
    const img=you.querySelector(':scope > img:not(.fx)'),pose=you.querySelector(':scope > canvas.combat-pose-atlas')
    const drawn=(shown(img)&&img.complete&&img.naturalWidth>0)||(pose&&shown(pose)&&you.dataset.poseFrame!=null)||
      [...you.querySelectorAll(':scope > canvas[class*=sword], :scope > [class*=sword] canvas')].some(shown)
    for(const e of a.querySelectorAll(':scope > .cam-world > .bl-fire, :scope > .cam-world > .scene-atmosphere:not(.scene-atmosphere-ground)'))
      (e.classList.contains('bl-fire')?window.__fire:window.__sky).add(e)
    return {drawn:!!drawn,fitted:!!a.dataset.formation,held:a.classList.contains('repaint-hold'),
      covered:!!D.querySelector('.action-cutscene, .story-battle-overlay'),arena:a.__n||(a.__n=Math.random().toString(36).slice(2,6))}}
  const tick=()=>{if(!window.__p)return;const t=performance.now(),x=look();if(x)__p.push({t,w:Date.now(),dt:t-last,...x});last=t;requestAnimationFrame(tick)}
  requestAnimationFrame(tick)}"""

def main():
    port, outdir, case = sys.argv[1:4]
    move = sys.argv[4] if len(sys.argv) > 4 else 'flameCharge'
    os.makedirs(outdir, exist_ok=True)
    W, H, DPR = int(os.environ.get('W', 1792)), int(os.environ.get('H', 976)), float(os.environ.get('DPR', 2))
    reduced = bool(os.environ.get('REDUCED'))
    with sync_playwright() as pw, tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as prof:
        c = pw.chromium.launch_persistent_context(prof, executable_path=BRAVE, headless=True, viewport={'width': W, 'height': H}, device_scale_factor=DPR,
            args=['--mute-audio', '--no-first-run', '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'], reduced_motion='reduce' if reduced else 'no-preference')
        pg = c.pages[0] if c.pages else c.new_page()
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        pg.on('console', lambda m: m.type == 'error' and errs.append(m.text[:300]))
        pg.route(re.compile(r'/src/ui\.js'), ui)
        pg.add_init_script(INIT)
        pg.goto(f'http://127.0.0.1:{port}/?blockout=1', wait_until='domcontentloaded')
        pg.wait_for_function("window.G&&document.documentElement.dataset.bootReady==='true'&&(!document.querySelector('#enter-gate').hidden||document.querySelector('#splash').hidden)", timeout=240000)
        if pg.locator('#enter-button').is_visible():
            pg.locator('#enter-button').click()
        pg.locator('#t-start').wait_for(timeout=120000)
        pg.evaluate("()=>{window.__keep=[G.onChange,G.save]}")
        pg.evaluate(SETUP)
        pg.evaluate("()=>{[G.onChange,G.save]=window.__keep}")   # the game's own repaint and save, as in real play
        pg.wait_for_timeout(1500)
        r = pg.evaluate(CASE[case])
        if r != 'ok':
            raise SystemExit(r)
        pg.wait_for_function("document.querySelector('#dlg .combat-arena')&&!document.querySelector('#dlg').classList.contains('battle-staging')", timeout=60000)
        pg.wait_for_timeout(4000)
        pg.evaluate("""([move,kind])=>{G.abilities.flameCharge=true;G.mp=G.mpMax;const b=G.battle;b.actorId='you'
            for(const f of b.foes){ if(move!=='flameCharge')f.hp=f.maxHp; else if(kind==='small')f.hp=Math.min(f.hp,52) }
            if(move==='enemy'){b.turnQueue.remaining=[{id:'you',side:'ally'},...b.foes.map(f=>({id:f.id,side:'foe'}))];G.beginBattleTurns()}
            window.__you=b.youHp }""", [move, case])

        frames, trace, done = [], [], []
        cdp = c.new_cdp_session(pg)
        if os.environ.get('CPU'):
            cdp.send('Emulation.setCPUThrottlingRate', {'rate': float(os.environ['CPU'])})
        shots = os.environ.get('SHOTS', '1') != '0'

        def onframe(e):
            frames.append((e['metadata']['timestamp'], e['data']))
            try:
                cdp.send('Page.screencastFrameAck', {'sessionId': e['sessionId']})
            except Exception:
                pass

        def record():
            if os.environ.get('TRACE'):
                cdp.on('Tracing.dataCollected', lambda e: trace.extend(e['value']))
                cdp.on('Tracing.tracingComplete', lambda e: done.append(1))
                cdp.send('Tracing.start', {'transferMode': 'ReportEvents', 'traceConfig': {'includedCategories': ['toplevel', 'devtools.timeline', 'blink.console', '__metadata']}})
            pg.evaluate(PROBE)
            if shots:
                cdp.on('Page.screencastFrame', onframe)
                cdp.send('Page.startScreencast', {'format': 'jpeg', 'quality': 75, 'maxWidth': 1344, 'maxHeight': 900, 'everyNthFrame': 1})
            pg.evaluate("()=>{window.__t0=performance.now();window.__w0=Date.now()}")

        if case == 'finale':
            # the story of the border boss: the comic stops after its third page and the charge is played inside the fight
            pg.evaluate("()=>{const b=G.battle;const boss=b.foes.find(f=>f.boss)||b.foes[0];b.storyInterlude='th';b.finaleMove='flameCharge';b.breachFinale='ready';b.actorId='you';b.selectedFoeId=boss.id;u.openBattle()}")
            pg.wait_for_selector('#dlg .story-battle-overlay', timeout=20000)
            record()
            for _ in range(14):
                if pg.evaluate("()=>!!window.__hit"):
                    break
                pg.evaluate("""()=>{const o=document.querySelector('#dlg .story-battle-overlay');if(!o)return
                    const b=[...o.querySelectorAll('button')].find(x=>!x.disabled&&/next|ถัดไป|ต่อ|▶/i.test(x.className+' '+x.textContent)&&!/skip|ข้าม/i.test(x.className+' '+x.textContent))
                    ;(b||o.querySelector('.story-comic, .story-page, img')||o).click()}""")
                pg.wait_for_timeout(700)
            pg.wait_for_timeout(int(os.environ.get('WAIT', 3500)))
        else:
            if move == 'flameCharge':
                pg.locator('#dlg [data-command="power"]').click(force=True); pg.wait_for_timeout(500)
                pg.locator('#dlg [data-act="flameCharge"]').click(force=True); pg.wait_for_timeout(700)
            else:
                if move == 'crew':
                    who = pg.evaluate("()=>{const c=G.battleActors().find(a=>a.k==='guide'||a.k==='dam'||a.k==='taan');if(!c)return null;G.selectBattleActor(c.id);u.openBattle();return c.k}")
                    if not who:
                        raise SystemExit('no team-mate who strikes up close')
                    pg.wait_for_timeout(1800)
                pg.wait_for_timeout(300)
                pg.locator('#dlg [data-command="attack"]').click(force=True); pg.wait_for_timeout(700)
            record()
            pg.locator('#dlg .fig.foe.choose-target').first.click(force=True)
            pg.wait_for_timeout(int(os.environ.get('WAIT', 6500)))

        if shots:
            cdp.send('Page.stopScreencast')
        if os.environ.get('TRACE'):
            cdp.send('Tracing.end')
            for _ in range(200):
                if done:
                    break
                pg.wait_for_timeout(100)
        data = pg.evaluate("()=>{const p=__p;window.__p=null;return {p,layers:[window.__fire.size,window.__sky.size],hitAt:window.__hit,t0:window.__t0,w0:window.__w0,youLost:G.battle?window.__you-G.battle.youHp:null,mp:G.mp,foes:G.battle&&G.battle.foes.map(f=>[f.who,f.hp,f.maxHp]),over:G.battle&&G.battle.over}}")
        w0 = data['w0'] / 1000
        for i, (ts, d) in enumerate(frames):
            ms = round((ts - w0) * 1000)
            open(f'{outdir}/f{i:04d}_{ms}.jpg', 'wb').write(base64.b64decode(d))
        seen = [x for x in data['p'] if not x['covered']]
        bad = {'noYama': [round(x['t'] - data['t0']) for x in seen if not x['drawn']], 'unfitted': [round(x['t'] - data['t0']) for x in seen if not x['fitted']]}
        data.update(bad=bad, errors=errs)
        json.dump(data, open(f'{outdir}/data.json', 'w'), ensure_ascii=False)
        hit = round(data['hitAt'] - data['t0']) if data['hitAt'] else None
        print(f"CHECK {case} {move} frames {len(seen)} noYama {len(bad['noYama'])} {bad['noYama'][:8]} unfitted {len(bad['unfitted'])} {bad['unfitted'][:8]} layers fire={data['layers'][0]} weather={data['layers'][1]} hit_ms {hit} held_frames {sum(x['held'] for x in seen)} yama_lost {data['youLost']} foes {data['foes']} errors {errs[:3]}")
        if os.environ.get('TRACE'):
            marks = [e for e in trace if e.get('name') == 'TimeStamp' and e.get('args', {}).get('data', {}).get('message') == 'FX2HIT']
            if not marks:
                print('RESULT no hit mark')
            else:
                h = marks[0]
                pid, tid, t = h['pid'], h['tid'], h['ts']
                tasks = [e for e in trace if e.get('pid') == pid and e.get('tid') == tid and e.get('ph') == 'X' and e.get('name') in ('RunTask', 'ThreadControllerImpl::RunTask')]
                own = [e['dur'] / 1000 for e in tasks if e['ts'] <= t <= e['ts'] + e.get('dur', 0)]
                near = [e['dur'] / 1000 for e in tasks if t - 1000 <= e['ts'] <= t + 400000]
                busy = sum(max(0, min(e['ts'] + e['dur'], t + 300000) - max(e['ts'], t)) for e in tasks if e.get('dur')) / 1000
                gaps = [x['dt'] for x in data['p'] if -5 <= x['t'] - data['hitAt'] <= 400]
                arenas = len({x['arena'] for x in data['p'] if -40 <= x['t'] - data['hitAt'] <= 400}) - 1
                limit = subprocess.run(['pmset', '-g', 'therm'], capture_output=True, text=True).stdout.split('CPU_Speed_Limit')[1].split()[1]
                print('RESULT task_at_hit %.1f longest_0_400ms %.1f busy_300ms %.1f max_frame %.1f rebuilds %d cpu_limit %s' % (max(own or [0]), max(near + own + [0]), busy, max(gaps or [0]), arenas, limit))
        c.close()

main()
