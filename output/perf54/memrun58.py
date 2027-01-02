"""FPS57: what a fight keeps on the graphics card - Brave on the AMD card, a Chrome memory-infra dump at every stage plus the card's own counters.
  python3 memrun58.py <out dir> name=port ...      ZONE=asia  MOVES=2  W H DPR
Headless (no window). Prints the WebGL renderer name; in-use / cached / free are the whole card (every program on it)."""
import base64, json, os, subprocess, sys, tempfile, time, collections
from playwright.sync_api import sync_playwright
here = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(here, 'charge58.py')).read().split('def main():')[0]
exec(src)                                   # SETUP, FIGHT, BRAVE, ui(), fx(), PROBE, load()
def card():
    t = subprocess.run(['ioreg', '-r', '-c', 'IOAccelerator', '-d', '1', '-l'], capture_output=True, text=True).stdout
    for block in t.split('+-o ')[1:]:
        if 'AMDRadeon' not in block: continue
        f = lambda k: int((re.search('"' + k + '"=([0-9]+)', block) or [0, 0])[1]) / 1048576
        return {'use': round(f('inUseVidMemoryBytes')), 'cached': round(f('orphanedReusableVidMemoryBytes')), 'free': round(f('vramFreeBytes'))}
    return {}
def dump(cdp, path):
    done = {}
    cdp.on('Tracing.tracingComplete', lambda e: done.update(e))
    cdp.send('Tracing.start', {'transferMode': 'ReturnAsStream', 'traceConfig': {'includedCategories': ['disabled-by-default-memory-infra'], 'excludedCategories': ['*']}})
    cdp.send('Tracing.requestMemoryDump', {'levelOfDetail': 'detailed'})
    cdp.send('Tracing.end')
    end = time.time() + 60
    while not done and time.time() < end: PAGE[0].wait_for_timeout(100)
    data = b''
    while True:
        r = cdp.send('IO.read', {'handle': done['stream'], 'size': 1 << 20})
        data += base64.b64decode(r['data']) if r.get('base64Encoded') else r['data'].encode()
        if r.get('eof'): break
    cdp.send('IO.close', {'handle': done['stream']})
    events = json.loads(data).get('traceEvents', [])
    names = {e['pid']: e['args']['name'] for e in events if e.get('name') == 'process_name'}
    out = {}
    for e in events:
        al = e.get('args', {}).get('dumps', {}).get('allocators')
        if not al: continue
        proc = f"{names.get(e['pid'], '?')}:{e['pid']}"
        d = out.setdefault(proc, {})
        for k, v in al.items():
            size = v.get('attrs', {}).get('size')
            if size: d[k] = {'size': int(size['value'], 16), **{n: a.get('value') for n, a in v.get('attrs', {}).items() if n != 'size'}}
    json.dump(out, open(path, 'w'))
    return out
