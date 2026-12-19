"""TK2 evidence: the talk portraits sit above the team ring and its "จัดทีม" button; the ring is dimmed + inert while talking, live again after.
  python3 scripts/serve-nocache.py 8942 &   then   python3 scripts/tk2-evidence.py <outdir>   (BASE overrides the page URL)

(helpers below are the TK1 ones)

TK1 evidence: drives the real game in Chromium (Playwright) and checks the half-body talk box (src/talk-box.js).

  python3 scripts/serve-nocache.py 8942 &          # from the repo root
  python3 scripts/tk1-evidence.py <outdir>         # BASE overrides the page URL
Prints PASS/FAIL per behaviour and writes the screenshots into <outdir>. Everything is an in-memory fixture (no save is written)."""
import os, sys
from playwright.sync_api import sync_playwright

BASE = os.environ.get('BASE', 'http://127.0.0.1:8942/index.html')
OUT = sys.argv[1] if len(sys.argv) > 1 else 'tk1-shots'
os.makedirs(OUT, exist_ok=True)
fails = []


def check(name, ok, detail=''):
    print(('PASS ' if ok else 'FAIL ') + name + (f'  [{detail}]' if detail else ''), flush=True)
    if not ok:
        fails.append(name)


def boot(p, w, h):
    browser = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    ctx = browser.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1)
    pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(BASE, wait_until='commit')
    enter, start = pg.locator('#enter-button'), pg.locator('#t-start')
    pg.locator('#enter-button:visible, #splash.playing:visible, #t-start:visible').first.wait_for(timeout=180000)
    if enter.is_visible():
        enter.click()
    start.click(timeout=60000)
    pg.locator('[data-save-slot]').first.click()
    pg.locator('#intro-skip').click(timeout=60000)
    pg.wait_for_timeout(2000)
    return browser, pg, errs


def dismiss(pg):
    for _ in range(10):
        n = pg.evaluate("()=>{const ds=[...document.querySelectorAll('dialog[open]')];ds.forEach(d=>d.close());return ds.length}")
        pg.wait_for_timeout(400)
        if not n:
            break


def stage(pg):
    return pg.evaluate("""()=>{const s=document.getElementById('talk-stage');if(!s)return null;
      const r=e=>{const b=e?.getBoundingClientRect();return b?[Math.round(b.left),Math.round(b.top),Math.round(b.width),Math.round(b.height)]:null};
      return {speaker:s.dataset.speaker,done:s.classList.contains('done'),name:s.querySelector('.tk-name span')?.textContent,
        shown:s.querySelector('.tk-shown').textContent,rest:s.querySelector('.tk-rest').textContent,next:s.querySelector('.tk-next').textContent,
        quest:!!s.querySelector('[data-quest-owner]'),
        hero:{hidden:s.querySelector('.tk-hero').hidden,profile:s.querySelector('.tk-hero').classList.contains('profile'),src:s.querySelector('.tk-hero img').getAttribute('src'),rect:r(s.querySelector('.tk-hero'))},
        npc:{hidden:s.querySelector('.tk-npc').hidden,profile:s.querySelector('.tk-npc').classList.contains('profile'),src:s.querySelector('.tk-npc img').getAttribute('src'),rect:r(s.querySelector('.tk-npc'))},
        box:r(s.querySelector('.tk-box')),
        bright:[getComputedStyle(s.querySelector('.tk-hero img')).filter,getComputedStyle(s.querySelector('.tk-npc img')).filter]}}""")


def tap(pg):
    b = pg.evaluate("()=>{const r=document.querySelector('.tk-line').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}")
    pg.mouse.click(b[0], b[1])
    pg.wait_for_timeout(150)


