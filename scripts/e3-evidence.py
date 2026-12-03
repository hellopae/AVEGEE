#!/usr/bin/env python3
"""E3 evidence: the swaying trees (E3a), the tree shadows at the cliff edge (E3b) and the border torches / windows (E1b), driven in the real game with Chromium (Playwright).

  python3 scripts/serve-nocache.py 8791 &                         # from the repo root (or any static server; BASE overrides the URL)
  python3 scripts/e3-evidence.py gif <zone> <x> <y> <out.gif> [seconds=24] [t0=0] [w=720] [h=520] [step=0.1]
        the town map around map point (x, y) (the player stands there; 1x zoom of the town camera) with a VIRTUAL clock: every frame the game is told the time t0 + k*step,
        so a 24 s gust pattern plays in 240 captures at 10 fps = real speed (the poses change only 10 times a second anyway)
  python3 scripts/e3-evidence.py still <zone> <x> <y> <out.png> [t=0] [w=1100] [h=800]
  python3 scripts/e3-evidence.py border <out-prefix> <label:x:y:zoom> ...  # border 3-4 stills (x, y = route-normalised, zoom 1 or 2), the real route view
  env for gif / still:  FORCE=1.2  forces that gust strength on every tree (evidence of the strongest sway) · REDUCED=1  the browser asks for reduced motion · DPR=2  device pixel ratio
Everything is an in-memory fixture (the save file is never written)."""
import importlib.util, os, sys
from playwright.sync_api import sync_playwright
from PIL import Image
import io

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('e12', os.path.join(HERE, 'e12-fx-evidence.py'))
e12 = importlib.util.module_from_spec(spec); spec.loader.exec_module(e12)
q5 = e12.q5
e12.BASE = os.environ.get('BASE', 'http://127.0.0.1:8791/index.html')

VCLOCK = """(()=>{const o=window.requestAnimationFrame.bind(window);window.__vt=null;
  window.requestAnimationFrame=cb=>o(ts=>cb(window.__vt!=null?window.__vt:ts));})()"""
TWO_FRAMES = "new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(r))))"

def open_town(p, zone, x, y, w, h, vclock=False):
    browser, pg, errs = e12.boot(p, w, h) if not vclock else boot_v(p, w, h)
    pg.add_style_tag(content='dialog{display:none!important}')
    pg.evaluate("()=>{for(const k of ['th','asia','west','cyberhell'])G.zoneIntroSeen[k]=true;}")
    q5.goto_zone(pg, zone)
    pg.evaluate("([x,y])=>{G.player.x=x;G.player.y=y;G.player.tx=x;G.player.ty=y;}", [x, y]); pg.wait_for_timeout(3000)
    if os.environ.get('FORCE'):
        pg.evaluate("async f=>{const W=await import('./src/tree-wind.js');W.windDebug.force=Number(f);}", os.environ['FORCE'])
    return browser, pg, errs

def boot_v(p, w, h):
    browser = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    ctx = browser.new_context(viewport={'width': w, 'height': h}, device_scale_factor=float(os.environ.get('DPR', 1)),
                              reduced_motion='reduce' if os.environ.get('REDUCED') == '1' else 'no-preference')
    ctx.add_init_script(VCLOCK)
    pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(e12.BASE); pg.wait_for_timeout(2500)
    pg.click('text=START'); pg.wait_for_timeout(2000)
    pg.click('text=New Game >> nth=0'); pg.wait_for_timeout(2500)
    pg.click('#intro-skip'); pg.wait_for_timeout(1500)
    return browser, pg, errs

def set_time(pg, t):
    pg.evaluate("t=>{window.__vt=t*1000}", t)
    pg.evaluate(TWO_FRAMES)

def cmd_gif(zone, x, y, out, seconds=24, t0=0, w=720, h=520, step=0.1):
    seconds, t0, w, h, step = float(seconds), float(t0), int(w), int(h), float(step)
    with sync_playwright() as p:
        browser, pg, errs = open_town(p, zone, float(x), float(y), w, h, vclock=True)
        try:
            # one real frame so the clock exists, then freeze it; warm up the bakes before recording
            base = 0.0            # the wind reads the page clock: t0 is the clock itself, so a figure in the notes ("the big gust is at 16 s") is the same on every run
            frames = []
            clip = None
            n = int(seconds / step)
            for k in range(-20, n):
                set_time(pg, base + t0 + max(k, 0) * step)
                if k < 0: continue
                png = pg.screenshot()
                frames.append(Image.open(io.BytesIO(png)).convert('RGB'))
            small = [f.convert('P', palette=Image.ADAPTIVE, colors=128) for f in frames]
            small[0].save(out, save_all=True, append_images=small[1:], duration=int(step * 1000), loop=0, optimize=False)
            print('wrote', out, len(frames), 'frames', os.path.getsize(out) // 1024, 'KB; errors:', errs)
        finally:
            browser.close()

def cmd_still(zone, x, y, out, t=0, w=1100, h=800):
    w, h = int(w), int(h)
    with sync_playwright() as p:
        browser, pg, errs = open_town(p, zone, float(x), float(y), w, h, vclock=True)
        try:
            base = 0.0
            for k in range(20): set_time(pg, base + float(t) - 2 + k * .1)
            set_time(pg, base + float(t))
            pg.screenshot(path=out); print('wrote', out, errs)
        finally:
            browser.close()

def cmd_border(out, *spots):
    """the real border 3-4 route view at the given spots (label:x:y:zoom), with the virtual clock off (real time), Playwright stills"""
    with sync_playwright() as p:
        browser, pg, errs = e12.boot(p, 1440, 900)
        try:
            pg.evaluate("()=>{for(const k of ['th','asia','west','cyberhell'])G.zoneIntroSeen[k]=true;}")
            q5.goto_zone(pg, 'west')
            for sp in spots:
                label, x, y, zoom = sp.split(':')
                e12.mount(pg, 'cyberhell', float(x), float(y))
                e12.zoom_to(pg, int(zoom) - 1)
                pg.wait_for_timeout(1500)
                pg.screenshot(path=f'{out}-{label}-{zoom}x.png'); print('wrote', f'{out}-{label}-{zoom}x.png')
            print('errors', errs)
        finally:
            browser.close()

if __name__ == '__main__':
    cmd, args = sys.argv[1], sys.argv[2:]
    {'gif': cmd_gif, 'still': cmd_still, 'border': cmd_border}[cmd](*args)
