#!/usr/bin/env python3
"""FB6-T3 play-through (real Chromium): from arriving at Tanthasura's arena to the first pages of Zone 2.
Every page that appears is written down in order; no page may be missing or come twice.
Starts its own server on a free port and stops it on exit.

    python3 scripts/verify-fb6-t3-story.py [--shots DIR] [--size 1440x900] [--lang th|en]

The story state before the arena is set up in the page (the same setup the unit tests use). The arena, the ten waves, the merchant,
the cave, the gate, Guan Yu and the crossing are played with the game's own buttons and the arrow keys (foes are set to 1 hp / 0 attack).
The long roads between them are skipped by placing Yama a few steps before each stop."""
import argparse, functools, http.server, os, re, sys, threading, time
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ap = argparse.ArgumentParser(); ap.add_argument('--shots'); ap.add_argument('--size', default='1440x900'); ap.add_argument('--lang', default='th')
args = ap.parse_args()
W, H = map(int, args.size.split('x'))
if args.shots: os.makedirs(args.shots, exist_ok=True)

class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store'); super().end_headers()
class Server(http.server.ThreadingHTTPServer):
    def handle_error(self, request, client_address): pass
server = Server(('127.0.0.1', 0), functools.partial(Handler, directory=ROOT))
threading.Thread(target=server.serve_forever, daemon=True).start()
BASE = f'http://127.0.0.1:{server.server_port}/index.html'

SETUP = """()=>{G.hpMax=G.hp=600;G.coin=1000;G.zoneEvents.th={prisonBreak:'cleared',devaTest:'cleared',frontierBreach:'cleared',sitaHanuman:'cleared',khunPhaen:'cleared',thBorderBoss:'cleared'};
 G.bossCleared.th=true;G.zoneCases.th=15;G.queueStory('boss-guide-th-praise');G.onChange()}"""
# put the road in a given state: `cp` fights won, no patrols left, Yama at `at` (a point, or "a few steps before checkpoint n")
PLACE = """async([cp,at,back])=>{const z=await import('./src/zone-travel.js'),v=await import('./src/dungeon-view.js');const a=G.zoneTravel.active,r=z.dungeonStatus(G).route;
 a.checkpoint=cp;a.cleared=r.checkpoints.slice(0,cp).map(c=>c.id);a.defeated=[...a.cleared];a.patrolDefeated=z.dungeonPatrols(r.id).map(p=>p.id);
 const t=Array.isArray(at)?null:v.dungeonCheckpointProgress(r.id)[at],p=Array.isArray(at)?at:v.dungeonPoint(t-back,r.id);a.position={x:p[0],y:p[1]};a.guidePosition=null;
 return Array.isArray(at)?null:v.dungeonPoint(t,r.id)}"""
# what is on screen now
PAGE = """()=>{const load=document.querySelector('.asset-loading'),ds=[...document.querySelectorAll('dialog[open]:not(.asset-loading)')],d=ds.pop();
 const b=G.battle,out={zone:G.zone,battle:b?b.kind+':'+(b.over||''):null,wave:b?.wave||0,event:b?.eventKey||'',story:G.storyQueue.length,notices:G.notices.length,loading:!!load,page:null,court:G.bossJustice?.active||null,
  place:document.querySelector('.battle-place')?.className||''};
 const prep=[...document.querySelectorAll('dialog[open] .prep-layer')].find(e=>!e.hidden&&e.offsetParent);
 if(prep){out.page='PREP '+prep.querySelector('h2,h3')?.textContent;return out}
 if(!d)return out;const q=s=>d.querySelector(s),text=e=>e?.textContent.trim().replace(/\\s+/g,' ')||'';
 if(q('.dungeon-stage'))out.page='ROAD';
 else if(q('#talk-stage .tk-text'))out.page=`TALK [${text(q('.tk-name:not([hidden]) span'))}] ${q('.tk-text').getAttribute('aria-label')}`;
 else if(q('[data-reward-next]'))out.page='REWARD';
 else if(q('.zone-arrival'))out.page=`ARRIVAL [${text(q('h2'))}] ${text(q('.intro-comic-caption p'))}`;
 else if(q('.intro-comic-caption'))out.page=`COMIC ${text(q('.intro-comic-head span'))} | ${text(q('.intro-comic-caption h2'))} | ${text(q('.intro-comic-caption p'))}`;
 else if(q('[data-notice-ok]'))out.page=`NOTICE [${text(q('h2'))}] ${text(q('.story-notice-text'))}`;
 else if(!b)out.page=`OTHER ${d.className} ${text(d).slice(0,90)}`;
 return out}"""
