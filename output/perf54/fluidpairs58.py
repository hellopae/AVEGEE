"""FPS57 option: the same four places of the first zone, full size, without and with ?fluid=half.  python3 fluidpairs58.py <port> <outdir>
Headless Brave on the AMD card; the animation is live, so the two pictures of a pair are a moment apart."""
import sys, os, re, json
from playwright.sync_api import sync_playwright
here = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(here, 'charge58.py')).read().split('def main():')[0])
SPOTS = (('lava', 420, 760), ('waterfall', 3100, 1350), ('river', 1750, 1760), ('cloud-sea', 2400, 200))
port, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True)
def bench(route):
    r = route.fetch(); route.fulfill(response=r, body=r.text() + '\nexport const bench={openFrontierWalk,openDungeon,startPlay,refresh,openStation,openBattle,openTrial,setFullMap,setMapZoom};')
with sync_playwright() as pw:
    quiet(); print(load())
    br = pw.chromium.launch(executable_path=BRAVE, headless=True, args=['--mute-audio', '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--force_high_performance_gpu'])
    for tag, query in (('now', ''), ('half', '&fluid=half')):
        pg = br.new_context(viewport={'width': 1792, 'height': 958}, device_scale_factor=2).new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        pg.route(re.compile(r'/src/ui\.js'), bench)
        pg.add_init_script("localStorage.setItem('avegee.lang','th');localStorage.setItem('avegee.graphics','high');")
        pg.goto(f'http://127.0.0.1:{port}/?blockout=1{query}', wait_until='domcontentloaded')
        print(tag, 'WebGL renderer:', pg.evaluate("()=>{const g=document.createElement('canvas').getContext('webgl');return g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)}"))
        pg.wait_for_function("window.G&&document.documentElement.dataset.bootReady==='true'", timeout=240000)
        if pg.locator('#enter-button').is_visible(): pg.locator('#enter-button').click()
        pg.locator('#t-start').wait_for(timeout=120000)
        pg.evaluate("()=>{window.__keep=[G.onChange,G.save]}"); pg.evaluate(SETUP); pg.evaluate("()=>{[G.onChange,G.save]=window.__keep}")
        pg.evaluate("async()=>{await zone('th');u.setFullMap(false);u.setMapZoom(1)}")
        for name, x, y in SPOTS:
            pg.evaluate(f"()=>{{Object.assign(G.player,{{x:{x},y:{y},path:null,tx:null,ty:null}})}}"); pg.wait_for_timeout(6000)
            info = pg.evaluate("""async()=>{const im=JSON.parse(document.querySelector('script[type=importmap]').textContent).imports
              const m=await import(new URL(im['./src/fluid-shader.js'],location.href).href), st=m.shaderStoreOf('img/map-zone1/v5-fx/')
              const geo=[...st.last.values()].map(v=>v.geo).filter(Boolean)
              return {resolution:m.FLUID_RESOLUTION,mode:m.fluidMode(),status:st.status,layers:geo.length,layerPx:geo.reduce((n,g)=>n+g.lw*g.lh,0)}}""")
            pg.screenshot(path=os.path.join(out, f'{name}-{tag}.jpg'), type='jpeg', quality=90)
            print(tag, name, info, flush=True)
        print(tag, 'errors', errs[:3]); pg.context.close()
    br.close()
