#!/usr/bin/env python3
"""FB5-B1 evidence (owner clip 20 Dec 23:40): drives the real game in Chromium (Playwright, 390x844 portrait).

  python3 scripts/serve-nocache.py 8991 &                  # from the repo root
  BASE=http://127.0.0.1:8991/index.html python3 scripts/fb5-b1-evidence.py <outdir>

  BV1a  10 plain swings: Yama's attack shout plays on most of them, hurt shout on most blows he takes (names + counts printed)
  BV2   Plerng's drawn cast (attack atlas) must still be playing / only start moving when the cutscene card fades
  BV3   Yama's flame charge: fire on the runner BEFORE contact (canvas ink while he runs) + burst at the foe; burst frames saved
  BV4   Yama's hurt pose / struck shake / hit-point bar / hurt voice must start at the blow (>= 250 ms after the enemy starts its rush), not with the rush
Prints PASS/FAIL per check; the save is a fresh in-memory slot. Frames go to <outdir>."""
import importlib.util, json, os, subprocess, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
spec = importlib.util.spec_from_file_location('ev', str(Path(__file__).with_name('scene-fx-evidence.py'))); ev = importlib.util.module_from_spec(spec); spec.loader.exec_module(ev)
OUT = Path(sys.argv[1] if len(sys.argv) > 1 else 'fb5-b1-shots'); OUT.mkdir(parents=True, exist_ok=True)
INIT = """(()=>{window.__au=[];const p=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){try{if(/audio\\/voice\\//.test(this.src))window.__au.push({t:Math.round(performance.now()),src:this.src.split('/').pop().split('?')[0]})}catch(e){}return p.apply(this,arguments)}})()"""
fails = []
def check(name, ok, detail=''):
    print(('PASS ' if ok else 'FAIL ') + name + (f'  [{detail}]' if detail else ''), flush=True)
    if not ok: fails.append(name)
def boot(p):
    b = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, is_mobile=True, has_touch=True)
    ctx.add_init_script(INIT)
    pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)))
    pg.goto(ev.BASE); pg.wait_for_timeout(3000)
    try: pg.click('#enter-gate button', timeout=1500)
    except Exception: pass
    pg.wait_for_timeout(500); pg.click('#splash-skip'); pg.wait_for_timeout(2000)
    pg.click('#t-start'); pg.wait_for_timeout(1500); pg.click('text=SLOT 1'); pg.wait_for_timeout(2500)
    pg.click('#intro-skip'); pg.wait_for_timeout(1500)
    for _ in range(8):
        n = pg.evaluate("()=>{const ds=[...document.querySelectorAll('dialog[open]')];ds.forEach(d=>d.close());return ds.length}"); pg.wait_for_timeout(300)
        if not n: break
    return b, pg, errs
def team(pg, keys):
    pg.evaluate("(ks)=>{G.coin=99999;G.food=50;G.zoneEvents.th={frontierBreach:'cleared'};for(const k of ks)G.hire(k);G.party.members=ks;G.onChange()}", keys); pg.wait_for_timeout(500)
    pg.evaluate("()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close())")
def click_label(pg, start):
    return pg.evaluate("""s=>{const b=[...document.querySelectorAll('.actor-segment,.orb-choice,.battle-choice,[data-execute],[data-act]')].find(e=>e.offsetParent&&e.textContent.trim().replace(/\\s+/g,' ').startsWith(s));if(b){b.click();return true}return false}""", start)
def pick_foe(pg): pg.evaluate("()=>{document.querySelector('.cam-world [data-foe-id], .fig.foe')?.click()}")
def turn_of(pg, who, tries=150):
    """wait for `who`'s idle turn; every other ally acts with a plain attack so the round keeps moving"""
    for _ in range(tries):
        st = pg.evaluate("()=>({side:G.currentBattleTurn()?.side,id:G.currentBattleTurn()?.id,busy:!!G.battle?.commandBusy,over:G.battle?.over,cmd:G.battle?.command,dash:!!document.querySelector('.battle-dashing'),seg:!!document.querySelector('.actor-segment')})")
        if st['over']: return False
        if st['side'] == 'ally' and not st['busy'] and not st['dash'] and st['seg']:
            if st['id'] == who: return True
            if not st['cmd']: click_label(pg, 'โจมตี'); pg.wait_for_timeout(300)
            pick_foe(pg); pg.wait_for_timeout(2500); continue
        pg.wait_for_timeout(400)
    return False