CLICK = """()=>{const d=[...document.querySelectorAll('dialog[open]:not(.asset-loading)')].pop();if(!d||d.querySelector('.dungeon-stage'))return '';
 const p=d.querySelector('#talk-stage [data-talk-choice].gold,#talk-stage .tk-next:not([hidden])')||d.querySelector('[data-fin],[data-comic-next],[data-story-next],[data-notice-ok],[data-reward-next],[data-arrival-next],[data-merchant-close],[data-close],button.gold,#talk-stage [data-talk-choice]');
 if(p&&!p.disabled){p.click();return p.textContent.trim()}return ''}"""

LOG, SHOTS = [], [0]
def shot(pg, name):
    if not args.shots: return
    SHOTS[0] += 1; pg.screenshot(path=f'{args.shots}/{W}x{H}{"-en" if args.lang == "en" else ""}-{SHOTS[0]:02d}-{name}.png')

def slug(page):
    kind = page.split(' ')[0].lower()
    return kind

def note(pg, s, name=None):
    page = s['page']
    if not page or page == 'ROAD' or (LOG and LOG[-1] == page): return
    LOG.append(page); print('   page', len(LOG), page[:170], flush=True)
    pg.wait_for_timeout(1100); shot(pg, name or slug(page))

def play(pg, until, secs=90, clicks=True):
    """click through what is on screen (fights included) until `until(state)` holds"""
    end = time.time() + secs
    while time.time() < end:
        pg.wait_for_timeout(300)
        s = pg.evaluate(PAGE)
        assert not s['court'], f'a court case opened: {s}'
        assert not (s['page'] or '').startswith('PREP'), f'a halfway page showed: {s}'
        if s['loading']: continue
        note(pg, s)
        if s['page'] and s['page'] != 'ROAD' and pg.evaluate(PAGE)['page'] != s['page']: continue    # it changed while being written down: read it before touching it
        if until(s): return s
        if s['battle'] and not s['battle'].endswith(('win', 'lose')):
            WAVES.add((s['event'], s['wave']))
            pg.evaluate("()=>{const b=G.battle;if(b&&!b.over)for(const f of b.foes){f.hp=Math.min(f.hp,1);f.atk=[0,0]}}")
            pg.evaluate("()=>{[...document.querySelectorAll('.actor-segment')].find(b=>b.offsetParent&&/^(โจมตี|Attack)/.test(b.textContent.trim()))?.click()}"); pg.wait_for_timeout(250)
            pg.evaluate("()=>{const f=G.battle?.foes.find(f=>f.hp>0);if(f)document.querySelector(`.cam-world [data-foe-id=\"${f.id}\"]`)?.click()}")
        fighting = s['battle'] and not s['battle'].endswith(('win', 'lose'))
        if clicks and not fighting: pg.evaluate(CLICK)
        if clicks and s['battle'] and not fighting and not s['page']:     # the end button of a won fight sits on the battle screen
            pg.evaluate("()=>{[...document.querySelectorAll('dialog[open] button')].find(b=>b.offsetParent&&!b.disabled&&/^(รับรางวัล|Collect reward)$/.test(b.textContent.trim()))?.click()}")
    raise AssertionError(f'stuck: {pg.evaluate(PAGE)}')

WAVES = set()
quiet = lambda s: not (s['page'] or s['battle'] or s['story'] or s['notices'] or s['loading'])
def settled(pg, secs=60):
    hits = [0]
    def done(s):
        hits[0] = hits[0] + 1 if quiet(s) else 0
        return hits[0] >= 6
    return play(pg, done, secs)

def open_road(pg):
    pg.evaluate("()=>window.__borderWalk()"); pg.wait_for_selector('.dungeon-stage', timeout=30000)
    pg.wait_for_selector('.asset-loading', state='detached', timeout=90000); pg.wait_for_selector('.dungeon-load', state='hidden', timeout=90000); pg.wait_for_timeout(1500)

def close_all(pg):
    pg.evaluate("()=>[...document.querySelectorAll('dialog[open]')].forEach(d=>d.close())"); pg.wait_for_timeout(400)

def walk_to(pg, point, done, secs=40):
    end, i, last = time.time() + secs, 0, None
    while time.time() < end:
        if pg.evaluate(done): return
        pos = pg.evaluate("()=>{const p=G.zoneTravel.active?.position;return p?[p.x,p.y]:null}")
        if pos is None: return
        pg.evaluate("()=>document.querySelector('.dungeon-stage canvas')?.focus()")
        keys = ([] if abs(point[0] - pos[0]) <= .003 else ['ArrowRight' if point[0] > pos[0] else 'ArrowLeft']) + ([] if abs(point[1] - pos[1]) <= .003 else ['ArrowDown' if point[1] > pos[1] else 'ArrowUp'])
        if last and abs(pos[0] - last[0]) + abs(pos[1] - last[1]) < .002: i += 1
        last = pos
        cur = keys if i % 3 == 0 or len(keys) < 2 else [keys[i % 3 - 1]]
        for k in cur: pg.keyboard.down(k)
        pg.wait_for_timeout(180)
        for k in cur: pg.keyboard.up(k)
    raise AssertionError(f'could not walk there: {pg.evaluate("()=>G.zoneTravel.active")}')

