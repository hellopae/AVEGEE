"""E12 evidence: mounts the real border-route view (src/dungeon-view.js) at a chosen position / zoom in Chromium (Playwright).

  python3 scripts/serve-nocache.py 8791 &                      # from the repo root
  python3 scripts/e12-fx-evidence.py shots <outdir> <phase> [routes] [w] [h]   # 1x and 2x stills of every route at the spots in SPOTS
  python3 scripts/e12-fx-evidence.py probe <route>            # prints what is mounted (debug)
Everything is an in-memory fixture (the save file is never written). BASE overrides the server URL.
Reuses the boot/goto/open helpers of q5-fx-evidence.py."""
import importlib.util, os, sys
BASE = os.environ.get('BASE', 'http://127.0.0.1:8791/index.html')
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('q5', os.path.join(HERE, 'q5-fx-evidence.py'))
q5 = importlib.util.module_from_spec(spec); spec.loader.exec_module(q5)

def boot(p, w=1440, h=900, reduced=False, video_dir=None):
    browser = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    ctx = browser.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1,
                              reduced_motion='reduce' if reduced else 'no-preference',
                              **({'record_video_dir': video_dir, 'record_video_size': {'width': w, 'height': h}} if video_dir else {}))
    pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(BASE, wait_until='commit')
    enter = pg.locator('#enter-button')
    start = pg.locator('#t-start')
    pg.locator('#enter-button:visible, #splash.playing:visible, #t-start:visible').first.wait_for(timeout=180000)
    if enter.is_visible():
        enter.click()
    start.click(timeout=60000)
    pg.locator('[data-save-slot]').first.click()
    pg.locator('#intro-skip').click(timeout=60000)
    pg.add_style_tag(content='dialog{display:none!important}')   # story / notice pop-ups never cover the evidence
    return browser, pg, errs

ROUTES = {'12': ('th', 'asia'), '23': ('asia', 'west'), '34': ('west', 'cyberhell')}
# (label, x, y) in route-normalised coordinates; edited as the picture is inspected
SPOTS = {'12': [('start', .12, .22), ('mid', .5, .4), ('end', .88, .8)],
         '23': [('start', .1, .5), ('cave', .55, .62), ('end', .85, .3)],
         '34': [('start', .1, .5), ('colosseum', .5, .6), ('end', .85, .3)]}

MOUNT = """async([to,x,y,level])=>{
  const zt=await import('./src/zone-travel.js');const dv=await import('./src/dungeon-view.js');
  for(const z of ['th','asia','west','cyberhell'])G.bossCleared[z]=true;
  if(window.__e12){window.__e12();window.__e12=null;document.querySelectorAll('.e12-host').forEach(n=>n.remove());}
  document.querySelectorAll('dialog[open]').forEach(d=>d.close());
  const st=G.zoneTravel;st.active=null;
  const ok=zt.beginDungeon(G,to);const a=G.zoneTravel.active;if(!a)return 'no-active '+ok;
  const def=zt.dungeonStatus(G);
  const route=def?.route||null;
  if(route){a.checkpoint=route.checkpoints.length;a.cleared=route.checkpoints.map(c=>c.id);}
  a.position={x,y};
  const host=document.createElement('div');host.className='e12-host';host.style.cssText='position:fixed;inset:0;z-index:99999;background:#000';document.body.append(host);
  window.__e12=dv.mountDungeonView(host,G,{});
  return 'ok '+(zt.dungeonStatus(G)?.ready);
}"""

def mount(pg, to, x, y):
    r = pg.evaluate(MOUNT, [to, x, y, 0]); pg.wait_for_timeout(3500); return r

def zoom_to(pg, n):
    for _ in range(3):
        pg.evaluate("()=>document.querySelector('.e12-host [data-zoom=less]')?.click()")
    for _ in range(n):
        pg.evaluate("()=>document.querySelector('.e12-host [data-zoom=more]')?.click()")
    pg.evaluate("()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close())")
    pg.wait_for_timeout(1200)

def cmd_shots(out, phase, routes=None, w=1440, h=900):
    routes = routes.split(',') if routes else list(ROUTES)
    os.makedirs(out, exist_ok=True)
    with sync_playwright() as p:
        for r in routes:
            frm, to = ROUTES[r]
            browser, pg, errs = boot(p, int(w), int(h))
            try:
                pg.evaluate("()=>{for(const k of ['th','asia','west','cyberhell'])G.zoneIntroSeen[k]=true;}")
                q5.goto_zone(pg, frm)
                print(r, mount(pg, to, *SPOTS[r][0][1:]), flush=True)
                for label, x, y in SPOTS[r]:
                    pg.evaluate("([x,y])=>{const a=G.zoneTravel.active;a.position={x,y};}", [x, y])
                    mount(pg, to, x, y)
                    for lvl in (0, 1):
                        zoom_to(pg, lvl)
                        pg.screenshot(path=f'{out}/{phase}-{r}-{label}-{lvl + 1}x.png')
                print(r, 'errors:', errs, flush=True)
            finally:
                browser.close()

if __name__ == '__main__':
    cmd = sys.argv[1]
    {'shots': cmd_shots}[cmd](*sys.argv[2:])
