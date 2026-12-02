"""E12 fps A/B: requestAnimationFrame rate of the same scenes on two builds, interleaved so machine drift hits both alike.

  python3 scripts/e12-fps.py <baseURL> <newURL> [repeats] [seconds]
Scenes: zone 1 town with the court closed (boat), border 1-2, 2-3, 3-4 at the 'mid' spot, 1x zoom.  Headless Chromium on a software renderer: absolute numbers are low,
only the ratio between the two builds means anything.  Prints one table (median of the repeats) and the new/base ratio."""
import importlib.util, os, statistics, sys
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('e12', os.path.join(HERE, 'e12-fx-evidence.py'))
e12 = importlib.util.module_from_spec(spec); spec.loader.exec_module(e12)
FPS = "(sec)=>new Promise(r=>{let n=0;const t0=performance.now();function f(){n++;if(performance.now()-t0<sec*1000)requestAnimationFrame(f);else r(n/((performance.now()-t0)/1000));}requestAnimationFrame(f);})"

def session(p, url, seconds):
    e12.BASE = url
    browser, pg, errs = e12.boot(p, 1440, 900)
    out = {}
    try:
        pg.evaluate("()=>{for(const k of ['th','asia','west','cyberhell'])G.zoneIntroSeen[k]=true;}")
        e12.q5.goto_zone(pg, 'th'); pg.evaluate("document.querySelectorAll('dialog[open]').forEach(d=>d.close())")
        pg.evaluate("()=>{G.courtClosed=true;}"); pg.wait_for_timeout(2500)
        out['town1-boat'] = pg.evaluate(FPS, seconds)
        for r, (frm, to) in e12.ROUTES.items():
            e12.q5.goto_zone(pg, frm)
            e12.mount(pg, to, *e12.SPOTS[r][1][1:]); pg.evaluate("document.querySelectorAll('dialog[open]').forEach(d=>d.close())"); pg.wait_for_timeout(1500)
            out['border' + r] = pg.evaluate(FPS, seconds)
    finally:
        browser.close()
    return out

def main():
    base, new = sys.argv[1], sys.argv[2]
    reps = int(sys.argv[3]) if len(sys.argv) > 3 else 3
    secs = float(sys.argv[4]) if len(sys.argv) > 4 else 6
    res = {'base': [], 'new': []}
    with sync_playwright() as p:
        for i in range(reps):
            for name, url in (('base', base), ('new', new)):
                r = session(p, url, secs); res[name].append(r); print(i, name, {k: round(v, 1) for k, v in r.items()}, flush=True)
    print('\nscene          base fps   new fps   new/base')
    for k in res['base'][0]:
        b = statistics.median(r[k] for r in res['base']); n = statistics.median(r[k] for r in res['new'])
        print(f'{k:14s} {b:8.1f} {n:9.1f} {n / b:9.3f}')

if __name__ == '__main__':
    main()
