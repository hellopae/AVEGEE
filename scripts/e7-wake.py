#!/usr/bin/env python3
"""E7-7 evidence (soft boat wake): records the uncle's boat (court closed, it drifts) or the Fast-travel boat in the real town view and writes a cropped mp4 plus 2x stills.

  BASE=http://127.0.0.1:8797/index.html python3 scripts/e7-wake.py drift  <outprefix> [zone] [seconds]
  BASE=...                           python3 scripts/e7-wake.py travel <outprefix> [zone] [dest]
  REDUCED=1 ...                      the same under reduced motion (no drift, no wake)
Writes <outprefix>.mp4 and <outprefix>-a.png / -b.png (stills from the clip, 2x zoom)."""
import importlib.util, os, subprocess, sys, time
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
BASE = os.environ.get('BASE', 'http://127.0.0.1:8797/index.html')
os.environ.setdefault('BASE', BASE)
spec = importlib.util.spec_from_file_location('g', os.path.join(HERE, 'e2-boat-gif.py'))
g = importlib.util.module_from_spec(spec); spec.loader.exec_module(g); g.e12.BASE = BASE; g.e12.q5.BASE = BASE
e12 = g.e12

def main():
    mode, out = sys.argv[1], sys.argv[2]; zone = sys.argv[3] if len(sys.argv) > 3 else 'th'
    reduced = os.environ.get('REDUCED') == '1'
    vdir = os.path.join(os.path.dirname(os.path.abspath(out)), '_video'); os.makedirs(vdir, exist_ok=True)
    t_ctx = time.time(); dur = float(os.environ.get('DUR', 12))
    with sync_playwright() as p:
        browser, pg, errs = e12.boot(p, 1600, 900, reduced=reduced, video_dir=vdir)
        pg.on('console', lambda m: errs.append('console.error ' + m.text) if m.type == 'error' else None)
        pg.on('response', lambda r: errs.append(f'{r.status} {r.url}') if r.status >= 400 else None)
        try:
            pg.evaluate("()=>{for(const k of ['th','asia','west','cyberhell'])G.zoneIntroSeen[k]=true;}")
            e12.q5.goto_zone(pg, zone); pg.evaluate("document.querySelectorAll('dialog[open]').forEach(d=>d.close());G.paused=false")
            f = pg.evaluate("async()=>{const d=await import('./src/data.js');return d.SPOTS.ferry}"); y = f['from'][1] + 120
            if mode == 'drift':
                box = g.lane_box(pg, [f['from'][0] - 90, y - 150], [f['to'][0] + 90, y + 70])
                pg.evaluate("()=>{G.courtClosed=true;}"); skip = time.time() - t_ctx - .5; pg.wait_for_timeout(dur * 1000)
            else:
                box = {'x': 0, 'y': 90, 'width': 1600, 'height': 720}; dest = sys.argv[4] if len(sys.argv) > 4 else 'asia'
                ok = pg.evaluate("""async(d)=>{const m=await import('./src/map-travel.js');const ok=m.beginMapTravel(G,d,{mode:'boat',load:()=>Promise.resolve()});if(ok)G.mapTravel.approachMs=2500;
                  let last=performance.now();const step=now=>{if(G.mapTravel)m.advanceMapTravel(G,now-last);last=now;requestAnimationFrame(step);};requestAnimationFrame(step);return ok}""", dest)
                print('beginMapTravel', ok); skip = time.time() - t_ctx - .3; pg.wait_for_timeout(dur * 1000)
            print('errors', errs, 'box', box)
            video = pg.video.path()
        finally:
            browser.close()
    cut = ['-ss', str(max(0, skip)), '-t', str(dur)]
    vf = f"crop={box['width']}:{box['height']}:{box['x']}:{box['y']},scale=trunc(iw/2)*2:trunc(ih/2)*2"
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', *cut, '-i', video, '-vf', vf, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '22', out + '.mp4'], check=True)
    for tag, at in [] if os.environ.get('NOSTILL') else (('a', 4.0), ('b', 7.5)):
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-ss', str(max(0, skip) + at), '-i', video, '-frames:v', '1', '-vf', f"crop={box['width']}:{box['height']}:{box['x']}:{box['y']},scale=iw*2:ih*2:flags=lanczos", f'{out}-{tag}.png'], check=True)
    print('wrote', out)

if __name__ == '__main__': main()
