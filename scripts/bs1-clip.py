#!/usr/bin/env python3
"""BS1 review clip: the whole first-time scene at 1440x900, Thai. The picture is Playwright's recording of the real game. The sound is put together
afterwards from a log of the game's own <audio> elements (which file, position, volume, every 50 ms) - the browser's speaker output is not captured,
and the short synthesized effects (bell, item chime: WebAudio) are not in it. One gain is applied to the whole mix so it can be heard at -16 LUFS.
  python3 scripts/serve-nocache.py 8967 &
  python3 scripts/bs1-clip.py <outfile.mp4>          BS1: the whole first-time scene
  python3 scripts/bs1-clip.py <outfile.mp4> zones    BS2: one sung verse in each of Zones 2-4, in the poem window"""
import json, os, re, subprocess, sys, tempfile, wave
from pathlib import Path
import numpy as np
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
BASE = os.environ.get('BASE', 'http://127.0.0.1:8967/index.html')
OUT = Path(sys.argv[1]); OUT.parent.mkdir(parents=True, exist_ok=True)
MODE = sys.argv[2] if len(sys.argv) > 2 else 'first'
W, H, RATE = 1440, 900, 48000
PROBE = """(()=>{const A=window.Audio;window.__audios=[];window.Audio=function(...a){const el=new A(...a);window.__audios.push(el);return el};window.Audio.prototype=A.prototype})()"""
# the log: what every <audio> is doing, on the page's own clock
TRACE = """()=>{window.__trace=[];const size=new Map();window.__sizes=size;
  setInterval(()=>{const row=[performance.now()];window.__audios.forEach((a,i)=>{if(a.src.startsWith('blob:')&&!size.has(a.src)){size.set(a.src,0);fetch(a.src).then(r=>r.blob()).then(b=>size.set(a.src,b.size))}
    if(!a.paused&&a.currentTime>0)row.push([i,a.src,a.currentTime,a.volume])});window.__trace.push(row)},50)}"""
FLASH = """()=>{const d=document.createElement('div');d.popover='manual';d.style.cssText='position:fixed;inset:0;width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;border:0;background:#fff';
  document.body.append(d);d.showPopover();const at=performance.now();setTimeout(()=>d.remove(),400);return at}"""

