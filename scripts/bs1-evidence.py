#!/usr/bin/env python3
"""BS1 evidence: Lung Chaew's song in the real game (Chromium). One scenario per run; prints what it measured and writes pictures + result-<name>.json.
  python3 scripts/serve-nocache.py 8967 &
  python3 scripts/bs1-evidence.py <scenario> <outdir> [width height] [th|en]
scenarios: first · skip · reload · replay · muted · broken · verses · zones (BS2: sung verses of Zones 2-4) · journal (BS2) · strict (no autoplay flag: only real clicks may start sound)
The save is a fresh slot; three harbours are filled in from the console, the fourth verse is recorded with real clicks."""
import json, os, sys, time
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE = os.environ.get('BASE', 'http://127.0.0.1:8967/index.html')
# every <audio> the game makes, so their state can be read
PROBE = """(()=>{const A=window.Audio;window.__audios=[];window.Audio=function(...a){const el=new A(...a);window.__audios.push(el);return el};window.Audio.prototype=A.prototype})()"""
AUDIOS = """()=>window.__audios.map((a,i)=>({id:i,file:(a.src.startsWith('blob:')?'blob':a.src.split('/').pop()),paused:a.paused,t:+a.currentTime.toFixed(2),volume:+a.volume.toFixed(3),loop:a.loop}))"""
STATE = """()=>({quest:G.boatman.quest,poems:Object.keys(G.boatman.poems).length,coin:G.coin,notices:[...G.notices],oar:(G.journalNotes||[]).filter(n=>n.includes('ไม้แจว')),
  dlg:[...document.querySelectorAll('dialog[open]')].map(d=>d.className)})"""
SONG = """()=>{const s=document.querySelector('.bs-stage');if(!s)return null;return {time:+s.dataset.time,slide:+s.dataset.slide,sound:s.dataset.sound,
  lyric:s.querySelector('.bs-lyric').textContent,picture:s.querySelectorAll('.bs-picture img')[+s.dataset.slide].src.split('/').pop().split('?')[0]}}"""
TALK = """()=>{const s=document.querySelector('#talk-stage');if(!s)return null;s.querySelector('.tk-rest').textContent&&document.querySelector('.tk-box').click();
  const p=s.querySelector('.tk-text'),cs=getComputedStyle(p);const r=document.createRange();r.selectNodeContents(p);
  const tops=new Set([...r.getClientRects()].filter(x=>x.width>1).map(x=>Math.round(x.top)));
  return {who:s.querySelector('.tk-name span').textContent,text:p.textContent,lines:tops.size,speaker:s.dataset.speaker}}"""

name, out = sys.argv[1], Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
W, H = (int(sys.argv[3]), int(sys.argv[4])) if len(sys.argv) > 4 else (1440, 900)
LANG = sys.argv[5] if len(sys.argv) > 5 else 'th'
TAG = f'{LANG}-{W}x{H}'
RING = 'Ring for Uncle Chaew' if LANG == 'en' else 'สั่นกระดิ่งเรียกลุงแจว'
result = {'scenario': name, 'size': TAG, 'checks': [], 'talk': [], 'log': []}
failed = []

def check(label, ok, detail=''):
    result['checks'].append({'check': label, 'ok': bool(ok), 'detail': detail}); print(('PASS ' if ok else 'FAIL ') + label, detail if detail != '' else '', flush=True)
    if not ok: failed.append(label)
def shot(label): pg.screenshot(path=str(out / f'{name}-{TAG}-{label}.png'))
def note(*a): result['log'].append(' '.join(str(x) for x in a)); print(*a, flush=True)

