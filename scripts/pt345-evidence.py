"""PT3-5 merge evidence (1920x1080): talks in zone 2 / 3 / 4 show that zone's half-body pictures, and a worker talk shows worker-<zone>.

  python3 scripts/serve-nocache.py 8942 &          # from the repo root
  python3 scripts/pt345-evidence.py <outdir>       # BASE overrides the page URL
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



def go_zone(pg, zone):
    pg.evaluate("""async(k)=>{const z=G.zoneTravel;for(const q of ['th','asia','west','cyberhell']){z.visited[q]=true;z.ports[q]=true;}
      const p=G.harbourPoint();G.player.x=p.x;G.player.y=p.y;G.player.tx=p.x;G.player.ty=p.y;if(G.zone!==k)G.moveZone(k);}""", zone)
    pg.wait_for_timeout(2500); dismiss(pg)
    return pg.evaluate("()=>G.zone")


with sync_playwright() as p:
    browser, pg, errs = boot(p, 1920, 1080)
    dismiss(pg)
    pg.evaluate("()=>{G.coin=50000;G.zoneEvents.th.frontierBreach='cleared';['taan','boon','plerng','kan','dam'].forEach(k=>G.hire(k));G.hireWorker();G.outfitsOwned=['th','asia','west','cyberhell'];}"); pg.wait_for_timeout(800); dismiss(pg)
    plan = [('asia', 'taan', '01-asia'), ('west', 'plerng', '02-west'), ('cyberhell', 'dam', '03-cyberhell')]
    only = os.environ.get('ZONES')
    for zone, want, name in [x for x in plan if not only or x[0] in only.split(',')]:
        z = go_zone(pg, zone)
        check(f'moved to {zone}', z == zone, z)
        pg.evaluate("()=>{G.zoneEvents.west={...G.zoneEvents.west,westHypnotized:'cleared'};G.zoneEvents.cyberhell={...G.zoneEvents.cyberhell,cyberRescue:'cleared'}}")   # story fixture: the west crew are not hypnotised any more
        pg.evaluate("()=>{G.coin=50000;['taan','boon','plerng','kan','dam'].forEach(k=>G.hire(k));G.hireWorker();}"); pg.wait_for_timeout(1500); dismiss(pg)   # every branch has its own roster
        pg.evaluate("(k)=>{G.paused=false;G.setOutfit(k)}", zone)   # Yama's own picture follows the chosen outfit (not the zone) - evidence wears the zone's outfit
        pg.wait_for_timeout(800)
        keys = pg.evaluate("async()=>{const t=await import('./src/talk.js');return t.talkTargets(G,{}).filter(x=>x.kind==='crew').map(x=>x.key)}")
        print('  crew talkable in', zone, keys, flush=True)
        order = ([want] if want in keys else []) + [k for k in keys if k != want]   # the wanted one first; a station / build spot beside a character can win the key, so try the others
        ok = False
        for key in order:
            tid = f'crew:{key}'
            ok = open_by_key(pg, tid)
            if ok: break
        if not ok and order:
            key = order[0]; tid = f'crew:{key}'; ok = open_by_click(pg, tid)
        name = f'{name}-{key}.png'
        check(f'{zone}: {tid} talk opens', ok)
        if ok:
            pg.wait_for_timeout(2600); s = stage(pg)
            check(f'{zone}: npc is {key}-{zone}-normal (own zone, not th, not profile)', not s['npc']['profile'] and s['npc']['src'].startswith(f'img/talk/{key}-{zone}-normal.webp'), str(s['npc']['src']))
            check(f'{zone}: Yama picture is a half-body', not s['hero']['profile'] and '/yama-' in s['hero']['src'], str(s['hero']['src']))
            check(f'{zone}: npc picture 540px high on the screen bottom', s['npc']['rect'][3] == 540 and s['npc']['rect'][1] + 540 == 1080, str(s['npc']['rect']))
            pg.screenshot(path=f'{OUT}/{name}'); close_if_open(pg)
        # worker talk in the current zone (west = also worker shots)
        if zone == 'cyberhell':
            wid = pg.evaluate("async()=>{const t=await import('./src/talk.js');return t.talkTargets(G,{}).filter(x=>x.kind==='worker').map(x=>x.id)[0]||null}")
            check('worker is a talk target', bool(wid))
            if wid:
                open_by_key(pg, wid) or open_by_click(pg, wid); pg.wait_for_timeout(2600); s = stage(pg)
                check(f'worker ({zone}): worker-{zone}-normal picture', bool(s) and not s['npc']['hidden'] and not s['npc']['profile'] and s['npc']['src'].startswith(f'img/talk/worker-{zone}-normal.webp'), str(s and s['npc']))
                pg.screenshot(path=f'{OUT}/04-worker-{zone}.png'); close_if_open(pg)
    check('no page errors', not errs, str(errs[:3]))
    browser.close()

print('FAILED: ' + ', '.join(fails) if fails else 'ALL PASS')
sys.exit(1 if fails else 0)
