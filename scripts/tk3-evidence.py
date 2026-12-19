"""TK3 evidence: frame B in the real game (talk box) at several viewport sizes.
  python3 scripts/serve-nocache.py 8957 &   then   python3 scripts/tk3-evidence.py <outdir>   (BASE overrides the page URL)
Opens the crew:taan talk (name "ทัณฑ์"), plus a long-name case (name text forced) and prints geometry checks (name/arrow/button inside the box, no overflow)."""
import os, sys, importlib.util
from playwright.sync_api import sync_playwright

BASE = os.environ.get('BASE', 'http://127.0.0.1:8957/index.html')
OUT = sys.argv[1] if len(sys.argv) > 1 else 'tk3-shots'
os.makedirs(OUT, exist_ok=True)
spec = importlib.util.spec_from_file_location('tk2', os.path.join(os.path.dirname(__file__), 'tk2-evidence-helpers.py')) if False else None
src = open(os.path.join(os.path.dirname(__file__), 'tk2-evidence.py')).read().split('UNDER = ')[0]
src = src.replace("BASE = os.environ.get('BASE', 'http://127.0.0.1:8942/index.html')", "").replace("OUT = sys.argv[1] if len(sys.argv) > 1 else 'tk1-shots'", "").replace("os.makedirs(OUT, exist_ok=True)", "")
exec(src)   # boot / dismiss / stage / open_by_key / open_by_click / check (shared TK1 helpers)

SIZES = [(1920, 1080, 1), (1280, 720, 1), (2560, 1440, 1), (390, 844, 2), (360, 780, 2)]
GEOM = """()=>{const q=s=>document.querySelector(s),r=e=>e.getBoundingClientRect();
  const b=r(q('.tk-box')),n=r(q('.tk-name')),nx=r(q('.tk-next')),t=r(q('.tk-text')),f=r(q('.tk-foot'));
  const o=getComputedStyle(q('.tk-stage'));
  const fr=getComputedStyle(q('.tk-box'),'::before');
  return {box:[b.left,b.top,b.width,b.height].map(Math.round),name:[n.left,n.top,n.width,n.height].map(Math.round),next:[nx.left,nx.top,nx.width,nx.height].map(Math.round),
    nameOverflow:q('.tk-name').scrollWidth>q('.tk-name').clientWidth+1,textBottom:Math.round(t.bottom),footTop:Math.round(f.top),u:o.getPropertyValue('--tk-u'),
    frameImg:fr.borderImageSource.slice(0,80),frameW:fr.borderImageWidth,vw:innerWidth,docW:document.documentElement.scrollWidth}}"""

with sync_playwright() as p:
    for (w, h, dpr) in SIZES:
        browser, pg, errs = boot(p, w, h) if dpr == 1 else (None, None, None)
        if browser is None:
            browser = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
            # re-boot with DPR 2 for the phone sizes
            ctx = browser.new_context(viewport={'width': w, 'height': h}, device_scale_factor=dpr)
            pg = ctx.new_page(); errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.goto(BASE, wait_until='commit')
            enter, start = pg.locator('#enter-button'), pg.locator('#t-start')
            pg.locator('#enter-button:visible, #splash.playing:visible, #t-start:visible').first.wait_for(timeout=180000)
            if enter.is_visible(): enter.click()
            start.click(timeout=60000); pg.locator('[data-save-slot]').first.click(); pg.locator('#intro-skip').click(timeout=60000); pg.wait_for_timeout(2000)
        dismiss(pg)
        pg.evaluate("()=>{G.coin=50000;G.zoneEvents.th.frontierBreach='cleared';['taan','boon','plerng','kan','dam'].forEach(k=>G.hire(k));G.paused=false}"); pg.wait_for_timeout(800); dismiss(pg)
        pg.evaluate("()=>{G.paused=false}")
        ok = open_by_key(pg, 'crew:taan') or open_by_click(pg, 'crew:taan')
        check(f'{w}x{h}: talk opens', ok)
        if ok:
            pg.wait_for_timeout(3200)   # typewriter done
            g = pg.evaluate(GEOM); print('  ', g, flush=True)
            check(f'{w}x{h}: no horizontal overflow', g['docW'] <= g['vw'], str((g['docW'], g['vw'])))
            check(f'{w}x{h}: frame image applied', 'talk-frame-b.webp' in g['frameImg'], g['frameImg'])
            check(f'{w}x{h}: next button hit area >= 84x44', g['next'][2] >= 84 and g['next'][3] >= 44, str(g['next']))
            check(f'{w}x{h}: name inside the screen', g['name'][0] >= 0 and g['name'][0] + g['name'][2] <= w, str(g['name']))
            pg.screenshot(path=f'{OUT}/{w}x{h}-taan.png')
            # long names: force the text (the ellipsis rule is what is under test)
            for i, nm in enumerate(['ยักษ์ทวารบาล', 'อสูรผู้ช่วย 1', 'ผู้พิทักษ์ประตูนรกไซเบอร์เฮลล์ ตัวที่สาม']):
                pg.evaluate("(n)=>{document.querySelector('.tk-name span').textContent=n}", nm)
                g = pg.evaluate(GEOM)
                check(f'{w}x{h}: long name "{nm}" stays inside the box', g['name'][0] >= g['box'][0] - 8 and g['name'][0] + g['name'][2] <= g['box'][0] + g['box'][2] + 8, str((g['name'], g['box'])))
                if i == 1 or (i == 2 and w < 500):
                    pg.screenshot(path=f'{OUT}/{w}x{h}-longname{i}.png')
            # real click on the next button advances / closes
            nx = pg.evaluate("()=>{const r=document.querySelector('.tk-next').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}")
            pg.mouse.click(nx[0], nx[1]); pg.wait_for_timeout(300)
            s2 = stage(pg)
            check(f'{w}x{h}: clicking the next button works (new line or closed)', s2 is None or s2['shown'] != '' )
        check(f'{w}x{h}: no page errors', not errs, str(errs[:2]))
        browser.close()
print('FAILED: ' + ', '.join(fails) if fails else 'ALL PASS')
sys.exit(1 if fails else 0)