def open_by_key(pg, tid):
    """Put Yama next to the target and press E (the same path as the 💬 button). Tries a few spots: a build spot or a station
    next to the target would win the key and open its own dialog instead (that dialog is closed again)."""
    for dx, dy in [(-30, 0), (30, 0), (0, 45), (0, -45), (-50, 35), (50, -35), (-60, -30), (60, 30), (-45, -45), (45, 45), (-65, 0), (65, 0), (0, 60), (0, -60), (-20, 20), (20, -20)] + [(round(r * c), round(r * sn)) for r in (50, 62) for c, sn in ((1, 0), (.7, .7), (0, 1), (-.7, .7), (-1, 0), (-.7, -.7), (0, -1), (.7, -.7))]:
        ok = pg.evaluate("""async([tid,dx,dy])=>{const t=await import('./src/talk.js');const tg=t.findTalkTarget(G,tid,{});
          if(!tg)return false;G.player.x=tg.x+dx;G.player.y=tg.y+dy;G.player.tx=null;G.player.path=null;return true}""", [tid, dx, dy])
        if not ok:
            return False
        pg.wait_for_timeout(500)
        pg.keyboard.press('e'); pg.wait_for_timeout(600)
        if stage(pg):
            return True
        dismiss(pg)
    return False


def open_by_click(pg, tid):
    """Fallback when a station/build spot beside the character wins the E key / the click: the character roams, so retry a few
    times with different click spots on the figure (onSceneClick: stations are hit-tested before characters)."""
    for attempt in range(5):
        for oy, ox in ((-30, 0), (-50, 0), (-70, 0), (-40, -12), (-40, 12), (-60, -12), (-60, 12)):
            pg.evaluate("async(tid)=>{const t=await import('./src/talk.js');const tg=t.findTalkTarget(G,tid,{});G.player.x=tg.x-30;G.player.y=tg.y+10;G.player.tx=null;G.player.path=null}", tid)
            pg.wait_for_timeout(400)
            pos = pg.evaluate("async([tid,oy,ox])=>{const t=await import('./src/talk.js');const tg=t.findTalkTarget(G,tid,{});return window.__sceneToClient(tg.x+ox,tg.y+oy)}", [tid, oy, ox])
            pg.mouse.click(pos[0], pos[1]); pg.wait_for_timeout(1200)
            if stage(pg):
                return True
            dismiss(pg); pg.evaluate("()=>{G.paused=false}")
        pg.wait_for_timeout(2500)
    return False


def close_if_open(pg):
    if stage(pg):
        pg.keyboard.press('Escape'); pg.wait_for_timeout(300)


def ring_state(pg):
    """Hit-test every team-ring button/member centre: which layer is on top there?"""
    return pg.evaluate("""()=>{const th=document.getElementById('team-hud');
      const hits=[...th.querySelectorAll('button, .team-member')].map(b=>{const r=b.getBoundingClientRect();const e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
        return {what:(b.textContent||b.className).trim().slice(0,8),at:[Math.round(r.left),Math.round(r.top)],top:e?(e.closest('#talk-stage')?'talk':e.closest('#team-hud')?'RING':e.tagName+'.'+(e.className||'').toString().slice(0,20)):null}});
      const cs=getComputedStyle(th);
      return {inert:th.hasAttribute('inert'),filter:cs.filter,display:cs.display,visibility:cs.visibility,rect:(r=>[Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)])(th.getBoundingClientRect()),hits,
        zStage:getComputedStyle(document.getElementById('talk-stage')||document.body).zIndex}}""")


UNDER = ['#team-hud', '.hud-bottom-left', '.map-controls', '#town-action', '.fabs']
KEEP = ['.hud-res', '.hud-top-right', '#town-map-panel']   # stay live while talking


def hud_state(pg):
    """Every under-portrait HUD: inert flag, filter, and whether any button/member inside is still hit-testable. KEEP = top bar / pause+settings / minimap."""
    return pg.evaluate("""([under,keep])=>{
      const st=sel=>[...document.querySelectorAll(sel)].map(e=>({sel,inert:e.hasAttribute('inert'),filter:getComputedStyle(e).filter,shown:getComputedStyle(e).display!=='none'&&e.getBoundingClientRect().width>0}));
      const hit=[];for(const sel of under)for(const b of document.querySelectorAll(sel+' button, '+sel+' .team-member, '+sel+'.fab')){
        const r=b.getBoundingClientRect();if(!r.width||!r.height||getComputedStyle(b).visibility==='hidden')continue;
        const e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);if(e&&e.closest(sel)&&!e.closest('#talk-stage'))hit.push(sel+' '+(b.id||b.className||b.textContent).toString().trim().slice(0,14))}
      return {under:under.flatMap(st),keep:keep.flatMap(st),hit}}""", [UNDER, KEEP])


