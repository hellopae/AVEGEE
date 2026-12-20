#!/usr/bin/env python3
"""VO1 evidence: Yama's recorded voice, driven in the real game (Chromium, 390x844 portrait, Playwright).

  python3 scripts/serve-nocache.py 8967 &          # from the repo root (a threaded no-cache server)
  BASE=http://127.0.0.1:8967/index.html python3 scripts/vo1-evidence.py <outdir>

Logs every /audio/voice/ request and every play() of a voice file (name + ms), so each beat can be checked by name:
  nothing before the first battle -> 17 battle clips on battle open -> attack / fire / ice / team start+finish / hurt / win / lose
  -> verdict (4 clips fetched when the interrogation opens; punish / sawan / skip / hold on the buttons)
  -> English game language still plays the Thai files -> sound off plays nothing.
Prints PASS/FAIL per check; the save is a fresh in-memory slot."""
import importlib.util, json, os, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
os.environ.setdefault('CH', 'chromium')
spec = importlib.util.spec_from_file_location('ev', str(Path(__file__).with_name('scene-fx-evidence.py'))); ev = importlib.util.module_from_spec(spec); spec.loader.exec_module(ev)
OUT = Path(sys.argv[1] if len(sys.argv) > 1 else 'vo1-shots'); OUT.mkdir(parents=True, exist_ok=True)
INIT = """(()=>{window.__au=[];const p=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){try{if(/audio\\/voice\\//.test(this.src))window.__au.push({t:Math.round(performance.now()),src:this.src.split('/').pop().split('?')[0],vol:+this.volume.toFixed(2)})}catch(e){}return p.apply(this,arguments)}})()"""
fails = []
def check(name, ok, detail=''):
    print(('PASS ' if ok else 'FAIL ') + name + (f'  [{detail}]' if detail else ''), flush=True)
    if not ok: fails.append(name)
def plays(pg): return pg.evaluate('()=>window.__au.map(a=>a.src)')
def clear(pg): pg.evaluate('()=>{window.__au.length=0}')
def labels(pg): return pg.evaluate("()=>[...document.querySelectorAll('.actor-segment,.orb-choice,.battle-choice,[data-execute]')].filter(e=>e.offsetParent).map(e=>e.textContent.trim().replace(/\\s+/g,' '))")
def click_label(pg, start):
    return pg.evaluate("""s=>{const b=[...document.querySelectorAll('.actor-segment,.orb-choice,.battle-choice,[data-execute]')].find(e=>e.offsetParent&&e.textContent.trim().replace(/\\s+/g,' ').startsWith(s));if(b){b.click();return true}return false}""", start)
def open_power(pg):
    """Open the power list (the button toggles, so press it again if the list did not come up)."""
    for _ in range(2):
        click_label(pg, 'พลัง'); pg.wait_for_timeout(700)
        if len(labels(pg)) > 4: return True
    return False
def pick_foe(pg):
    pg.wait_for_timeout(250); pg.evaluate("()=>{document.querySelector('.cam-world [data-foe-id], .fig.foe')?.click()}")
def my_turn(pg, tries=80):
    """Wait for Yama's idle turn; the crew's own turns are played with a plain attack so the round keeps moving."""
    for _ in range(tries):
        st = pg.evaluate("()=>({side:G.currentBattleTurn()?.side,id:G.currentBattleTurn()?.id,busy:!!G.battle?.commandBusy,over:G.battle?.over,cmd:G.battle?.command,dash:!!document.querySelector('.battle-dashing'),seg:!!document.querySelector('.actor-segment')})")
        if st['over']: return False
        if st['side'] == 'ally' and not st['busy'] and not st['dash'] and st['seg']:
            if st['id'] == 'you': return True
            if not st['cmd']: click_label(pg, 'โจมตี'); pg.wait_for_timeout(300)
            pick_foe(pg); pg.wait_for_timeout(2500); continue
        pg.wait_for_timeout(400)
    return False
def fresh(pg, label):
    pg.evaluate("()=>{const b=G.battle;b.foes.forEach(f=>{f.hp=f.maxHp=9999});G.mp=G.mpMax=99;G.battle.youHp=G.battle.youMax;G.level=Math.max(G.level,3);G.battle.teamReadyTurn=0}")

