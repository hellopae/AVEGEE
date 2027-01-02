"""FPS57: which of Yama's cards does the team move show when he wears one zone's robe in another zone's fight?
  python3 cards57.py <port> <outdir> [outfit=th] [zone=asia]     Headless. Saves a picture of every card and prints its file."""
import os, re, sys, tempfile
from playwright.sync_api import sync_playwright
here = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(here, 'charge58.py')).read().split('def main():')[0].replace('here = os.path.dirname(os.path.abspath(__file__))', 'here = %r' % here))
port, out = sys.argv[1], sys.argv[2]; outfit = sys.argv[3] if len(sys.argv) > 3 else 'th'; zone = sys.argv[4] if len(sys.argv) > 4 else 'asia'
os.makedirs(out, exist_ok=True)
with sync_playwright() as pw, tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as prof:
    c = pw.chromium.launch_persistent_context(prof, executable_path=BRAVE, headless=True, viewport={'width': int(os.environ.get('W', 1792)), 'height': int(os.environ.get('H', 958))}, device_scale_factor=1,
        args=['--mute-audio', '--no-first-run', '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--force_high_performance_gpu'])
    pg = c.pages[0]; errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.route(re.compile(r'/src/ui\.js'), ui)
    pg.add_init_script("localStorage.setItem('avegee.lang','th');localStorage.setItem('avegee.graphics','high');")
    pg.goto(f'http://127.0.0.1:{port}/?blockout=1', wait_until='domcontentloaded')
    pg.wait_for_function("window.G&&document.documentElement.dataset.bootReady==='true'&&(!document.querySelector('#enter-gate').hidden||document.querySelector('#splash').hidden)", timeout=240000)
    if pg.locator('#enter-button').is_visible(): pg.locator('#enter-button').click()
    pg.locator('#t-start').wait_for(timeout=120000)
    pg.evaluate("()=>{window.__keep=[G.onChange,G.save]}"); pg.evaluate(SETUP); pg.evaluate("()=>{[G.onChange,G.save]=window.__keep}"); pg.wait_for_timeout(800)
    print(pg.evaluate("""async([zoneTo,outfit])=>{await zone(zoneTo);G.outfit=outfit;G.bossGuides={version:2,zones:{asia:{won:true,following:true,farewell:false},th:{won:true,following:true,farewell:false}}}
        const far=zoneTo==='asia'?'th':'asia';let way=far;if(!zt.beginDungeon(G,far)){way='west';if(!zt.beginDungeon(G,'west'))return 'no route'}
        const route=zt.dungeonStatus(G).route,a=G.zoneTravel.active;a.position={x:.5,y:.62}
        G.mobs.push({id:900,kind:6,dungeonToken:route.id+':patrol:1',x:G.player.x,y:G.player.y});const b=G.startMobBattle(G.mobs.length-1);if(!b)return 'battle refused';u.openBattle()
        return 'fight on '+route.id+' zone '+(b.zone||G.zone)+' robe '+(b.heroOutfit||G.outfit)}""", [zone, outfit]))
    pg.wait_for_function("document.querySelector('#dlg .combat-arena')&&!document.querySelector('#dlg').classList.contains('battle-staging')", timeout=90000)
    pg.wait_for_timeout(5000)
    pg.evaluate("()=>{G.abilities.teamJudgment=true;G.mp=G.mpMax;const b=G.battle;b.actorId='you';for(const f of b.foes){f.maxHp=Math.max(f.maxHp,600);f.hp=f.maxHp}}")
    pg.screenshot(path=f'{out}/fight.jpg', type='jpeg', quality=85)
    pg.locator('#dlg [data-command="power"]').click(force=True); pg.wait_for_timeout(900)
    pg.evaluate("()=>document.querySelector('#dlg [data-act=teamJudgment],#dlg [data-execute=teamJudgment]').click()")
    seen = []; n = 0
    for i in range(900):
        src = pg.evaluate("()=>{const i=document.querySelector('.action-cutscene img');return i&&i.complete&&getComputedStyle(i.parentElement).opacity>0.9?i.getAttribute('src'):null}")
        if src and src not in seen:
            seen.append(src); n += 1
            pg.screenshot(path=f'{out}/card{n}.jpg', type='jpeg', quality=85); print('card', n, src[-80:], flush=True)
        if pg.locator('#dlg .fig.foe.choose-target').count(): pg.locator('#dlg .fig.foe.choose-target').first.click(force=True)
        if len([s for s in seen if 'teamJudgment' in s]) >= 3: break
        pg.wait_for_timeout(60)
    print('errors', errs[:3]); c.close()