def enter(first=True):
    pg.goto(BASE, timeout=90000); pg.wait_for_timeout(3000)
    pg.wait_for_function("()=>document.documentElement.dataset.bootReady==='true'||!document.querySelector('#boot')", timeout=90000); pg.wait_for_timeout(1000)
    try: pg.click('#enter-gate button', timeout=1500)
    except Exception: pass
    pg.wait_for_timeout(800); pg.click('#splash-skip', timeout=60000); pg.wait_for_timeout(2000)
    try: pg.click('#t-start', timeout=20000)
    except Exception:
        shot('stuck'); note('  stuck before START', pg.evaluate("()=>({boot:!!document.querySelector('#boot'),gate:document.querySelector('#enter-gate')?.hidden,splash:document.querySelector('#splash')?.className,title:document.querySelector('#title')?.className,dlg:[...document.querySelectorAll('dialog[open]')].map(d=>d.className)})")); raise
    pg.wait_for_timeout(1500); pg.click('text=SLOT 1'); pg.wait_for_timeout(3000)
    if first: pg.click('#intro-skip'); pg.wait_for_timeout(1500)
    for _ in range(8):
        n = pg.evaluate("()=>{const ds=[...document.querySelectorAll('dialog[open]')];ds.forEach(d=>d.close());return ds.length}")
        pg.wait_for_timeout(300)
        if not n: break

def to_harbour(zone='th', boat=None):
    if boat is not None: pg.evaluate("b=>{G.boatman=b}", boat)
    pg.evaluate("""z=>{G.zone=z;G.zoneTravel.ports[z]=true;G.zoneTravel.visited&&(G.zoneTravel.visited[z]=true);
      const p=G.harbourPoint();G.player.x=p.x;G.player.y=p.y;G.player.tx=null;G.player.ty=null;G.onChange()}""", zone)
    pg.wait_for_timeout(1800)
    for _ in range(3):
        if pg.evaluate("()=>{const d=[...document.querySelectorAll('dialog[open]')];d.forEach(x=>x.close());return d.length}"): pg.wait_for_timeout(700)
    pg.click(f'text={RING}'); pg.wait_for_timeout(1500)

def record(a, b):
    pg.click('[data-harbour-talk]'); pg.wait_for_timeout(1200)
    pg.select_option('[data-poem-slot="0"]', str(a)); pg.select_option('[data-poem-slot="1"]', str(b)); pg.wait_for_timeout(500)
    pg.click('[data-poem-record]'); pg.wait_for_timeout(700)

def talk_through(prefix, count):
    for i in range(count):
        pg.wait_for_timeout(1200)
        row = pg.evaluate(TALK); pg.wait_for_timeout(150); row = pg.evaluate(TALK); result['talk'].append(row); note('  talk', row)
        shot(f'{prefix}{i+1}'); pg.click('#talk-stage .tk-next'); pg.wait_for_timeout(350)

def wait_song(t, timeout=100000): pg.wait_for_function("t=>{const s=document.querySelector('.bs-stage');return !s||+s.dataset.time>=t}", arg=t, timeout=timeout)
def playing(audios, file): return [a for a in audios if a['file'].startswith(file) and not a['paused']]
def music(audios): return [a for a in audios if a['loop'] and not a['paused']]
NEAR_DONE = {'rides': 2, 'quest': 'none', 'heard': {}, 'firstSeen': True, 'poems': {'asia': [0, 0], 'west': [0, 1], 'cyberhell': [1, 0]}}
DONE = {'rides': 2, 'quest': 'done', 'heard': {}, 'firstSeen': True, 'poems': {}}