def manage_button_centre(pg):
    return pg.evaluate("()=>{const b=document.querySelector('#team-hud [data-team-manage]');const r=b.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}")


def dlg_open(pg):
    return pg.evaluate("()=>document.querySelectorAll('dialog[open]').length")


def check_talk(pg, tid, shot, label):
    ok = open_by_key(pg, tid) or open_by_click(pg, tid)
    check(f'{label}: {tid} talk opens', ok)
    if not ok:
        return
    pg.wait_for_timeout(2600)
    r = ring_state(pg); s = stage(pg)
    check(f'{label}: ring is NOT hidden (displayed, visible)', r['display'] != 'none' and r['visibility'] == 'visible' and r['rect'][2] > 200, str(r['rect']))
    check(f'{label}: ring is dimmed under the portraits', 'brightness(0.45)' in r['filter'], r['filter'])
    check(f'{label}: ring is inert while talking', r['inert'])
    bad = [h for h in r['hits'] if h['top'] == 'RING']
    check(f'{label}: nothing in the ring is hit-testable (no click goes through)', not bad, str(bad))
    h = hud_state(pg)
    check(f'{label}: all under-portrait HUD (ring, Yama card/book/bag, court buttons, town action, fab) inert', h['under'] and all(x['inert'] for x in h['under']), str([x['sel'] for x in h['under'] if not x['inert']]))
    check(f'{label}: and dimmed (those that are on screen)', all('brightness(0.45)' in x['filter'] for x in h['under'] if x['shown']), str([(x['sel'], x['filter']) for x in h['under'] if x['shown']]))
    check(f'{label}: no button of them is hit-testable', not h['hit'], str(h['hit']))
    check(f'{label}: top bar / pause+settings / minimap NOT inert and not dimmed', h['keep'] and all(not x['inert'] and x['filter'] == 'none' for x in h['keep']), str(h['keep']))
    bag = pg.evaluate("()=>{const r=document.getElementById('hud-bag').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}")
    check(f'{label}: portrait size unchanged (npc 540 px high on the bottom edge)', (s['npc']['hidden'] or (s['npc']['rect'][3] == 540 and s['npc']['rect'][1] + 540 == 1080)), str(s['npc']['rect']))
    pg.screenshot(path=f'{OUT}/{shot}')   # before the click below: that click walks Yama away and the talk closes by distance
    # real click on the "จัดทีม" spot must not open the team dialog
    x, y = manage_button_centre(pg)
    pg.mouse.click(x, y); pg.wait_for_timeout(600)
    check(f'{label}: clicking the จัดทีม spot opens no dialog', dlg_open(pg) == 0, str(dlg_open(pg)))
    # the box can close by itself (the character walks off), so the page records whether the box existed AT the moment of the real click
    pg.evaluate("()=>{window.__tk2=null;document.addEventListener('mousedown',()=>{window.__tk2=!!document.getElementById('talk-stage')},{capture:true,once:true})}")
    pg.mouse.click(bag[0], bag[1]); pg.wait_for_timeout(600)
    was_open = pg.evaluate("()=>window.__tk2")
    d = pg.evaluate("()=>[...document.querySelectorAll('dialog[open]')].map(d=>d.id+'|'+d.className).join(';')")
    if was_open:
        check(f'{label}: clicking the bag spot (bottom left) while talking opens no bag dialog', '|bag' not in d, d)
    else:
        print(f'  skip bag click ({label}): the talk had already closed by itself at click time', flush=True)
    dismiss(pg)
    # close (Escape) -> ring live again
    if stage(pg):
        pg.keyboard.press('Escape'); pg.wait_for_timeout(400)
    check(f'{label}: talk closed', stage(pg) is None)
    r2 = ring_state(pg)
    check(f'{label}: after closing the ring is not inert and not dimmed', not r2['inert'] and r2['filter'] == 'none', f"{r2['inert']} {r2['filter']}")
    h2 = hud_state(pg)
    check(f'{label}: after closing no HUD is inert or dimmed', not any(x['inert'] or x['filter'] != 'none' for x in h2['under']), str([x for x in h2['under'] if x['inert'] or x['filter'] != 'none']))
    pg.mouse.click(bag[0], bag[1]); pg.wait_for_timeout(700)
    check(f'{label}: after closing the bag opens again', dlg_open(pg) >= 1, str(dlg_open(pg)))
    dismiss(pg); pg.evaluate("()=>{G.paused=false}")
    x, y = manage_button_centre(pg)
    pg.mouse.click(x, y); pg.wait_for_timeout(900)
    check(f'{label}: after closing, จัดทีม opens the team dialog', dlg_open(pg) >= 1, str(dlg_open(pg)))
    dismiss(pg); pg.evaluate("()=>{G.paused=false}")