tmp = Path(tempfile.mkdtemp(prefix='bs1-clip-'))
with sync_playwright() as p:
    browser = p.chromium.launch(channel='chromium', args=['--autoplay-policy=no-user-gesture-required'])
    ctx = browser.new_context(viewport={'width': W, 'height': H}, record_video_dir=str(tmp), record_video_size={'width': W, 'height': H})
    ctx.add_init_script(PROBE); pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(BASE, timeout=90000); pg.wait_for_timeout(3000)
    pg.wait_for_function("()=>document.documentElement.dataset.bootReady==='true'||!document.querySelector('#boot')", timeout=90000); pg.wait_for_timeout(1000)
    try: pg.click('#enter-gate button', timeout=1500)
    except Exception: pass
    pg.wait_for_timeout(800); pg.click('#splash-skip', timeout=60000); pg.wait_for_timeout(2000)
    pg.click('#t-start', timeout=60000); pg.wait_for_timeout(1500); pg.click('text=SLOT 1'); pg.wait_for_timeout(3000)
    pg.click('#intro-skip'); pg.wait_for_timeout(1500)
    for _ in range(8):
        n = pg.evaluate("()=>{const ds=[...document.querySelectorAll('dialog[open]')];ds.forEach(d=>d.close());return ds.length}")
        pg.wait_for_timeout(300)
        if not n: break
    if MODE == 'first':
        pg.evaluate("""()=>{G.boatman={rides:2,quest:'none',heard:{},firstSeen:true,poems:{asia:[0,0],west:[0,1],cyberhell:[1,0]}};G.zone='th';G.zoneTravel.ports.th=true;
          const p=G.harbourPoint();G.player.x=p.x;G.player.y=p.y;G.player.tx=null;G.player.ty=null;G.onChange()}""")
        pg.wait_for_timeout(2500)
        pg.evaluate(TRACE)
        mark = pg.evaluate(FLASH); pg.wait_for_timeout(1500)
        pg.click('text=สั่นกระดิ่งเรียกลุงแจว'); pg.wait_for_timeout(2500)
        pg.click('[data-harbour-talk]'); pg.wait_for_timeout(2000)
        pg.select_option('[data-poem-slot="0"]', '0'); pg.wait_for_timeout(700); pg.select_option('[data-poem-slot="1"]', '0'); pg.wait_for_timeout(1500)
        pg.click('[data-poem-record]')
        for pause in (4500, 6000, 5500):
            pg.wait_for_timeout(pause); pg.click('#talk-stage .tk-next')
        pg.wait_for_selector('.bs-stage', timeout=10000)
        pg.wait_for_selector('.bs-stage', state='detached', timeout=100000)
        for pause in (5000, 5000, 5000):
            pg.wait_for_timeout(pause); pg.click('#talk-stage .tk-next')
        pg.wait_for_timeout(4000); pg.click('dialog[open] button.gold'); pg.wait_for_timeout(2500)
    else:
        # a finished quest, so no verse here starts the big song scene: zone, the two chosen lines, seconds the verse lasts
        trace_on = False
        for zone, a, b in (('asia', 1, 0), ('west', 1, 1), ('cyberhell', 0, 1)):
            pg.evaluate("""z=>{document.querySelector('dialog[open]')?.close();G.boatman={rides:2,quest:'done',heard:{},firstSeen:true,poems:{}};G.zone=z;G.zoneTravel.ports[z]=true;
              G.zoneTravel.visited&&(G.zoneTravel.visited[z]=true);const p=G.harbourPoint();G.player.x=p.x;G.player.y=p.y;G.player.tx=null;G.player.ty=null;G.onChange()}""", zone)
            pg.wait_for_timeout(3000)
            for _ in range(3):
                if pg.evaluate("()=>{const d=[...document.querySelectorAll('dialog[open]')];d.forEach(x=>x.close());return d.length}"): pg.wait_for_timeout(700)
            if not trace_on:
                pg.evaluate(TRACE); mark = pg.evaluate(FLASH); pg.wait_for_timeout(1500); trace_on = True
            pg.click('text=สั่นกระดิ่งเรียกลุงแจว'); pg.wait_for_timeout(1500)
            pg.click('[data-harbour-talk]'); pg.wait_for_timeout(1500)
            pg.select_option('[data-poem-slot="0"]', str(a)); pg.wait_for_timeout(600); pg.select_option('[data-poem-slot="1"]', str(b)); pg.wait_for_timeout(900)
            pg.click('[data-poem-record]'); pg.wait_for_timeout(1500)
            pg.wait_for_function("()=>!window.__audios.some(x=>!x.paused&&x.src.includes('boat-poem'))", timeout=60000); pg.wait_for_timeout(2000)
            pg.evaluate("()=>document.querySelector('dialog[open]')?.close()"); pg.wait_for_timeout(800)
    end = pg.evaluate("()=>performance.now()")
    trace = pg.evaluate("()=>window.__trace")
    sizes = pg.evaluate("()=>Object.fromEntries(window.__sizes)")
    video = pg.video.path(); ctx.close(); browser.close()

# ---------- where the flash sits in the recording ----------
probe = subprocess.run(['ffmpeg', '-v', 'info', '-t', '120', '-i', video, '-vf', 'scale=64:40,signalstats,metadata=print:key=lavfi.signalstats.YAVG', '-an', '-f', 'null', '-'], capture_output=True, text=True).stderr
start = None; pts = None
for line in probe.splitlines():
    m = re.search(r'pts_time:([\d.]+)', line)
    if m: pts = float(m[1])
    m = re.search(r'YAVG=([\d.]+)', line)
    if m and float(m[1]) > 225 and pts is not None: start = pts; break
