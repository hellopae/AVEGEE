"""E2 evidence: records the boat in the real town view and writes a GIF.

  python3 scripts/serve-nocache.py 8791 &
  python3 scripts/e2-boat-gif.py drift  <out.gif> [zone] [seconds]     # court closed: the boat drifts to and fro with its wake
  python3 scripts/e2-boat-gif.py travel <out.gif> [zone] [dest]        # Fast travel: casting off, sailing, wake
  python3 scripts/e2-boat-gif.py still  <out.png> [zone]               # reduced motion: no drift, no wake
Frames are real screenshots (as fast as the browser gives them) and keep their real timing. BASE overrides the server URL."""
import importlib.util, io, os, sys, time
from PIL import Image
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('e12', os.path.join(HERE, 'e12-fx-evidence.py'))
e12 = importlib.util.module_from_spec(spec); spec.loader.exec_module(e12)

def lane_box(pg, a, b, pad=30):
    import json
    (x0, y0), (x1, y1) = json.loads(pg.evaluate("([a,b])=>JSON.stringify([window.__sceneToClient(a[0],a[1]),window.__sceneToClient(b[0],b[1])])", [a, b]))
    vw, vh = pg.viewport_size['width'], pg.viewport_size['height']
    x0, y0, x1, y1 = max(0, x0 - pad), max(0, y0 - pad), min(vw, x1 + pad), min(vh, y1 + pad)
    return {'x': int(x0), 'y': int(y0), 'width': int(max(40, x1 - x0)) // 2 * 2, 'height': int(max(40, y1 - y0)) // 2 * 2}

def video_to_gif(video, box, out, skip=0.0, seconds=None, width=520, fps=6):
    """Playwright records the page as a webm (screencast timing); ffmpeg crops the boat lane and writes the palette-optimised GIF."""
    import subprocess
    vf = f"crop={box['width']}:{box['height']}:{box['x']}:{box['y']},fps={fps},scale={width}:-1:flags=lanczos"
    pal = out + '.pal.png'
    cut = ['-ss', str(skip)] + (['-t', str(seconds)] if seconds else [])
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', *cut, '-i', video, '-vf', vf + ',palettegen=max_colors=64', pal], check=True)
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', *cut, '-i', video, '-i', pal, '-lavfi', vf + '[x];[x][1:v]paletteuse=dither=none', out], check=True)
    os.remove(pal); print(out, round(os.path.getsize(out) / 1e6, 2), 'MB')

def main():
    mode, out = sys.argv[1], sys.argv[2]
    zone = sys.argv[3] if len(sys.argv) > 3 else 'th'
    vdir = os.path.join(os.path.dirname(os.path.abspath(out)), '_video'); os.makedirs(vdir, exist_ok=True)
    t_ctx = time.time()
    with sync_playwright() as p:
        browser, pg, errs = e12.boot(p, 1600, 900, reduced=(mode == 'still'), video_dir=vdir if mode != 'still' else None)
        try:
            pg.evaluate("()=>{for(const k of ['th','asia','west','cyberhell'])G.zoneIntroSeen[k]=true;}")
            e12.q5.goto_zone(pg, zone)
            pg.evaluate("document.querySelectorAll('dialog[open]').forEach(d=>d.close())")
            f = pg.evaluate("async()=>{const d=await import('./src/data.js');return d.SPOTS.ferry}")
            y = f['from'][1] + 120
            if mode == 'drift':
                box = lane_box(pg, [f['from'][0] - 90, y - 150], [f['to'][0] + 90, y + 70])
                pg.evaluate("()=>{G.courtClosed=true;}"); SKIP[mode] = time.time() - t_ctx - .5; DUR[mode] = float(sys.argv[4]) if len(sys.argv) > 4 else 30; pg.wait_for_timeout(DUR[mode] * 1000)
            elif mode == 'still':
                box = lane_box(pg, [f['from'][0] - 90, y - 150], [f['to'][0] + 90, y + 70])
                pg.evaluate("()=>{G.courtClosed=true;}"); pg.wait_for_timeout(6000)
                pg.screenshot(path=out, clip=box); print(out)
            else:
                box = {'x': 0, 'y': 90, 'width': 1600, 'height': 720}   # the camera follows the quay during the trip, so a fixed crop of the lane would lose the boat: take the whole screen
                dest = sys.argv[4] if len(sys.argv) > 4 else 'asia'
                ok = pg.evaluate("""async(d)=>{const m=await import('./src/map-travel.js');const ok=m.beginMapTravel(G,d,{mode:'boat',load:()=>Promise.resolve()});if(ok)G.mapTravel.approachMs=2500;   // Nira's real walk to the quay is long; the boat is what is filmed here
                  
                  let last=performance.now();const step=now=>{if(G.mapTravel)m.advanceMapTravel(G,now-last);last=now;requestAnimationFrame(step);};requestAnimationFrame(step);   // the game's own panel loop (ui.js startMapJourney) does this
                  return ok}""", dest)
                print('beginMapTravel', ok); SKIP[mode] = time.time() - t_ctx - .3; DUR[mode] = 30; pg.wait_for_timeout(30000)
            print('errors', errs, 'box', box)
            video = pg.video.path() if mode != 'still' else None
        finally:
            browser.close()
        if video:
            # the recording starts with the title screen: skip to the moment the scene was ready (the page timeline is the video timeline)
            video_to_gif(video, box, out, skip=max(0, SKIP.get(mode, 0)), seconds=DUR.get(mode), width=560 if mode == 'travel' else 520)

SKIP, DUR = {}, {}

if __name__ == '__main__':
    main()