def go_zone(pg, zone):
    pg.evaluate("""async(k)=>{const z=G.zoneTravel;for(const q of ['th','asia','west','cyberhell']){z.visited[q]=true;z.ports[q]=true;}
      const p=G.harbourPoint();G.player.x=p.x;G.player.y=p.y;G.player.tx=p.x;G.player.ty=p.y;if(G.zone!==k)G.moveZone(k);}""", zone)
    pg.wait_for_timeout(2500); dismiss(pg)
    return pg.evaluate("()=>G.zone")


with sync_playwright() as p:
    browser, pg, errs = boot(p, 1920, 1080)
    dismiss(pg)
    pg.evaluate("()=>{G.coin=50000;G.zoneEvents.th.frontierBreach='cleared';['taan','boon','plerng','kan','dam'].forEach(k=>G.hire(k));G.hireGuard();G.hireWorker();G.outfitsOwned=['th','asia','west','cyberhell'];}"); pg.wait_for_timeout(800); dismiss(pg)
    pg.evaluate("()=>{G.paused=false}")
    check_talk(pg, 'crew:taan', '01-city-zone1-taan.png', 'zone1 city')
    check_talk(pg, 'guard:0', '02-zone1-guard.png', 'zone1 guard')
    wid = pg.evaluate("async()=>{const t=await import('./src/talk.js');return t.talkTargets(G,{}).filter(x=>x.kind==='worker').map(x=>x.id)[0]||null}")
    if wid:
        check_talk(pg, wid, '03-zone1-worker.png', 'zone1 worker (profile frame)')
    z = go_zone(pg, 'asia'); check('moved to asia', z == 'asia', z)
    pg.evaluate("()=>{G.coin=50000;['taan','boon','plerng','kan','dam'].forEach(k=>G.hire(k));G.paused=false;G.setOutfit('asia')}"); pg.wait_for_timeout(1500); dismiss(pg)
    keys = pg.evaluate("async()=>{const t=await import('./src/talk.js');return t.talkTargets(G,{}).filter(x=>x.kind==='crew').map(x=>x.id)}")
    print('  crew talkable in asia', keys, flush=True)
    if keys:
        check_talk(pg, keys[0], '04-asia-crew.png', 'asia city')
    # the box is closed by other rules too (walk away / dialog) - the ring must come back each time
    pg.evaluate("()=>{G.paused=false}")
    z = go_zone(pg, 'th'); pg.evaluate("()=>{G.paused=false}")
    if open_by_key(pg, 'crew:taan') or open_by_click(pg, 'crew:taan'):
        pg.evaluate("()=>{G.player.x+=900;G.player.y+=0}"); pg.wait_for_timeout(1200)
        check('walking away closes the talk and releases the ring', stage(pg) is None and not ring_state(pg)['inert'], str(ring_state(pg)['inert']))
    check('no page errors', not errs, str(errs[:3]))
    browser.close()

print('FAILED: ' + ', '.join(fails) if fails else 'ALL PASS')
sys.exit(1 if fails else 0)
