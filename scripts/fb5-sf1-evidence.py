#!/usr/bin/env python3
"""FB5-SF1 / SF2 evidence: plays REAL frontier-defence fights the way a player does and logs every sound request.

  python3 -m http.server 8961 --bind 127.0.0.1 &            # the same plain server the review copy uses (no cache headers, no Range)
  BASE=http://127.0.0.1:8961/index.html BROWSER=chromium|chrome|brave python3 scripts/fb5-sf1-evidence.py <outdir> [fights]

Player path (no state edits besides hiring a team + a cleared first breach, the same set-up as scripts/fb5-b1-evidence.py):
  fresh slot -> title -> slot 1 -> skip intro -> frontier walk screen (window.__frontierWalk, the gate itself is far from the spawn)
  -> WASD keys to the nearest monster -> the real "start fight" button -> the real battle buttons (attack, then click the monster) until the fight ends.
Logged: every HTMLMediaElement.play() of audio/voice/ + audio/sfx/ (name, ms, whether the promise resolved / rejected), every request for those files
(status), every console warning starting '[voice]', Yama's swings and the blows he took (hit-point drops), the monsters' turns.
Writes <outdir>/<browser>.json and prints a summary."""
import json, os, re, sys, time
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE = os.environ.get('BASE', 'http://127.0.0.1:8961/index.html')
BROWSER = os.environ.get('BROWSER', 'chromium')
OUT = Path(sys.argv[1] if len(sys.argv) > 1 else 'fb5-sf1-shots'); OUT.mkdir(parents=True, exist_ok=True)
FIGHTS = int(sys.argv[2]) if len(sys.argv) > 2 else 3
INIT = """(()=>{window.__au=[];const p=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){const u=this.src||'';
 if(!/audio\\/(voice|sfx)\\//.test(u))return p.apply(this,arguments);
 const rec={t:Math.round(performance.now()),src:u.split('/audio/')[1].split('?')[0]};window.__au.push(rec);
 let r;try{r=p.apply(this,arguments)}catch(e){rec.sync=String(e);throw e}
 if(r&&r.then)r.then(()=>{rec.ok=1},e=>{rec.rej=String(e)});return r}})()"""
WATCH = """()=>{window.__w={swings:0,hpDrops:0,foeTurns:0,hurtOnFoe:0};
 const cb=G.confirmBattleCommand.bind(G);G.confirmBattleCommand=function(a,...r){const res=cb(a,...r);if(res&&a==='atk')window.__w.swings++;if(res&&G.battle&&G.battle.dmg&&G.battle.dmg.foe>0)window.__w.hurtOnFoe++;return res};
 const et=G.runEnemyTurn.bind(G);G.runEnemyTurn=function(...r){const before=G.battle&&G.battle.youHp;const res=et(...r);if(res)window.__w.foeTurns++;if(res&&G.battle&&G.battle.youHp<before)window.__w.hpDrops++;return res}}"""

def click_label(pg, s):
    return pg.evaluate("""s=>{const b=[...document.querySelectorAll('.actor-segment,.orb-choice,.battle-choice,[data-execute],[data-act]')].find(e=>e.offsetParent&&e.textContent.trim().replace(/\\s+/g,' ').startsWith(s));if(b){b.click();return true}return false}""", s)