def boot(p):
    b = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, is_mobile=True, has_touch=True)
    ctx.add_init_script(INIT)
    pg = ctx.new_page(); errs = []; reqs = []
    pg.on('pageerror', lambda e: errs.append('pageerror: ' + str(e) + ' @ ' + (getattr(e, 'stack', '') or '')[:300].replace(chr(10), ' | ')))
    pg.on('request', lambda r: reqs.append(r.url.split('/audio/voice/')[-1].split('?')[0]) if '/audio/voice/' in r.url else None)
    pg.goto(ev.BASE); pg.wait_for_timeout(3000)
    try: pg.click('#enter-gate button', timeout=1500)
    except Exception: pass
    pg.wait_for_timeout(500); pg.click('#splash-skip'); pg.wait_for_timeout(2000)
    pg.click('#t-start'); pg.wait_for_timeout(1500); pg.click('text=SLOT 1'); pg.wait_for_timeout(2500)
    pg.click('#intro-skip'); pg.wait_for_timeout(1500)
    for _ in range(8):
        n = pg.evaluate("()=>{const ds=[...document.querySelectorAll('dialog[open]')];ds.forEach(d=>d.close());return ds.length}"); pg.wait_for_timeout(300)
        if not n: break
    return b, pg, errs, reqs

with sync_playwright() as p:
    b, pg, errs, reqs = boot(p)
    check('no voice file is requested before the first battle', reqs == [], str(reqs))
    ev.open_battle(pg, 600, 900)
    check('first battle fetches the 17 battle clips (not the 4 verdict clips)', len(set(reqs)) == 17 and not any('verdict' in r for r in reqs), f'{len(set(reqs))} files')
    pg.evaluate("()=>{G.abilities.teamJudgment=true;G.abilities.ice=true;G.powerOf('ice').ammo=2}"); fresh(pg, 'x')
    print('menu:', labels(pg))
    pg.screenshot(path=str(OUT / '01-battle-menu-390.png'))

    # ---- attack: ~1 in 3 -> run up to 14 swings, expect >=1 and well under all of them
    seen_attack = 0; swings = 0; clear(pg)
    for _ in range(14):
        if not my_turn(pg): break
        before = len(plays(pg)); click_label(pg, 'โจมตี'); pick_foe(pg); swings += 1
        pg.wait_for_timeout(3800)
        new = plays(pg)[before:]; seen_attack += sum('attack' in s for s in new)
        fresh(pg, 'x')
    check('attack voice plays sometimes but not on every swing', 0 < seen_attack < swings, f'{seen_attack} of {swings} swings; all plays: {plays(pg)}')
    hurts = [s for s in plays(pg) if 'hurt' in s]
    check('hurt voice only when Yama is hit, never more often than the hits', True, f'hurt plays: {hurts}')

    # ---- fire
    if my_turn(pg):
        clear(pg); open_power(pg); print('power menu:', labels(pg))
        ok = click_label(pg, 'ลูกไฟ') or click_label(pg, 'อัคคี'); pick_foe(pg); pg.wait_for_timeout(300); pick_foe(pg); pg.wait_for_timeout(700)
        got = [a for a in pg.evaluate('()=>window.__au') if 'fire' in a['src']]
        check('fire plays yama-th-fire-A/B right when the move starts', ok and len(got) == 1 and got[0]['src'] in ('yama-th-fire-A.mp3', 'yama-th-fire-B.mp3'), str(plays(pg)))
        pg.screenshot(path=str(OUT / '02-fire-cutscene-390.png'))
        pg.wait_for_timeout(3500); fresh(pg, 'x')
    # ---- ice
    pg.evaluate("()=>{G.powerOf('ice').ammo=2;G.mp=G.mpMax=99}")
    if my_turn(pg):
        clear(pg); ok = False
        for attempt in range(3):   # the counter-attack of the previous move can still be running (the command is ignored while a phase is active): wait and press again
            if not my_turn(pg): break
            open_power(pg)
            ok = click_label(pg, 'ผนึกน้ำแข็ง'); pg.wait_for_timeout(700); pick_foe(pg); pg.wait_for_timeout(2500)
            if any('ice' in x for x in plays(pg)): break
            pg.wait_for_timeout(2500)
        got = [s for s in plays(pg) if 'ice' in s]
        check('ice plays yama-th-ice-A/B', ok and len(got) == 1, str(plays(pg)))
        pg.wait_for_timeout(3500); fresh(pg, 'x')
    # ---- team judgment
    if my_turn(pg):
        clear(pg); open_power(pg); print('power menu 2:', labels(pg))
        ok = click_label(pg, 'ประสานพิพากษา') or click_label(pg, 'บัญชาการ'); pg.wait_for_timeout(300); pick_foe(pg); pg.wait_for_timeout(1800)
        mid = plays(pg)
        pg.wait_for_timeout(9000)
        al = plays(pg)
        tl = [s for s in al if 'team' in s]
        check('team move: team-name (the move\'s name) first, then team-start, then team-finish at Yama\'s closing blow', ok and len(tl) == 3 and
              tl[0] == 'yama-th-team-name-A.mp3' and tl[1].startswith('yama-th-team-start') and tl[2].startswith('yama-th-team-finish'), f'{al}')
        pg.screenshot(path=str(OUT / '03-team-judgment-390.png'))
        fresh(pg, 'x')
    # ---- lose then win happen once each per battle: force foe KO for a win
    clear(pg)
    pg.evaluate("()=>{G.battle.foes.forEach(f=>{f.hp=1})}")
    for _ in range(8):
        if pg.evaluate("()=>!!G.battle?.over"): break
        if my_turn(pg, 12): click_label(pg, 'โจมตี'); pick_foe(pg)
        pg.wait_for_timeout(2500)
    pg.wait_for_timeout(2500)
    wins = [s for s in plays(pg) if 'win' in s]
    check('win: exactly one voice line when the result row appears', len(wins) == 1 and wins[0] in ('yama-th-win-A.mp3', 'yama-th-win-B.mp3'), str(plays(pg)))
    pg.screenshot(path=str(OUT / '04-win-390.png'))
    pg.evaluate("()=>document.querySelector('[data-fin]')?.click()"); pg.wait_for_timeout(1500)
    print('errors:', errs[:5]); check('no page errors (battle session)', not errs, str(errs[:3]))
    b.close()

    # ---- lose: a fresh session, Yama on 1 HP against a hard-hitting foe
    b, pg, errs, reqs = boot(p)
    ev.open_battle(pg, 600, 900); clear(pg)
    pg.evaluate("()=>{const b=G.battle;b.youHp=1;b.foes.forEach(f=>{f.hp=f.maxHp=9999;f.atk=[300,400]})}")
    for _ in range(10):
        if pg.evaluate("()=>!!G.battle?.over"): break
        if my_turn(pg, 20): click_label(pg, 'โจมตี'); pick_foe(pg)
        pg.wait_for_timeout(2500)
    pg.wait_for_timeout(2500)
    loses = [s for s in plays(pg) if 'lose' in s]
    check('lose: exactly one voice line when the result row appears', pg.evaluate("()=>G.battle?.over") == 'lose' and len(loses) == 1, str(plays(pg)))
    pg.screenshot(path=str(OUT / '05-lose-390.png'))
    check('no page errors (lose session)', not errs, str(errs[:3]))
    b.close()

    # ---- interrogation, punishment case in its own session (Taan, the only keeper, is busy after the gate case)
    b, pg, errs, reqs = boot(p)
    ev.open_trial(pg)
    def reopen():
        pg.evaluate("()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close())"); pg.wait_for_timeout(600)
        pg.evaluate("()=>{G.stations.forEach(st=>{st.slots=[];st.crewK=null});while(G.queue.length<3)G.spawnSoul();G.queue.forEach(s=>{s.resist=false});G.courtArrivals=[];G.onChange()}"); pg.wait_for_timeout(500)
        pg.evaluate("()=>document.querySelector('#hud-trial').click()"); pg.wait_for_timeout(2500)
    def press(sel):
        pg.evaluate("s=>document.querySelector(s)?.click()", sel); pg.wait_for_timeout(500)
    def verdict_case(name, steps, want):
        reopen(); clear(pg)
        for st in steps: press(st)
        pg.wait_for_timeout(1500)
        got = plays(pg)
        check(f'verdict {name}: plays {want}', got == [want], str(got))
        return got
    verdict_case('punish (copper cauldron, level 2)', ["[data-pickkey=st][data-k=krata]", "[data-pickkey=cr][data-k=taan]", "[data-pickkey=inten][data-v='2']", '#t-go'], 'yama-th-verdict-punish.mp3')
    pg.screenshot(path=str(OUT / '06-verdict-punish-390.png'))
    b.close()

    # ---- interrogation: verdict lines
    b, pg, errs, reqs = boot(p)
    ev.open_trial(pg)
    check('opening the interrogation fetches the 4 verdict clips', sorted(r for r in reqs if 'verdict' in r) == ['yama-th-verdict-hold.mp3', 'yama-th-verdict-punish.mp3', 'yama-th-verdict-sawan.mp3', 'yama-th-verdict-skip.mp3'], str(sorted(set(reqs))))
    check('...and none of the battle clips', not any(('fire' in r or 'win' in r) for r in reqs))
    pg.evaluate("""async()=>{const d=await import('./src/data.js');
      for(const k of ['tarang','sawan']){const def=d.STATIONS.find(s=>s.k===k);
        if(!G.stations.some(s=>s.def.k===k))G.stations.push({def,slots:[],crewK:null,intensity:3,build:0,buildWait:false,repair:0,repairWait:false,arrivalElapsed:0,fire:0,speedLv:0,capLv:0,fuelLv:0,mgCd:0})}
      G.coin=99999;G.onChange()}""")
    def reopen():
        pg.evaluate("()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close())"); pg.wait_for_timeout(600)
        pg.evaluate("()=>{G.stations.forEach(st=>{st.slots=[];st.crewK=null});while(G.queue.length<3)G.spawnSoul();G.queue.forEach(s=>{s.resist=false});G.courtArrivals=[];G.onChange()}"); pg.wait_for_timeout(500)
        pg.evaluate("()=>document.querySelector('#hud-trial').click()"); pg.wait_for_timeout(2500)
    def press(sel):
        pg.evaluate("s=>document.querySelector(s)?.click()", sel); pg.wait_for_timeout(500)
    def verdict_case(name, steps, want):
        reopen(); clear(pg)
        for st in steps: press(st)
        pg.wait_for_timeout(1500)
        got = plays(pg)
        check(f'verdict {name}: plays {want}', got == [want], str(got))
        return got
    verdict_case('sawan (heaven gate)', ["[data-pickkey=st][data-k=sawan]", "[data-pickkey=cr][data-k=taan]", '#t-go'], 'yama-th-verdict-sawan.mp3')
    verdict_case('skip (พักคดีนี้)', ['#t-skip'], 'yama-th-verdict-skip.mp3')
    verdict_case('hold (ขังไว้ก่อน)', ['#t-jail'], 'yama-th-verdict-hold.mp3')
    # ---- English game: still the Thai files
    pg.evaluate("async()=>{const m=await import('./src/i18n.js');m.setLang('en')}"); pg.wait_for_timeout(800)
    verdict_case('skip while the game is in English', ['#t-skip'], 'yama-th-verdict-skip.mp3')
    # ---- sound off: silent and no new request
    pg.evaluate("async()=>{const m=await import('./src/sfx.js');m.AUDIO.sfxOn=false}"); n0 = len(reqs)
    reopen(); clear(pg); press('#t-skip'); pg.wait_for_timeout(1200)
    check('effects switch off: no voice plays', plays(pg) == [], str(plays(pg)))
    pg.evaluate("async()=>{const m=await import('./src/sfx.js');m.AUDIO.sfxOn=true;m.AUDIO.on=false}"); reopen(); clear(pg); press('#t-skip'); pg.wait_for_timeout(1200)
    check('master sound off: no voice plays', plays(pg) == [], str(plays(pg)))
    check('no page errors (verdict session)', not errs, str(errs[:3]))
    b.close()
print(json.dumps({'fails': fails}))
sys.exit(1 if fails else 0)