def boot(browser):
    phone = W < 600
    ctx = browser.new_context(viewport={'width': W, 'height': H}, has_touch=phone, is_mobile=phone); pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    if args.lang == 'en': ctx.add_init_script("localStorage.setItem('avegee.lang','en')")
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

def run(pg):
    # ---- before the story under test: the invitation at the harbor, then the road to the eastern land
    pg.evaluate(SETUP); settled(pg); pg.evaluate('()=>G.inviteBossGuide()'); settled(pg)
    pg.evaluate("async()=>{const d=await import('./src/data.js');Object.assign(G.player,{x:d.FRONTIER.x,y:d.FRONTIER.y,tx:d.FRONTIER.x,ty:d.FRONTIER.y,path:null})}")
    pg.wait_for_selector('dialog.frontier-map-dialog[open]', timeout=30000); pg.wait_for_selector('.asset-loading', state='detached', timeout=90000); pg.wait_for_timeout(500)
    close_all(pg)
    assert pg.evaluate("t=>G.beginBorderDungeon(t)", 'asia'), 'the road did not open'
    LOG.clear(); SHOTS[0] = 0
    # ---- the arena
    camp = pg.evaluate("async()=>{const r=await import('./src/route-geometry.js');return r.routeRow('th:asia').challengeCamp.position}")
    stand = [camp[0] + .012, camp[1] + .034]                                # a step below him, inside talking reach
    pg.evaluate(PLACE, [1, stand, 0]); open_road(pg); shot(pg, 'road-arena')
    pg.wait_for_selector('.dungeon-challenge:not([hidden])', timeout=8000); pg.click('.dungeon-challenge')
    play(pg, lambda s: (s['page'] or '').startswith('TALK'), clicks=False)
    assert pg.evaluate(PAGE)['place'].endswith('on-road'), 'the live road is not behind the talk'
    assert pg.evaluate("()=>!document.querySelector('.challenge-weapon')"), 'the reward box is still there'
    pg.click('#talk-stage .tk-next')
    play(pg, lambda s: pg.evaluate("()=>document.querySelectorAll('#talk-stage [data-talk-choice]').length===2"), clicks=False)
    pg.wait_for_timeout(1500); shot(pg, 'talk-answers')
    labels = pg.evaluate("()=>[...document.querySelectorAll('#talk-stage [data-talk-choice]')].map(b=>b.textContent.trim())")
    assert labels == (['ไว้คราวหน้า', 'เริ่มประลอง'] if args.lang == 'th' else ['Not now', 'Start the bout']), labels
    pg.click('#talk-stage [data-talk-choice="0"]')                        # "not now" puts Yama back on the road
    pg.wait_for_selector('.dungeon-stage', timeout=30000); pg.wait_for_timeout(1500)
    assert pg.evaluate("()=>!G.battle&&!document.querySelector('.battle-place')"), 'not now started something'
    LOG.clear(); SHOTS[0] = 3
    pg.wait_for_selector('.dungeon-challenge:not([hidden])', timeout=8000); pg.click('.dungeon-challenge')
    # ---- talk, ten waves without a stop, the new weapon
    play(pg, lambda s: s['page'] == 'ROAD' and not s['story'] and not s['battle'], secs=420)
    waves = sorted(w for e, w in WAVES if e == 'thChallenge')
    assert waves == list(range(1, 11)), f'waves seen {waves}'
    assert pg.evaluate("()=>G.weapons.owned.fang===true&&!G.bossJustice?.active&&!G.challengeUnlocked()"), 'weapon / no court / gone from the arena'
    # ---- he has left the arena
    close_all(pg); pg.evaluate(PLACE, [1, stand, 0]); open_road(pg); shot(pg, 'road-arena-empty')
    assert pg.evaluate("()=>document.querySelector('.dungeon-challenge').hidden"), 'he is still in the arena'
    # ---- the merchant before the turn
    close_all(pg)
    spot = pg.evaluate("async()=>(await import('./src/route-merchant.js')).routeMerchant('th:asia')")
    pg.evaluate(PLACE, [1, [spot[0] - .03, spot[1] + .03], 0]); open_road(pg)
    walk_to(pg, spot, "()=>!document.querySelector('.dungeon-merchant').hidden"); pg.wait_for_timeout(1500); shot(pg, 'road-merchant')
    pg.click('.dungeon-merchant'); pg.wait_for_timeout(1500); shot(pg, 'merchant-shop')
    assert pg.evaluate("()=>!!document.querySelector('dialog[open]')&&!document.querySelector('.dungeon-stage')"), 'no shop'
    close_all(pg); pg.wait_for_timeout(1500); close_all(pg)
    # ---- the cave
    to = pg.evaluate(PLACE, [2, 2, .05]); open_road(pg)
    walk_to(pg, to, "()=>G.notices.length>0||G.storyQueue.length>0")
    play(pg, lambda s: s['page'] == 'ROAD' and not s['story'] and not s['notices'], secs=90)
    assert pg.evaluate("()=>!!G.storySeen['z1-frontier12-father']")
    # ---- the gate: Guan Yu, the fight, the gift, the crossing, Zone 2's first pages
    close_all(pg)
    n = pg.evaluate("async()=>(await import('./src/zone-travel.js')).dungeonStatus(G).route.checkpoints.length")
    pg.evaluate(PLACE, [n, [0, 0], 0])
    end = pg.evaluate("async()=>{const v=await import('./src/dungeon-view.js'),a=G.zoneTravel.active;const e=v.dungeonPoint(.955,'th:asia'),x=v.dungeonPoint(1,'th:asia');a.position={x:e[0],y:e[1]};a.guidePosition=null;return x}")
    open_road(pg)
    walk_to(pg, end, "()=>!document.querySelector('dialog[open] .dungeon-stage')", secs=60)
    hits = [0]
    def arrived(s):
        hits[0] = hits[0] + 1 if s['zone'] == 'asia' and quiet(s) else 0
        return hits[0] >= 8
    play(pg, arrived, secs=200)
    shot(pg, 'zone2')
    return LOG