with sync_playwright() as p:
    if BROWSER == 'brave': b = p.chromium.launch(executable_path='/Applications/Brave Browser.app/Contents/MacOS/Brave Browser', headless=False)
    elif BROWSER == 'chrome': b = p.chromium.launch(channel='chrome', headless=False)
    else: b = p.chromium.launch()
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, is_mobile=True, has_touch=True)
    ctx.add_init_script(INIT)
    pg = ctx.new_page(); errs = []; reqs = []; warns = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: warns.append(m.text) if m.text.startswith('[voice]') else None)
    pg.on('response', lambda r: reqs.append((r.url.split('/audio/')[1].split('?')[0], r.status)) if re.search(r'/audio/(voice|sfx)/', r.url) else None)
    pg.goto(BASE); pg.wait_for_timeout(3000)
    try: pg.click('#enter-gate button', timeout=1500)
    except Exception: pass
    pg.wait_for_timeout(500); pg.click('#splash-skip'); pg.wait_for_timeout(2000)
    pg.click('#t-start'); pg.wait_for_timeout(1500); pg.click('text=SLOT 1'); pg.wait_for_timeout(2500)
    pg.click('#intro-skip'); pg.wait_for_timeout(1500)
    for _ in range(8):
        n = pg.evaluate("()=>{const ds=[...document.querySelectorAll('dialog[open]')];ds.forEach(d=>d.close());return ds.length}"); pg.wait_for_timeout(300)
        if not n: break
    pg.evaluate("()=>{G.coin=99999;G.food=50;G.zoneEvents.th={frontierBreach:'cleared'};for(const k of ['taan','plerng','kan'])G.hire(k);G.party.members=['taan','plerng','kan'];G.hp=G.hpMax;G.onChange()}"); pg.wait_for_timeout(500)
    pg.evaluate("()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close())")
    pg.evaluate(WATCH); pg.evaluate("()=>{window.__au.length=0}")
    fights = []
    for rnd in range(FIGHTS):
        au0 = len(pg.evaluate('()=>window.__au')); w0 = pg.evaluate('()=>({...window.__w})')
        # after a win the game itself puts the player back on the frontier walk screen; only the first round (or after a loss) opens it by hand
        for _ in range(10):
            if pg.evaluate("()=>!!document.querySelector('#frw-cv')"): break
            if not pg.evaluate("()=>!!G.battle"): pg.evaluate("()=>window.__frontierWalk()")
            pg.wait_for_timeout(1000)
        pg.wait_for_timeout(500)
        got = False
        for i in range(160):
            info = pg.evaluate("""async()=>{const m=await import('./src/frontier.js');const s=m.frontierSession('th');const fab=document.getElementById('frw-fab');return {P:[s.player.x,s.player.y],E:s.enemies.map(e=>[e.id,e.x,e.y]),fab:fab&&!fab.hidden}}""")
            if info['fab']: got = True; break
            if info['E']:
                e = min(info['E'], key=lambda e: (e[1] - info['P'][0]) ** 2 + (e[2] - info['P'][1]) ** 2)
                dx, dy = e[1] - info['P'][0], e[2] - info['P'][1]
                k = ('d' if dx > 0 else 'a') if abs(dx) * 1.8 > abs(dy) else ('s' if dy > 0 else 'w')
                pg.keyboard.down(k); pg.wait_for_timeout(120); pg.keyboard.up(k)
            else: pg.wait_for_timeout(300)
        if not got: print('no monster reached'); break
        pg.click('#frw-fab'); pg.wait_for_timeout(3500)
        foes = pg.evaluate("()=>G.battle?G.battle.foes.map(f=>f.sp):[]"); result = None
        t_end = time.time() + 180      # a fight may take a while on a busy machine
        while time.time() < t_end:
            st = pg.evaluate("()=>({side:G.currentBattleTurn?.()?.side,busy:!!G.battle?.commandBusy,over:G.battle?.over,dash:!!document.querySelector('.battle-dashing'),seg:!!document.querySelector('.actor-segment'),has:!!G.battle})")
            if st['over'] or not st['has']: result = st['over']; break
            if st['side'] == 'ally' and not st['busy'] and not st['dash'] and st['seg']:
                click_label(pg, 'โจมตี'); pg.wait_for_timeout(300)
                pg.evaluate("()=>{document.querySelector('.cam-world [data-foe-id], .fig.foe')?.click()}")
                pg.wait_for_timeout(2500)
            else: pg.wait_for_timeout(500)
        pg.wait_for_timeout(3500)
        au = pg.evaluate('()=>window.__au')[au0:]; w1 = pg.evaluate('()=>({...window.__w})')
        w = {k: w1[k] - w0[k] for k in w1}
        cnt = lambda pre: len([a for a in au if a['src'].startswith(pre)])
        fights.append({'foes': foes, 'result': result, 'yama_swings': w['swings'], 'yama_attack_voices': cnt('voice/yama-th-attack') + cnt('voice/yama-en-attack'),
                       'blows_on_yama': w['hpDrops'], 'yama_hurt_voices': cnt('voice/yama-th-hurt') + cnt('voice/yama-en-hurt'),
                       'foe_turns': w['foeTurns'], 'foe_attack_sounds': cnt('sfx/foe-') - len([a for a in au if re.search(r'sfx/foe-\w+-hurt', a['src'])]),
                       'blows_on_foes': w['hurtOnFoe'], 'foe_hurt_sounds': len([a for a in au if re.search(r'sfx/foe-\w+-hurt', a['src'])]), 'plays': au})
        pg.evaluate("()=>{G.hp=G.hpMax}")
        for _ in range(12):
            if not pg.evaluate("()=>!!G.battle"): break
            pg.evaluate("()=>{const b=[...document.querySelectorAll('dialog[open] button')].find(x=>x.offsetParent&&/(จบ|ปิด|ต่อ|กลับ)/.test(x.textContent));b&&b.click()}"); pg.wait_for_timeout(700)
        for _ in range(6):
            pg.evaluate("()=>{const b=[...document.querySelectorAll('dialog[open] button')].find(x=>x.offsetParent&&/(จบ|ปิด|ต่อ|กลับ)/.test(x.textContent));b&&b.click()}"); pg.wait_for_timeout(700)
    rejected = [a for f in fights for a in f['plays'] if 'rej' in a or 'sync' in a]
    out = {'browser': BROWSER, 'fights': fights, 'requests': reqs, 'voice_warnings': warns, 'page_errors': errs, 'rejected_plays': rejected,
           'bad_requests': [r for r in reqs if r[1] >= 400]}
    (OUT / f'{BROWSER}.json').write_text(json.dumps(out, ensure_ascii=False, indent=1))
    print(f'== {BROWSER}')
    for i, f in enumerate(fights):
        print(f"fight {i + 1}: foes {f['foes']} result {f['result']} | Yama swings {f['yama_swings']} -> attack voices {f['yama_attack_voices']} | blows on Yama {f['blows_on_yama']} -> hurt voices {f['yama_hurt_voices']} | foe turns {f['foe_turns']} -> foe attack sounds {f['foe_attack_sounds']} | blows on foes {f['blows_on_foes']} -> foe hurt sounds {f['foe_hurt_sounds']}")
    print('rejected plays:', len(rejected), '| bad requests:', out['bad_requests'], '| [voice] warnings:', warns, '| page errors:', errs)
    b.close()