assert start is not None, 'sync flash not found'
seconds = (end - mark) / 1000

# ---------- the sound ----------
by_size = {f.stat().st_size: f for f in (ROOT / 'audio').glob('*.mp3')}
def file_of(src):
    if src.startswith('blob:'): return by_size.get(sizes.get(src))
    return ROOT / 'audio' / src.split('/audio/')[1].split('?')[0]
pcm = {}
def decode(path):
    if path not in pcm:
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-f', 'f32le', '-ac', '2', '-ar', str(RATE), '-'], capture_output=True, check=True).stdout
        pcm[path] = np.frombuffer(raw, np.float32).reshape(-1, 2)
    return pcm[path]
mix = np.zeros((int(seconds * RATE) + RATE, 2), np.float32)
tracks = {}
for row in trace:
    for i, src, at, volume in row[1:]:
        tracks.setdefault((i, src), []).append(((row[0] - mark) / 1000, at, volume))
heard = {}
for (i, src), rows in tracks.items():
    path = file_of(src)
    if not path or not path.exists(): print('not in the mix:', src); continue
    data = decode(path)
    # runs of samples without a pause or a jump (a busy frame can delay the log itself: the same run while the position kept pace)
    runs = [[rows[0]]]
    for a, b in zip(rows, rows[1:]):
        if b[0] - a[0] > 1.0 or abs((b[1] - a[1]) - (b[0] - a[0])) > 0.3: runs.append([])
        runs[-1].append(b)
    for run in runs:
        if len(run) < 2: continue
        t = np.array([r[0] for r in run]); pos = np.array([r[1] for r in run]); vol = np.array([r[2] for r in run])
        offset = float(np.median(pos - t))
        a, b = max(0, int(t[0] * RATE)), min(len(mix), int((t[-1] + 0.05) * RATE))
        if b <= a: continue
        when = np.arange(a, b) / RATE
        src_at = ((when + offset) * RATE).astype(np.int64) % len(data)
        mix[a:b] += data[src_at] * np.interp(when, t, vol)[:, None].astype(np.float32)
        heard.setdefault(path.name, []).append((round(float(t[0]), 2), round(float(t[-1]), 2), round(float(pos[0]), 2), round(float(vol.max()), 3)))
print('audio in the clip (file: clip start, clip end, position at start, top volume)')
for name, runs in heard.items(): print(' ', name, runs)

def write(path, data):
    with wave.open(str(path), 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(RATE); w.writeframes((np.clip(data, -1, 1) * 32767).astype(np.int16).tobytes())
mix = mix[:int(seconds * RATE)]
write(tmp / 'mix.wav', mix)
def loud(path):
    r = subprocess.run(['ffmpeg', '-nostats', '-i', str(path), '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(re.search(r'I:\s+(-?[\d.]+) LUFS', r[r.rindex('Summary:'):])[1])
level = loud(tmp / 'mix.wav'); gain = -16 - level
print(f'mix as the game plays it: {level} LUFS, gain for the clip {gain:+.1f} dB')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{start:.3f}', '-i', video, '-i', str(tmp / 'mix.wav'), '-t', f'{seconds:.3f}', '-map', '0:v', '-map', '1:a',
                '-af', f'volume={gain:.2f}dB,alimiter=limit=0.89', '-r', '25', '-c:v', 'libx264', '-preset', 'slow', '-crf', '24', '-maxrate', '1600k', '-bufsize', '3200k',
                '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', str(OUT)], check=True)
info = {'seconds': round(seconds, 1), 'megabytes': round(OUT.stat().st_size / 1e6, 2), 'gain_db': round(gain, 1), 'mix_lufs_in_game': level, 'audio': heard, 'errors': errs}
(OUT.with_suffix('.json')).write_text(json.dumps(info, ensure_ascii=False, indent=1), encoding='utf-8')
print(json.dumps({k: info[k] for k in ('seconds', 'megabytes', 'errors')}))
