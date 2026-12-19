"""TK1+PT2 merge evidence (1920x1080 talks with the zone-1 team half-body pictures; box must hide the HUD):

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


with sync_playwright() as p:
    browser, pg, errs = boot(p, 1920, 1080)
    dismiss(pg)
    pg.evaluate("()=>{G.coin=5000;G.zoneEvents.th.frontierBreach='cleared';G.hire('plerng');G.hire('dam');G.hireGuard();G.hireWorker();}"); pg.wait_for_timeout(800); dismiss(pg)
    pg.evaluate("()=>{G.paused=false}")
    shots = [('crew:taan', 'taan-th-normal', '01-taan-halfbody.png'), ('crew:plerng', 'plerng-th-normal', '02-plerng-halfbody.png'), ('guard:0', 'guard-th-normal', '03-guard-halfbody.png')]
    for tid, pic, name in shots:
        ok = open_by_key(pg, tid) or open_by_click(pg, tid)
        check(f'{tid} talk opens', ok)
        if not ok:
            continue
        pg.wait_for_timeout(2600); s = stage(pg)
        check(f'{tid}: half-body {pic} (not the profile frame)', not s['npc']['profile'] and s['npc']['src'].startswith(f'img/talk/{pic}.webp'), str(s['npc']))
        check(f'{tid}: Yama half-body left', not s['hero']['profile'] and 'yama-th-normal' in s['hero']['src'], str(s['hero']['src']))
        check(f'{tid}: npc picture 540px high, bottom on the screen edge', s['npc']['rect'][3] == 540 and s['npc']['rect'][1] + 540 == 1080, str(s['npc']['rect']))
        bg = pg.evaluate("()=>getComputedStyle(document.querySelector('.tk-box')).backgroundColor")
        check(f'{tid}: box background is fully opaque', bg in ('rgb(12, 6, 9)',), bg)
        # the box really is the top layer over its own rectangle: nothing from the HUD is painted above it
        top = pg.evaluate("""()=>{const b=document.querySelector('.tk-box').getBoundingClientRect();const pts=[[.12,.5],[.5,.7],[.88,.5],[.3,.85],[.7,.85]];
          return pts.map(([a,c])=>{const e=document.elementFromPoint(b.left+b.width*a,b.top+b.height*c);return !!e?.closest('.tk-box')})}""")
        check(f'{tid}: only the talk box is hit/painted inside its rectangle', all(top), str(top))
        pg.screenshot(path=f'{OUT}/{name}')
        close_if_open(pg)
    wid = pg.evaluate("async()=>{const t=await import('./src/talk.js');return t.talkTargets(G,{}).filter(x=>x.kind==='worker').map(x=>x.id)[0]||null}")
    check('worker is a talk target', bool(wid))
    if wid:
        open_by_key(pg, wid); pg.wait_for_timeout(2600); s = stage(pg)
        check('worker: Yama left, no npc picture', bool(s) and s['npc']['hidden'] and not s['hero']['hidden'], str(s and s['npc']))
        pg.screenshot(path=f'{OUT}/04-worker-no-portrait.png'); close_if_open(pg)
    # quest button still clickable (box opaque must not block it)
    pg.evaluate("()=>{G.gameCompleted=true}")
    has = pg.evaluate("async()=>{const q=await import('./src/quest-panels.js');return ['dam','guard','taan','plerng'].map(k=>[k,q.questOwnerButtonHtml(G,k)?1:0])}")
    owner = None
    for k, v in has:
        if v and open_by_key(pg, 'guard:0' if k == 'guard' else f'crew:{k}'):
            owner = k; break
        close_if_open(pg)
    if owner:
        pg.locator('[data-quest-owner]').first.click(); pg.wait_for_timeout(500)
        check('quest button still works under the opaque box', stage(pg) is None and pg.evaluate("()=>!!document.querySelector('dialog[open]')"), owner)
    else:
        check('quest button (owner found)', False, str(has))
    check('no page errors', not errs, str(errs[:3]))
    browser.close()

print('FAILED: ' + ', '.join(fails) if fails else 'ALL PASS')
sys.exit(1 if fails else 0)
