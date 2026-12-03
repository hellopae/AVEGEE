#!/usr/bin/env python3
"""E8 evidence (zones th/asia/west/cyberhell: the walk area is centred on where Yama stands after the zone arrival, Nira is put there and sent along real findPath routes): Nira walking in the zone 1 town (the 8-frame rig walk) - a ~10 s mp4 cropped round her, plus stills.

  BASE=http://127.0.0.1:8797/index.html python3 scripts/e7-nira.py <outprefix> [zone=th] [seconds=10]
Yama is put beside Nira so the camera shows her; Nira is sent along real findPath routes (back and forth), so she walks, stops and walks again.
Writes <outprefix>.mp4 and the console/404 list."""
import importlib.util, json, os, subprocess, sys, time
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
BASE = os.environ.get('BASE', 'http://127.0.0.1:8797/index.html'); os.environ.setdefault('BASE', BASE)
spec = importlib.util.spec_from_file_location('g', os.path.join(HERE, 'e2-boat-gif.py'))
g = importlib.util.module_from_spec(spec); spec.loader.exec_module(g); g.e12.BASE = BASE; g.e12.q5.BASE = BASE
e12 = g.e12
out = sys.argv[1]; zone = sys.argv[2] if len(sys.argv) > 2 else 'th'; dur = float(sys.argv[3]) if len(sys.argv) > 3 else 10
vdir = os.path.join(os.path.dirname(os.path.abspath(out)), '_video'); os.makedirs(vdir, exist_ok=True)
DRIVE = """async()=>{const w=await import('./src/walk.js');const n=G.crewOf('nira');
  const near=(x,y)=>w.nearestWalk(x,y)||[x,y];const c0=near(1920,1300);const P=G.player;P.x=c0[0];P.y=c0[1];P.tx=null;P.path=null;
  const home=near(c0[0]+20,c0[1]+60);n.x=home[0];n.y=home[1];n.path=null;n.wait=0;window.__nira={home};
  const legs=[[home[0]+150,home[1]+20],[home[0]-80,home[1]+60],[home[0]+30,home[1]-90],[home[0],home[1]]].map(l=>near(l[0],l[1]));let i=0;
  const tick=()=>{const c=G.crewOf('nira');if(c){c.wait=0;if(!c.path?.length){const t=legs[i%legs.length];i++;c.path=w.findPath(c.x,c.y,t[0],t[1])||null;}
    G.paused=false;}requestAnimationFrame(tick);};tick();return home}"""
t0 = time.time()
with sync_playwright() as p:
    browser, pg, errs = e12.boot(p, 1600, 900, video_dir=vdir)
    pg.on('console', lambda m: errs.append('console.error ' + m.text) if m.type == 'error' else None)
    pg.on('response', lambda r: errs.append(f'{r.status} {r.url}') if r.status >= 400 else None)
    try:
        pg.evaluate("()=>{for(const k of ['th','asia','west','cyberhell'])G.zoneIntroSeen[k]=true;}")
        e12.q5.goto_zone(pg, zone); pg.evaluate("document.querySelectorAll('dialog[open]').forEach(d=>d.close());G.paused=false")
        home = pg.evaluate(DRIVE); pg.wait_for_timeout(1500)
        scr = json.loads(pg.evaluate("([a])=>JSON.stringify(window.__sceneToClient(a[0],a[1]))", [home]))
        skip = time.time() - t0 - .3; pg.wait_for_timeout(dur * 1000)
        print('home', home, 'screen', scr, 'nira', pg.evaluate("()=>{const n=G.crewOf('nira');return [n.x,n.y,n.path&&n.path.length,G.player.x,G.player.y,G.zone]}"), 'errors', errs); video = pg.video.path()
    finally:
        browser.close()
x0 = int(max(0, min(1600 - 560, scr[0] - 280))); y0 = int(max(0, min(900 - 320, scr[1] - 170)))
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-ss', str(skip), '-t', str(dur), '-i', video, '-vf', f'crop=560:320:{x0}:{y0},scale=1120:640:flags=lanczos', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '22', out + '.mp4'], check=True)
print('wrote', out + '.mp4')