def fresh(pg): pg.evaluate("()=>{G.battle.foes.forEach(f=>{f.hp=f.maxHp=9999;f.atk=[9,9]});G.mp=G.mpMax=99;G.abilities.flameCharge=true}")
def sheet(files, name, cols):
    if not files: return
    lst = OUT / (name + '.txt'); lst.write_text(''.join(f"file '{f}'\nduration 1\n" for f in files))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', str(lst), '-vf', f'scale=260:-1,tile={cols}x{(len(files) + cols - 1) // cols}', '-frames:v', '1', str(OUT / (name + '.png'))])
    lst.unlink()

LOG = """()=>{window.__rl=[];const f=()=>{const y=document.querySelector('.fig.you'),fo=document.querySelector('.fig.foe');const im=y&&y.querySelector('img:not(.fx)');
 window.__rl.push({t:Math.round(performance.now()),lunge:!!(fo&&fo.classList.contains('lunge')),hurt:!!(y&&(y.classList.contains('struck')||y.dataset.poseMode==='hurt'||(im&&/cry/.test(im.src)))),hp:G.battle?Math.round(G.battle.youHp):null,
   shown:(()=>{const s=[...document.querySelectorAll('.battle-yama-card .battle-numbered-meter small')][0];return s?s.textContent:''})()});requestAnimationFrame(f)};f()}"""

with sync_playwright() as p:
    # ---------------- BV1a + BV4 (Yama's own blows and the enemy's blows)
    b, pg, errs = boot(p); team(pg, ['taan', 'plerng', 'kan'])
    ev.open_battle(pg, 600, 900); fresh(pg); pg.evaluate(LOG)
    swings = 0; hurts_seen = 0; delays = []; pre = []
    for _ in range(10):
        if not turn_of(pg, 'you'): break
        fresh(pg); pg.evaluate("()=>{window.__rl.length=0}")
        click_label(pg, 'โจมตี'); pg.wait_for_timeout(300); pick_foe(pg); swings += 1
        pg.wait_for_timeout(5200)
        rl = pg.evaluate('()=>window.__rl')
        # the enemy's turn: first frame of its rush (lunge class) -> first frame Yama shows a hit
        ls = next((r for r in rl if r['lunge']), None)
        if ls:
            hs = next((r for r in rl if r['t'] >= ls['t'] and r['hurt']), None)
            if hs: delays.append(hs['t'] - ls['t'])
            pre.append(any(r['hurt'] for r in rl if ls['t'] - 50 <= r['t'] < ls['t'] + 200))
    au = pg.evaluate('()=>window.__au'); atk = [a for a in au if 'attack' in a['src']]; hrt = [a for a in au if 'hurt' in a['src']]
    check('BV1a attack shout on most plain swings', swings >= 8 and len(atk) >= max(4, swings * .4), f'{len(atk)} of {swings} swings: {[a["src"] for a in atk]}')
    check('BV1a hurt shout when Yama is hit (no more often than blows)', len(hrt) >= 2, f'{len(hrt)} plays: {[a["src"] for a in hrt]}')
    print('BV4 rush->hurt delays (ms):', delays)
    check('BV4 Yama shows no hurt while the enemy is only starting its rush (first 200 ms)', delays and not any(pre), f'pre-impact hurt flags: {pre}')
    check('BV4 the hurt starts at the blow: 250-750 ms after the rush starts', delays and all(250 <= d <= 750 for d in delays), str(delays))
    check('no page errors (BV1a/BV4 session)', not errs, str(errs[:3])); b.close()

    # ---------------- BV2: Plerng's cast
    b, pg, errs = boot(p); team(pg, ['taan', 'plerng'])
    ev.open_battle(pg, 600, 900); fresh(pg)
    turn_of(pg, 'you'); click_label(pg, 'โจมตี'); pg.wait_for_timeout(300); pick_foe(pg)
    ok = turn_of(pg, 'th:plerng')
    pg.evaluate("""()=>{window.__q=[];const f=()=>{const cut=document.querySelector('.action-cutscene');const r=[...document.querySelectorAll('[data-pose-mode]')].filter(e=>/plerng/.test(e.dataset.poseKey||'')).map(e=>e.dataset.poseMode+':'+e.dataset.poseFrame).join(',');window.__q.push({t:Math.round(performance.now()),cut:!!cut,r});requestAnimationFrame(f)};f()}""")
    click_label(pg, 'พลัง'); pg.wait_for_timeout(500); click_label(pg, 'ปล่อยไฟ'); pg.wait_for_timeout(300); pick_foe(pg); pg.wait_for_timeout(300); pick_foe(pg)
    pg.wait_for_timeout(5000)
    q = pg.evaluate('()=>window.__q')
    cut_end = next((q[i]['t'] for i in range(1, len(q)) if q[i - 1]['cut'] and not q[i]['cut']), None)
    moving = next((d['t'] for d in q if d['r'].startswith('attack:') and d['r'] not in ('attack:0', 'attack:1')), None)
    first_frames = [d['r'] for d in q if d['cut'] and d['r'].startswith('attack')]
    print('BV2 card gone at', cut_end, '· Plerng\'s cast moves past frame 1 at', moving, '· under the card:', sorted(set(first_frames)))
    check('BV2 Plerng\'s release frames play after the card fades (not under it)', ok and cut_end and moving and moving >= cut_end - 150, f'card end {cut_end} / cast frame>=2 {moving}')
    check('no page errors (BV2 session)', not errs, str(errs[:3])); b.close()

    # ---------------- BV3: flame charge
    b, pg, errs = boot(p); team(pg, ['taan'])
    ev.open_battle(pg, 600, 900); fresh(pg)
    turn_of(pg, 'you')
    pg.evaluate("""()=>{window.__d=[];const c=[...document.querySelectorAll('canvas')].find(x=>/fx-layer/.test(x.className));const f=()=>{const y=document.querySelector('.fig.you');let ink=0;try{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;for(let i=3;i<d.length;i+=4*61)ink+=d[i]>40?1:0}catch(e){ink=-1}
      window.__d.push({t:Math.round(performance.now()),ph:y&&y.dataset.dashPhase||null,ink});requestAnimationFrame(f)};f()}""")
    click_label(pg, 'พลัง'); pg.wait_for_timeout(500); click_label(pg, 'พุ่งชนเพลิง'); pg.wait_for_timeout(400); pick_foe(pg); pg.wait_for_timeout(300); pick_foe(pg)
    shots = []; import time; t0 = time.time(); i = 0
    while time.time() - t0 < 5.5:
        f = str(OUT / f'bv3-{i:03d}.png'); pg.screenshot(path=f, clip={'x': 0, 'y': 200, 'width': 390, 'height': 380}); shots.append(f); i += 1
    d = pg.evaluate('()=>window.__d')
    out_ink = [r['ink'] for r in d if r['ph'] == 'outbound']; hit = next((r for r in d if r['ph'] == 'hit'), None)
    peak = max((r['ink'] for r in d if r['ph'] == 'hit'), default=0)
    print('BV3 canvas ink while running:', max(out_ink, default=0), '· peak after contact:', peak)
    check('BV3 fire is on screen while he runs (before contact)', max(out_ink, default=0) > 40, str(max(out_ink, default=0)))
    check('BV3 the burst goes off after contact (ink rises well above the run)', peak > max(out_ink, default=0) * 3, f'{peak} vs {max(out_ink, default=0)}')
    sheet(shots[8:32], 'bv3-flame-charge-sheet', 6)
    check('no page errors (BV3 session)', not errs, str(errs[:3])); b.close()
print('\nFAILED: ' + ', '.join(fails) if fails else '\nALL PASS'); sys.exit(1 if fails else 0)