# the order of the owner's story from meeting Tanthasura to Zone 2 (Thai run)
ORDER = [
    r'^TALK \[ทัณฑสูร\] อ้าว\.\. ยมทัตเจ้าเองเหรอ มาส่งน้องชายสินะ$',
    r'^TALK \[ทัณฑสูร\] ข้าว่างอยู่พอดี',
    r'อาวุธใหม่ .*ฮ่าฮ่า\.\. ข้าแพ้อีกแล้ว',
    r'^REWARD$',
    r'^NOTICE \[เสียงโลหะกระทบกันในถ้ำ\]',
    r'กรงเหล็กกลางถ้ำ .*พวกเจ้าอีกแล้วเหรอ',
    r'ข้าไม่เรียกว่าลูก .*พวกเจ้าไม่เกี่ยว.*แต่ว่า\.\..*พวกเจ้าจงไปซะ',
    r'ครั้งเดียวที่พี่ขอ',
    r'^TALK \[ผู้เฝ้าประตูบูรพา\] .*ยึดมั่นแค่หน้าที่ของตนเอง$',
    r'ข้าชื่อกวนอู \| .*ผู้มาจากดินแดนสุวรรณภูมิ.*ข้าขออนุญาตพาน้องชาย.*ตามหน้าที่ของข้า',
    r'จงแสดงให้ข้าเห็น \| กวนอู: "ข้ายังไม่เชื่อใจใครทั้งนั้น',
    r'ข้าเห็นแล้ว \| .*โอเค\.\. ข้าเห็นแล้ว',
    r'ข้าจะเฝ้าให้ท่าน \| .*สู้เพื่อท่านเสมอ.*ขอบคุณมากครับ',
    r'ก่อนเข้าประตู \| .*ตั้งแต่ก่อนออกเดินทาง',
    r'ที่นี่ไม่ใช่เขตพี่',
    r'เรียกพี่เมื่อต้องการ \| .*อันนี้เปลวไฟของพี่.*ข้ามีงานที่ต้องไปทำต่อ',
    r'^ARRIVAL ',
    r'^ARRIVAL .*ยมบาทน้อยจากสุวรรณภูมิ ข้าจะช่วยให้คำแนะนำ',
]

failed = 0
with sync_playwright() as p:
    browser = p.chromium.launch(channel='chromium', args=['--use-angle=metal', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
    ctx, pg, errs = boot(browser)
    try:
        log = run(pg)
        if args.lang == 'th':
            at = 0
            for rx in ORDER:
                found = next((i for i in range(at, len(log)) if re.search(rx, log[i])), None)
                assert found is not None, f'missing or out of order: {rx}'
                at = found + 1
        twice = [x[:60] for x in log if x != 'REWARD' and log.count(x) > 1]        # two different rewards (the weapon, Guan Yu) share the name
        assert not twice, f'a page came twice: {twice}'
        assert not any('ประตูที่ถูกเปิดจากข้างใน' in x for x in log), 'the cut page is back'
        assert not errs, f'page errors: {errs[:3]}'
        print(f'PASS {args.size} {args.lang}: {len(log)} pages in order, waves 1-10 without a stop', flush=True)
    except Exception as e:
        failed = 1; shot(pg, 'FAIL'); print('FAIL', str(e)[:900], errs[:3], flush=True)
    ctx.close(); browser.close()
server.shutdown()
sys.exit(failed)