PAGE = [None]
def once(pw, name, port, outdir):
    W, H, DPR = int(os.environ.get('W', 1792)), int(os.environ.get('H', 958)), float(os.environ.get('DPR', 2))
    log = []
    def note(stage, cdp=None):
        row = {'stage': stage, **card()}
        if cdp:
            dump(cdp, os.path.join(outdir, f'{name}-{stage}.json'))
            held = PAGE[0].evaluate('window.__gpu()')
            json.dump(held, open(os.path.join(outdir, f'{name}-{stage}-held.json'), 'w'))
            row.update({k: held[k] for k in ('canvasMB', 'detachedMB', 'glMB')})
        log.append(row); print(name, row, flush=True)
    note('before-browser')
    br = pw.chromium.launch(executable_path=BRAVE, headless=True, args=['--mute-audio', '--no-first-run', '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--force_high_performance_gpu'])
    try:
        c = br.new_context(viewport={'width': W, 'height': H}, device_scale_factor=DPR)
        pg = c.new_page(); PAGE[0] = pg; errs = []
        cdp = br.new_browser_cdp_session()
        pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        pg.route(re.compile(r'/src/ui\.js'), ui); pg.route(re.compile(r'/src/battle-fx\.js\?'), fx)
        pg.add_init_script("localStorage.setItem('avegee.lang','th');localStorage.setItem('avegee.graphics','high');")
        pg.add_init_script(path=os.path.join(here, 'gpuprobe58.js'))
        pg.goto(f'http://127.0.0.1:{port}/?blockout=1', wait_until='domcontentloaded')
        print(name, 'WebGL renderer:', pg.evaluate("()=>{const g=document.createElement('canvas').getContext('webgl');const x=g.getExtension('WEBGL_debug_renderer_info');return g.getParameter(x?x.UNMASKED_RENDERER_WEBGL:g.RENDERER)}"), flush=True)
        pg.wait_for_function("window.G&&document.documentElement.dataset.bootReady==='true'&&(!document.querySelector('#enter-gate').hidden||document.querySelector('#splash').hidden)", timeout=240000)
        if pg.locator('#enter-button').is_visible(): pg.locator('#enter-button').click()
        pg.locator('#t-start').wait_for(timeout=120000)
        pg.evaluate("()=>{window.__keep=[G.onChange,G.save]}"); pg.evaluate(SETUP); pg.evaluate("()=>{[G.onChange,G.save]=window.__keep}")
        pg.wait_for_timeout(2500)
        note('town', cdp)
        if pg.evaluate(FIGHT) != 'ok': raise SystemExit('no fight')
        pg.wait_for_function("document.querySelector('#dlg .combat-arena')&&!document.querySelector('#dlg').classList.contains('battle-staging')", timeout=90000)
        pg.wait_for_timeout(6000)
        note('fight-idle', cdp)
        if os.environ.get('ABLATE'):   # what each group really costs on the card: shrink it and read the card again (test only, the run ends here)
            for label, pattern in (('title-cover', 'cover-fx-h5b|cover'), ('town-2d', 'town-|zone-clouds|scene\\.js|tree-sway|fluid-shader\\.js:4'), ('water-webgl', 'fluid-shader\\.js:(18|22)'), ('fx-soft', 'fx-soft'), ('fx-tex', 'battle-fx-tex')):
                n = pg.evaluate("([p,l])=>window.__shrink(p,l)", [pattern, label])
                pg.wait_for_timeout(2500); log.append({'stage': 'without-' + label, 'canvases': n[0], 'MB': n[1], **card()}); print(name, log[-1], flush=True)
            return log
        pg.evaluate(PROBE)
        for n in range(1, int(os.environ.get('MOVES', 1)) + 1):
            pg.evaluate("""()=>{G.abilities.teamJudgment=true;G.mp=G.mpMax;const b=G.battle;b.actorId='you';for(const f of b.foes){f.maxHp=Math.max(f.maxHp,6000);f.hp=f.maxHp}
              for(const h of [G.hp!=null]){if(h)G.hp=G.hpMax}}""")
            pg.locator('#dlg [data-command="power"]').click(force=True, timeout=30000); pg.wait_for_timeout(900)
            pg.evaluate("()=>{window.__L=[];window.__t=performance.now()}")
            if not pg.locator('#dlg [data-act="teamJudgment"]:visible, #dlg [data-execute="teamJudgment"]:visible').count():
                pg.locator('#dlg [data-command="power"]').click(force=True); pg.wait_for_timeout(900)
            pg.evaluate("()=>document.querySelector('#dlg [data-act=teamJudgment],#dlg [data-execute=teamJudgment]').click()")
            pg.wait_for_timeout(700)
            if pg.locator('#dlg .fig.foe.choose-target').count(): pg.locator('#dlg .fig.foe.choose-target').first.click(force=True)
            peak = {'use': 0, 'free': 1e9}; end = time.time() + 90; finished = False
            while time.time() < end:
                s = card(); peak = {'use': max(peak['use'], s.get('use', 0)), 'free': min(peak['free'], s.get('free', 1e9))}
                if pg.evaluate("__L.some(x=>x[0]==='teamEnd')"): finished = True; break
                pg.wait_for_timeout(250)
            log.append({'stage': f'move{n}-peak', **peak, 'finished': finished}); print(name, log[-1], flush=True)
            pg.wait_for_timeout(1500)
            note(f'move{n}-after', cdp)
            # the enemies answer: wait for the command wheel again
            try: pg.wait_for_selector('#dlg [data-command="power"]:not([disabled])', timeout=60000)
            except Exception: print(name, 'no command wheel', flush=True); break
            pg.wait_for_timeout(2500)
        note('end', cdp)
        print(name, 'errors', errs[:3], flush=True)
    finally:
        br.close()
    time.sleep(3); note('closed')
    return log
def main():
    outdir = sys.argv[1]; os.makedirs(outdir, exist_ok=True)
    with sync_playwright() as pw:
        for name, port in [a.split('=') for a in sys.argv[2:]]:
            quiet(); print(name, load())
            json.dump(once(pw, name, port, outdir), open(os.path.join(outdir, f'{name}-card.json'), 'w'))
main()
