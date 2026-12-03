#!/usr/bin/env python3
"""E7: ~10 s clips (Chromium video -> mp4) of the real game. BASE = server of the build to film.
  BASE=http://127.0.0.1:8797/index.html python3 scripts/e7-clip.py room <out.mp4> <zone> <roomkey> [seconds=10] [w=1440] [h=900] [REDUCED=1 in env = reduced motion]
Everything is an in-memory fixture (the save file is never written)."""
import importlib.util, os, shutil, subprocess, sys, glob, tempfile
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
def load(name, f):
    s = importlib.util.spec_from_file_location(name, os.path.join(HERE, f)); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); return m
r4 = load('e4rooms', 'e4-rooms.py'); q5 = r4.q5
BASE = os.environ.get('BASE', 'http://127.0.0.1:8797/index.html'); r4.BASE = BASE; q5.BASE = BASE

def to_mp4(webm, out, trim=0.0):
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', str(trim), '-i', webm, '-an', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '24', out], check=True)

def boot_video(p, w, h, vdir, reduced=False):
    browser = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    ctx = browser.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1, reduced_motion='reduce' if reduced else 'no-preference',
                              record_video_dir=vdir, record_video_size={'width': w, 'height': h})
    pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append('console.error ' + m.text) if m.type == 'error' else None)
    pg.on('response', lambda r: errs.append(f'{r.status} {r.url}') if r.status >= 400 else None)
    pg.route('**/src/ui.js*', r4.hook)
    pg.goto(BASE); pg.wait_for_timeout(2500)
    pg.click('text=START'); pg.wait_for_timeout(2000)
    pg.click('text=New Game >> nth=0'); pg.wait_for_timeout(2500)
    pg.click('#intro-skip'); pg.wait_for_timeout(1500)
    pg.evaluate("()=>{for(const k of ['th','asia','west','cyberhell'])G.zoneIntroSeen[k]=true;}")
    return browser, ctx, pg, errs

def cmd_room(out, zone, key, seconds=10, w=1440, h=900):
    vdir = tempfile.mkdtemp(); reduced = os.environ.get('REDUCED') == '1'
    with sync_playwright() as p:
        browser, ctx, pg, errs = boot_video(p, int(w), int(h), vdir, reduced)
        try:
            q5.goto_zone(pg, zone)
            for _ in range(5): pg.wait_for_timeout(1500); q5.dismiss(pg)   # the zone-arrival comic comes late
            r4.open_room(pg, key, 2500)
            t_mark = pg.evaluate("()=>performance.now()"); pg.wait_for_timeout(int(float(seconds) * 1000))
            pg.screenshot(path=out.replace('.mp4', '.png'))
            ctx.close(); browser.close()
        finally: pass
    webm = glob.glob(vdir + '/*.webm')[0]
    # drop the boot: keep the last <seconds> seconds
    dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', webm]).decode().strip())
    to_mp4(webm, out, max(0.0, dur - float(seconds))); shutil.rmtree(vdir, ignore_errors=True); print('wrote', out, 'errors', errs)

if __name__ == '__main__': globals()['cmd_' + sys.argv[1]](*sys.argv[2:])
