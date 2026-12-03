#!/usr/bin/env python3
"""E4 evidence: opens every room of the four zones in Chromium (Playwright) and writes stills / frame sequences of the room canvas.

  python3 scripts/serve-nocache.py 8794 &                            # from the repo root
  BASE=http://127.0.0.1:8794/index.html python3 scripts/e4-rooms.py shots <outdir> <phase> [zones] [keys]
  BASE=... python3 scripts/e4-rooms.py frames <outdir> <zone> <key> <n> <stepMs>     # n frames of the canvas, stepMs apart (real time)
`__openStation` is not in the game: the script appends one line to ui.js while serving it (page.route), so the game source stays as it is.
Everything is an in-memory fixture (the save file is never written)."""
import importlib.util, os, sys
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('q5', os.path.join(HERE, 'q5-fx-evidence.py'))
q5 = importlib.util.module_from_spec(spec); spec.loader.exec_module(q5)
BASE = os.environ.get('BASE', 'http://127.0.0.1:8794/index.html')
q5.BASE = BASE
ZONES = ['th', 'asia', 'west', 'cyberhell']
KEYS = ['krata', 'dab', 'lokan', 'ngiw', 'lan', 'sawan', 'tarang', 'sala', 'krajok', 'tea', 'canteen']

def hook(route):
    r = route.fetch(); body = r.text() + "\nwindow.__openStation = openStation; window.__openBorderPavilion = openBorderPavilion; window.__openCaveInterior = openCaveInterior;\n"
    route.fulfill(response=r, body=body, headers={**r.headers, 'content-type': 'text/javascript'})

def boot(p, w=1440, h=900, reduced=False):
    browser = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    ctx = browser.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1, reduced_motion='reduce' if reduced else 'no-preference')
    pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.route('**/src/ui.js*', hook)
    pg.goto(BASE); pg.wait_for_timeout(2500)
    pg.click('text=START'); pg.wait_for_timeout(2000)
    pg.click('text=New Game >> nth=0'); pg.wait_for_timeout(2500)
    pg.click('#intro-skip'); pg.wait_for_timeout(1500)
    return browser, pg, errs

def open_room(pg, key, wait=2500):
    pg.evaluate("()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close())}"); pg.wait_for_timeout(900)
    built = key in ('canteen', 'tea')      # these two open as built stations (an emergency tea room is the sleeping scene and closes by itself when HP is full)
    if built:
        pg.evaluate("""async(k)=>{const d=await import('./src/data.js');if(!G.stations.some(s=>s.def.k===k))G.stations.push({def:d.STATIONS.find(s=>s.k===k),slots:[],fire:0,build:0,repair:0});}""", key)
    pg.evaluate("([k,e])=>{window.__openStation(k,e)}", [key, not built]); pg.wait_for_timeout(wait)

class Canvas:
    """the room canvas as a clip of the page (an element screenshot waits for 'stable' and gave up on the tea room)"""
    def __init__(self, pg): self.pg = pg
    def _clip(self): return self.pg.evaluate("()=>{const r=document.querySelector('#st-cv')?.getBoundingClientRect();return r&&r.width?{x:r.x,y:r.y,width:r.width,height:r.height}:null}")
    def screenshot(self, path=None):
        c = self._clip()
        return self.pg.screenshot(clip=c, path=path) if c else None
    def __bool__(self): return bool(self._clip())

def room_canvas(pg):
    return Canvas(pg)

def setup(p, zone, w=1440, h=900, reduced=False):
    browser, pg, errs = boot(p, w, h, reduced)
    pg.evaluate("()=>{for(const k of ['th','asia','west','cyberhell'])G.zoneIntroSeen[k]=true;}")
    q5.goto_zone(pg, zone)
    return browser, pg, errs

def cmd_shots(out, phase, zones=None, keys=None):
    zones = zones.split(',') if zones else ZONES; keys = keys.split(',') if keys else KEYS
    os.makedirs(out, exist_ok=True)
    with sync_playwright() as p:
        for z in zones:
            browser, pg, errs = setup(p, z)
            try:
                for k in keys:
                    open_room(pg, k)
                    cv = room_canvas(pg)
                    if not cv: print(z, k, 'NO CANVAS'); continue
                    cv.screenshot(path=f'{out}/{phase}-{z}-{k}.png'); print(z, k, 'ok', flush=True)
                print(z, 'errors:', errs, flush=True)
            finally:
                browser.close()

def weather(pg, on):
    pg.evaluate(q5.TOGGLE, on); pg.wait_for_timeout(300)

EFFECT_ONLY = """(bg)=>{
  const cv=document.querySelector('#st-cv'); if(!cv) return false;
  const r=cv.getBoundingClientRect(), wx=cv.nextElementSibling?.nextElementSibling;
  document.querySelectorAll('.e4-only').forEach(n=>n.remove());
  const o=document.createElement('div'); o.className='e4-only';
  o.style.cssText=`position:fixed;left:${r.x}px;top:${r.y}px;width:${r.width}px;height:${r.height}px;background:${bg};z-index:2147483000;overflow:hidden`;
  if(wx&&wx.tagName==='CANVAS'&&wx.width){const q=wx.getBoundingClientRect();const c=document.createElement('canvas');c.width=Math.round(q.width);c.height=Math.round(q.height);
    c.style.cssText=`position:absolute;left:${q.x-r.x}px;top:${q.y-r.y}px;width:${q.width}px;height:${q.height}px`;c.getContext('2d').drawImage(wx,0,0,c.width,c.height);o.append(c);}
  (document.querySelector('dialog[open]')||document.body).append(o); return !!(wx&&wx.tagName==='CANVAS');
}"""