with sync_playwright() as p:
    args = [] if name == 'strict' else ['--autoplay-policy=no-user-gesture-required']
    browser = p.chromium.launch(channel='chromium', args=args)
    ctx = browser.new_context(viewport={'width': W, 'height': H}, is_mobile=W < 500, has_touch=W < 500)
    ctx.add_init_script(PROBE)
    if LANG == 'en': ctx.add_init_script("localStorage.setItem('avegee.lang','en')")
    if name == 'muted': ctx.add_init_script("localStorage.setItem('avegee.audio',JSON.stringify({bgmOn:false}))")
    if name == 'broken': ctx.route('**/audio/boat-*.mp3*', lambda r: r.abort())
    if name == 'verses': ctx.route('**/audio/boat-poem-asia-*.mp3*', lambda r: r.abort())   # one harbour's files fail: the hum stands in
    pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)))
    pg.on('console', lambda m: errs.append('console.error: ' + m.text) if m.type == 'error' and 'ERR_FAILED' not in m.text else None)
    enter()
    coin0 = pg.evaluate("()=>G.coin")
    asked = []; pg.on('request', lambda r: asked.append(r.url.split('/')[-1]) if '/audio/boat' in r.url else None)

    if name in ('first', 'skip', 'muted', 'broken', 'reload', 'strict'):
        check('no boat audio is fetched before the harbour', not asked, asked)
        to_harbour('th', NEAR_DONE); shot('menu')
        check('no replay choice before the quest is done', not pg.query_selector('[data-harbour-replay]'))
        record(0, 0)
        s = pg.evaluate(STATE)
        check('fourth verse: quest done, +60 once, one oar note (new text), reward notice queued', s['quest'] == 'done' and s['coin'] == coin0 + 60 and len(s['oar']) == 1 and 'รอยละหนึ่งกลอน' in s['oar'][0] and s['notices'] == ['boatman-done'], s)
        check('fourth verse: no hum and no poem clip', not [a for a in asked if 'hum' in a or 'poem' in a], asked)
        pg.wait_for_timeout(1000)
        before = music(pg.evaluate(AUDIOS))   # on his first line: the music is still on
        talk_through('before', 2)
        if name != 'muted': note('  zone music while he talks:', before)
        row = pg.evaluate(TALK); result['talk'].append(row); note('  talk', row); shot('before3')
        pg.wait_for_timeout(900)
        audios = pg.evaluate(AUDIOS)
        if name != 'muted': check('the zone music was playing while he spoke', len(before) == 1, before)
        before_song = [a for a in audios if before and a['id'] == before[0]['id']]
        if name != 'muted': check('the zone music has stopped before the song starts', not music(audios), audios)
        held = {a['id']: a['t'] for a in before_song}
        pg.click('#talk-stage .tk-next'); pg.wait_for_timeout(600)
        check('the song scene is up', pg.query_selector('.bs-stage') is not None)

        if name in ('first', 'muted', 'broken', 'strict'):
            stops = (3, 20, 36, 44, 50, 60, 68) if name == 'first' else (20, 36) if name == 'strict' else (20, 60)
            for t in stops:
                wait_song(t); info = pg.evaluate(SONG); note('  song', info); shot(f'song{t:02d}')
                audios = pg.evaluate(AUDIOS)
                if name in ('first', 'strict'):
                    on = playing(audios, 'boat-song')
                    check(f'{t}s: the song itself is playing at the music setting, clock within 0.3 s of it, zone music silent',
                          len(on) == 1 and abs(on[0]['volume'] - 0.22) < 0.002 and abs(on[0]['t'] - pg.evaluate(SONG)['time']) < 0.3 and not music(audios) and info['sound'] == 'audio', on)
                else:
                    check(f'{t}s: no song audio, the words still run on the clock', not playing(audios, 'boat-song') and info['sound'] == 'clock' and (info['lyric'] or t < 16), info)
            if name == 'strict':
                pg.click('.bs-skip'); pg.wait_for_timeout(600)
            else:
                pg.wait_for_selector('.bs-stage', state='detached', timeout=40000)
                check('the scene ends by itself', True)
        elif name == 'skip':
            wait_song(27); shot('song27'); pg.click('.bs-skip'); pg.wait_for_timeout(700)
        elif name == 'reload':
            wait_song(22); shot('song22')
            pg.reload(); pg.wait_for_timeout(500); enter(first=False)
            s = pg.evaluate(STATE); note('  after reload', s); shot('after-reload')
            check('game closed mid-song: reward, quest and note are kept, not paid again', s['quest'] == 'done' and s['coin'] == coin0 + 60 and len(s['oar']) == 1, s)

        if name != 'reload':
            pg.wait_for_selector('#talk-stage', timeout=20000); pg.wait_for_timeout(1500)
            audios = pg.evaluate(AUDIOS)
            if name != 'muted':
                on = music(audios); note('  zone music after the song:', on, 'held at', held)
                check('the zone music is back, from where it stopped', len(on) == 1 and on[0]['id'] in held and held[on[0]['id']] > 0 and held[on[0]['id']] <= on[0]['t'] < held[on[0]['id']] + 6, {'held': held, 'now': on})
                check('the song audio is let go', not [a for a in audios if a['file'].startswith('boat-song') and not a['paused']], '')
            talk_through('after', 3)
            pg.wait_for_timeout(2500); shot('notice')
            s = pg.evaluate(STATE)
            check('then the reward notice', s['dlg'] == ['event-alert'], s)
            pg.click('dialog[open] button.gold'); pg.wait_for_timeout(1200)
            s = pg.evaluate(STATE)
            check('after the notice: paid once, nothing left queued', s['coin'] == coin0 + 60 and s['notices'] == [] and len(s['oar']) == 1, s)
            to_harbour('th'); shot('menu-after')
            check('the harbour menu now offers to hear it again', pg.query_selector('[data-harbour-replay]') is not None)

    if name == 'replay':
        old = 'ไม้แจวเพลงเรือ · ลุงแจวขีดรอยไว้สี่รอยสำหรับกลอนจากท่าเรือทั้งสี่โซน'
        pg.evaluate("n=>{G.journalNotes=[n]}", old)
        for zone, want in (('th', 'th'), ('asia', 'asia'), ('west', 'west'), ('cyberhell', 'cyberhell')):
            to_harbour(zone, DONE)
            if zone == 'th': shot('menu')
            check(f'{zone}: a finished save offers "hear it again"', pg.query_selector('[data-harbour-replay]') is not None)
            pg.wait_for_timeout(1500); before = music(pg.evaluate(AUDIOS))
            pg.click('[data-harbour-replay]'); pg.wait_for_timeout(1500)
            info = pg.evaluate(SONG); check(f'{zone}: opens with the picture of this zone', info and info['picture'] == f'cut-boatman-song-{want}.webp', info); shot(f'song-{zone}')
            if zone == 'th':
                wait_song(9); audios = pg.evaluate(AUDIOS)
                check('replay: the song plays, zone music held', len(playing(audios, 'boat-song')) == 1 and not music(audios), audios)
                pg.evaluate("()=>{window.dispatchEvent(new Event('blur'));window.dispatchEvent(new Event('focus'))}"); pg.wait_for_timeout(700)
                held_at = pg.evaluate(SONG)['time']; pg.wait_for_timeout(2500); shot('paused')
                check('the pause window over the song: song and words wait', pg.is_visible('#pause-dlg') and not playing(pg.evaluate(AUDIOS), 'boat-song') and abs(pg.evaluate(SONG)['time'] - held_at) < 0.2, {'at': held_at, 'later': pg.evaluate(SONG)})
                pg.keyboard.press('Escape'); pg.wait_for_timeout(2000)
                check('after resume the song goes on from there', len(playing(pg.evaluate(AUDIOS), 'boat-song')) == 1 and held_at < pg.evaluate(SONG)['time'] < held_at + 4, pg.evaluate(SONG))
                pg.keyboard.press('Escape'); pg.wait_for_timeout(900)
                check('Esc skips the song', pg.query_selector('.bs-stage') is None)
            else:
                wait_song(4); pg.click('.bs-skip'); pg.wait_for_timeout(900)
            pg.wait_for_timeout(900)
            check(f'{zone}: back to the harbour menu, no talk before or after', pg.query_selector('[data-harbour-replay]') is not None and pg.query_selector('.bs-stage') is None)
            on = music(pg.evaluate(AUDIOS))
            check(f'{zone}: zone music goes on where it was', len(on) == 1 and before and on[0]['t'] >= before[0]['t'], {'before': before, 'after': on})
            pg.evaluate("()=>document.querySelector('dialog[open]')?.close()"); pg.wait_for_timeout(600)
        s = pg.evaluate(STATE)
        check('replaying pays nothing and writes no second note (old wording kept)', s['coin'] == coin0 and s['oar'] == [old] and s['notices'] == [], s)

    if name == 'verses':
        to_harbour('th', {'rides': 2, 'quest': 'none', 'heard': {}, 'firstSeen': True, 'poems': {}})
        record(0, 0)
        for a, b in ((0, 0), (0, 1), (1, 0), (1, 1)):
            if (a, b) != (0, 0):
                pg.select_option('[data-poem-slot="0"]', str(a)); pg.select_option('[data-poem-slot="1"]', str(b)); pg.click('[data-poem-record]'); pg.wait_for_timeout(700)
            number = a * 2 + b + 1
            pg.wait_for_timeout(2300); audios = pg.evaluate(AUDIOS); on = playing(audios, 'boat-poem-th-')
            check(f'choice {a},{b} sings verse file {number}, zone music turned down', len(on) == 1 and on[0]['file'].startswith(f'boat-poem-th-{number}.mp3') and music(audios) and music(audios)[0]['volume'] < 0.05, {'clip': on, 'music': music(audios)})
            lit = "()=>document.querySelector('[data-poem-line].singing')?.dataset.poemLine??null"
            seen = [pg.evaluate(lit)]; shot(f'verse{number}-line1')
            if number == 1:
                for want, t in (('1', 8.6), ('2', 16.8), ('3', 24.5)):
                    pg.wait_for_function("t=>window.__audios.some(x=>!x.paused&&x.src.includes('boat-poem')&&x.currentTime>=t)", arg=t, timeout=40000); pg.wait_for_timeout(200)
                    seen.append(pg.evaluate(lit)); shot(f'verse1-line{int(want)+1}')
                check('each line lights up as it is sung', seen == ['0', '1', '2', '3'], seen)
                pg.wait_for_function("()=>!window.__audios.some(x=>!x.paused&&x.src.includes('boat-poem'))", timeout=20000); pg.wait_for_timeout(1200)
                check('the verse ends by itself: nothing lit, music back up', pg.evaluate(lit) is None and abs(music(pg.evaluate(AUDIOS))[0]['volume'] - 0.22) < 0.002 and pg.is_hidden('[data-verse-skip]'))
            else:
                pg.click('[data-verse-skip]'); pg.wait_for_timeout(1100)
                check(f'verse {number}: skip stops it, music back up', not playing(pg.evaluate(AUDIOS), 'boat-poem') and pg.evaluate(lit) is None and abs(music(pg.evaluate(AUDIOS))[0]['volume'] - 0.22) < 0.002)
        pg.select_option('[data-poem-slot="0"]', '0'); pg.click('[data-poem-record]'); pg.wait_for_timeout(1500)
        pg.click('[data-harbour-back]'); pg.wait_for_timeout(1100)
        check('leaving the poem window stops the verse', not playing(pg.evaluate(AUDIOS), 'boat-poem') and abs(music(pg.evaluate(AUDIOS))[0]['volume'] - 0.22) < 0.002)
        pg.evaluate("()=>document.querySelector('dialog[open]')?.close()"); pg.wait_for_timeout(600)
        to_harbour('asia'); record(1, 1); pg.wait_for_timeout(1500)
        audios = pg.evaluate(AUDIOS); on = playing(audios, 'boat-hum')
        check('a verse file that cannot be loaded: the hum stands in, zone music turned down', len(on) == 1 and music(audios) and music(audios)[0]['volume'] < 0.05, {'hum': on, 'music': music(audios)}); shot('hum')   # the skip button stays: it skips the hum too
        pg.wait_for_function("()=>!window.__audios.some(x=>!x.paused&&x.src.includes('boat-hum'))", timeout=15000); pg.wait_for_timeout(1100)
        check('after the hum the music is back up, the skip button is gone', abs(music(pg.evaluate(AUDIOS))[0]['volume'] - 0.22) < 0.002 and pg.is_hidden('[data-verse-skip]'))

    if name == 'zones':
        lit = "()=>document.querySelector('[data-poem-line].singing')?.dataset.poemLine??null"
        # is the lit row really on screen and on top (nothing of the box covering it)?
        seen_row = """()=>{const r=document.querySelector('[data-poem-line].singing');if(!r)return false;const b=r.getBoundingClientRect(),
          hit=document.elementFromPoint(b.left+b.width/2,b.top+Math.min(b.height/2,12));return b.top>=0&&b.bottom<=innerHeight&&!!hit&&r.contains(hit)}"""
        songs = pg.evaluate("async()=>(await import('./src/boat-song.js')).POEM_SONGS")
        # one verse per zone, and west verse 4 (the narrowest gap before it in the source song)
        for zone, a, b in (('asia', 0, 1), ('west', 0, 0), ('west', 1, 1), ('cyberhell', 1, 0)):
            number = a * 2 + b + 1; clip = f'boat-poem-{zone}-{number}.mp3'; lines = songs[zone][number - 1]['lines']
            to_harbour(zone, {**DONE, 'poems': {}}); record(a, b)
            now = "f=>window.__audios.find(x=>!x.paused&&x.src.includes(f))?.currentTime??null"
            pg.wait_for_function("f=>window.__audios.some(x=>!x.paused&&x.currentTime>0&&x.src.includes(f))", arg=clip, timeout=20000)
            audios = pg.evaluate(AUDIOS); on = playing(audios, 'boat-poem')
            check(f'{zone} verse {number}: its own file plays, zone music turned down', len(on) == 1 and on[0]['file'].startswith(clip) and music(audios) and music(audios)[0]['volume'] < 0.05, {'clip': on, 'music': music(audios)})
            rows, shown = [], []
            for i, at in enumerate(lines):
                if i:
                    pg.wait_for_function("([f,t])=>window.__audios.some(x=>!x.paused&&x.src.includes(f)&&x.currentTime>=t)", arg=[clip, at - 0.4], timeout=45000, polling=50)
                    rows.append((f'before line {i+1}', round(pg.evaluate(now, clip), 2), pg.evaluate(lit), str(i - 1)))
                pg.wait_for_function("([f,t])=>window.__audios.some(x=>!x.paused&&x.src.includes(f)&&x.currentTime>=t)", arg=[clip, at + 0.3], timeout=45000, polling=50)
                rows.append((f'line {i+1}', round(pg.evaluate(now, clip), 2), pg.evaluate(lit), str(i)))
                pg.wait_for_timeout(350); shown.append(pg.evaluate(seen_row)); shot(f'{zone}{number}-line{i+1}')
            check(f'{zone} verse {number}: each line lights from its time, not before', all(got == want for _, _, got, want in rows), rows)
            check(f'{zone} verse {number}: the lit row is on screen, not covered', all(shown), shown)
            check(f'{zone} verse {number}: the skip button shows while it is sung', pg.is_visible('[data-verse-skip]'))
            pg.wait_for_function("()=>!window.__audios.some(x=>!x.paused&&x.src.includes('boat-poem'))", timeout=30000); pg.wait_for_timeout(1200)
            check(f'{zone} verse {number}: ends by itself, nothing lit, music back up', pg.evaluate(lit) is None and abs(music(pg.evaluate(AUDIOS))[0]['volume'] - 0.22) < 0.002 and pg.is_hidden('[data-verse-skip]'))
            pg.click('[data-harbour-back]'); pg.wait_for_timeout(600)
            pg.evaluate("()=>document.querySelector('dialog[open]')?.close()"); pg.wait_for_timeout(600)
        check('no hum was fetched', not [a for a in asked if 'hum' in a], asked)

    if name == 'journal':
        old = 'ไม้แจวเพลงเรือ · ลุงแจวขีดรอยไว้สี่รอยสำหรับกลอนจากท่าเรือทั้งสี่โซน'
        new = pg.evaluate("async()=>(await import('./src/boatman.js')).OAR_NOTE")
        for label, kept in (('old-save', old), ('new-save', new['th'])):
            pg.evaluate("n=>{document.querySelector('dialog[open]')?.close();G.journalNotes=[n]}", kept); pg.wait_for_timeout(500)
            pg.evaluate("()=>document.querySelector('#hud-book').click()"); pg.wait_for_timeout(900)
            pg.click('[data-help-tab="quests"]'); pg.wait_for_timeout(700)
            text = pg.evaluate("()=>[...document.querySelectorAll('.quest-book .quest-journal-card p')].map(p=>p.textContent)")
            want = new['en'] if LANG == 'en' else kept
            check(f'{label}: the journal reads the oar note in {LANG}', want in text, text[:2]); shot(label)
            check(f'{label}: what the save keeps is not changed', pg.evaluate("()=>G.journalNotes") == [kept])
            pg.evaluate("()=>document.querySelector('dialog[open]')?.close()"); pg.wait_for_timeout(500)

    result['errors'] = errs
    check('no page or console errors', not errs, errs[:5])
    browser.close()
(out / f'result-{name}-{TAG}.json').write_text(json.dumps(result, ensure_ascii=False, indent=1), encoding='utf-8')
print(f'== {name} {TAG}: {len(result["checks"]) - len(failed)}/{len(result["checks"])} checks passed', failed)
