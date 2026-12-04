#!/usr/bin/env python3
"""N2 evidence for the owner's picture m4 (zone 2, the red arch bridge in the upper right): the same spot on main (before) and on the branch (after), plus a ~10 s walk across.

  BEFORE=http://127.0.0.1:8797/index.html AFTER=http://127.0.0.1:8796/index.html python3 scripts/n2-m4-compare.py <out-dir> [w=1440] [h=900]
  per side: <side>-m4-spot.png (Yama where m4 shows her, bridge zoomed 3x), <side>-cross.mp4 (~10 s of real-time video: real mouse clicks west landing <-> east landing, over and over, the whole screen, the camera follows her)"""
import importlib.util, io, os, sys, math, time
HERE = os.path.dirname(os.path.abspath(__file__))
os.environ.setdefault('BASE', 'http://127.0.0.1:8796/index.html')
spec = importlib.util.spec_from_file_location('n1', os.path.join(HERE, 'n1-walk-check.py'))
n1 = importlib.util.module_from_spec(spec); spec.loader.exec_module(n1)
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw

W_LAND, E_LAND = [2790.9, 461.6], [3156.6, 449.8]       # the two landings of the arch (they did not move)
RECT = [2790, 360, 3170, 480]                            # world box shown in the clips

def crop_box(pg):
    a = pg.evaluate("([x,y])=>window.__sceneToClient(x,y)", [RECT[0], RECT[1]]); b = pg.evaluate("([x,y])=>window.__sceneToClient(x,y)", [RECT[2], RECT[3]])
    return int(a[0]), int(a[1]), int(b[0]), int(b[1])

def boot_video(p, base, w, h, vdir):
    """like n1.boot_town('asia') but the page is recorded (Playwright video, real time, 25 fps)"""
    n1.e12.BASE = base
    browser, pg, errs = n1.e12.boot(p, w, h, video_dir=vdir)
    pg.evaluate("()=>{for(const k of ['th','asia','west','cyberhell'])G.zoneIntroSeen[k]=true;}")
    n1.q5.goto_zone(pg, 'asia'); pg.wait_for_timeout(1500); n1.dismiss(pg); pg.evaluate("()=>{G.paused=false}")
    return browser, pg, errs

def side(p, base, tag, out, w, h):
    vdir = os.path.join(out, '_video-' + tag)
    t_boot = time.time()
    browser, pg, errs = boot_video(p, base, w, h, vdir)
    try:
        # m4: Yama on the left part of the arch, on the line her feet had in the picture (x about 2930, near the old centre line of the strip)
        n1.place_town(pg, [2930, 409]); pg.wait_for_timeout(2500)
        pos = pg.evaluate("()=>[G.player.x,G.player.y]")
        box = crop_box(pg)
        im = Image.open(io.BytesIO(pg.screenshot())).convert('RGB').crop(box)
        im = im.resize((im.width * 2, im.height * 2), Image.LANCZOS)
        ImageDraw.Draw(im).text((6, 6), f'{tag}: Yama foot=({pos[0]:.0f},{pos[1]:.0f})', fill=(255, 255, 0))
        im.save(f'{out}/{tag}-m4-spot.png')
        # the crossing: real clicks, west landing -> east -> west -> ... for about 10 s of real time (the video is real time: the game walks ~350 units a second here)
        n1.place_town(pg, W_LAND); pg.wait_for_timeout(1500); n1.dismiss(pg); pg.evaluate("()=>{G.paused=false}")
        box = crop_box(pg)
        t_walk = time.time(); legs = []
        goals = [E_LAND, W_LAND]
        k = 0
        while time.time() - t_walk < 10.5:
            goal = goals[k % 2]; k += 1
            c = n1.on_screen(pg, goal)
            pg.evaluate("([x,y])=>{for(let q=0;q<6;q++){const e=document.elementFromPoint(x,y);if(!e||e.tagName==='CANVAS')break;e.style.pointerEvents='none';}}", c)
            pg.mouse.click(c[0], c[1]); t0 = time.time()
            while time.time() - t0 < 6:
                pg.wait_for_timeout(100)
                pos = pg.evaluate("()=>[G.player.x,G.player.y]")
                if pg.evaluate("()=>document.querySelectorAll('dialog[open]').length"): n1.dismiss(pg); pg.evaluate("()=>{G.paused=false}"); pg.mouse.click(c[0], c[1])
                if math.hypot(pos[0] - goal[0], pos[1] - goal[1]) < 14: break
            legs.append(round(time.time() - t0, 2)); pg.wait_for_timeout(500)
        t_end = time.time()
        vid = pg.video
    finally:
        browser.close()                       # the video is finished when the context closes
    src = vid.path()
    ss = max(0, t_walk - t_boot - 0.2)
    x0, y0, x1, y1 = box
    cw, ch = (x1 - x0) // 2 * 2, (y1 - y0) // 2 * 2
    dst = f'{out}/{tag}-cross.mp4'
    os.system(f'ffmpeg -y -loglevel error -ss {ss:.2f} -t {t_end - t_walk + .4:.2f} -i "{src}" -vf "scale=1280:-2:flags=lanczos" -c:v libx264 -pix_fmt yuv420p -crf 20 "{dst}"')
    import shutil; shutil.rmtree(vdir, ignore_errors=True)
    print(tag, 'legs (s per crossing)', legs, 'clip', dst, 'errors', errs)

def main(out, w=1440, h=900):
    os.makedirs(out, exist_ok=True)
    with sync_playwright() as p:
        side(p, os.environ.get('BEFORE', 'http://127.0.0.1:8797/index.html'), 'before', out, int(w), int(h))
        side(p, os.environ.get('AFTER', 'http://127.0.0.1:8796/index.html'), 'after', out, int(w), int(h))

if __name__ == '__main__':
    main(*sys.argv[1:])