def effect_alpha(pg, cv):
    """the weather canvas of the room alone: shot on black and on white -> its alpha (0..1) in room-canvas pixels"""
    import io, numpy as np
    from PIL import Image
    shots = []
    for bg in ('#000', '#fff'):
        has = pg.evaluate(EFFECT_ONLY, bg); pg.wait_for_timeout(60)
        raw = cv.screenshot()
        if not raw: return False, None          # the room closed under us
        shots.append(np.asarray(Image.open(io.BytesIO(raw)).convert('RGB'), dtype=float))
        pg.evaluate("()=>document.querySelectorAll('.e4-only').forEach(n=>n.remove())")
    return has, 1 - (shots[1] - shots[0]).mean(axis=2) / 255.0

def cmd_survey(out, phase, zones=None, keys=None):
    """per room: the room as the player sees it, and the same picture with the weather layer's own coverage painted magenta (where the effect really lands)"""
    import io, numpy as np
    from PIL import Image
    zones = zones.split(',') if zones else ZONES; keys = keys.split(',') if keys else KEYS
    os.makedirs(out, exist_ok=True)
    with sync_playwright() as p:
        for z in zones:
            browser, pg, errs = setup(p, z)
            try:
                for k in keys:
                    shot = None
                    for attempt in range(3):          # a story pop-up or a slow first frame can leave the canvas empty once
                        weather(pg, True); open_room(pg, k, 2400 + 1500 * attempt)
                        cv = room_canvas(pg); shot = cv.screenshot() if cv else None
                        if shot: break
                    if not shot: print(z, k, 'NO CANVAS', flush=True); continue
                    on = Image.open(io.BytesIO(shot)).convert('RGB'); on.save(f'{out}/{phase}-{z}-{k}.png')
                    has, al = effect_alpha(pg, cv)
                    if al is None: print(z, k, 'ROOM CLOSED while measuring', flush=True); continue
                    a = np.asarray(on, dtype=float); m = np.clip(al * 5, 0, 1)[..., None] * .8
                    Image.fromarray((a * (1 - m) + np.array([255, 0, 255]) * m).astype('uint8')).save(f'{out}/{phase}-{z}-{k}-diff.png')
                    print(z, k, 'weather canvas' if has else 'NO weather canvas', 'coverage %.2f%%  mean alpha %.3f' % (100 * (al > .02).mean(), al.mean()), flush=True)
                print(z, 'errors:', errs, flush=True)
            finally:
                browser.close()

BORDERS = [('th', 'asia', 'pavilion-12'), ('asia', 'west', 'pavilion-23'), ('west', 'cyberhell', 'pavilion-34')]
CAVES = [('th', 'cave-th'), ('asia', 'cave-asia'), ('west', 'cave-west')]

def dialog_shot(pg, path=None):
    """the open dialog's box as a clip"""
    c = pg.evaluate("()=>{const r=document.querySelector('dialog[open] .pavilion-interior-scene, dialog[open] .cave-interior-scene')?.getBoundingClientRect();return r&&r.width?{x:r.x,y:r.y,width:r.width,height:r.height}:null}")
    return pg.screenshot(clip=c, path=path) if c else None

def open_border(pg, frm, to, kind):
    pg.evaluate("()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close())"); pg.wait_for_timeout(600)
    if kind.startswith('pavilion'):
        pg.evaluate("""async(to)=>{const zt=await import('./src/zone-travel.js');for(const z of ['th','asia','west','cyberhell'])G.bossCleared[z]=true;G.zoneTravel.active=null;zt.beginDungeon(G,to);window.__openBorderPavilion();}""", to)
    else:
        pg.evaluate("()=>{window.__openCaveInterior(()=>{})}")
    pg.wait_for_timeout(2500)

def cmd_border(out, phase):
    """stills of the three rest pavilions and the three caves, with the effects on (the real dialogs)"""
    os.makedirs(out, exist_ok=True)
    with sync_playwright() as p:
        for frm, to, name in BORDERS:
            browser, pg, errs = setup(p, frm)
            try:
                open_border(pg, frm, to, name); dialog_shot(pg, f'{out}/{phase}-{name}.png'); print(name, 'errors:', errs, flush=True)
            finally: browser.close()
        for z, name in CAVES:
            browser, pg, errs = setup(p, z)
            try:
                open_border(pg, z, None, name); dialog_shot(pg, f'{out}/{phase}-{name}.png'); print(name, 'errors:', errs, flush=True)
            finally: browser.close()

def cmd_frames(out, zone, key, n, step):
    os.makedirs(out, exist_ok=True)
    with sync_playwright() as p:
        browser, pg, errs = setup(p, zone)
        try:
            open_room(pg, key)
            cv = room_canvas(pg)
            for i in range(int(n)):
                cv.screenshot(path=f'{out}/{zone}-{key}-{i:03d}.png'); pg.wait_for_timeout(int(step))
        finally:
            browser.close()

if __name__ == '__main__':
    c = sys.argv[1]
    if c == 'shots': cmd_shots(*sys.argv[2:])
    elif c == 'survey': cmd_survey(*sys.argv[2:])
    elif c == 'border': cmd_border(*sys.argv[2:])
    elif c == 'frames': cmd_frames(*sys.argv[2:])
