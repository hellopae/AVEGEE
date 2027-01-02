"""FPS57: is the patched arena the same as the one a full repaint draws? Run an enemy turn, read the arena just after the blow (patched),
then force the repaint the old code made and read it again.  python3 domsame57.py <port> [reps]
Compares, per figure and card: classes, picture file, inline colour/outline, numbers, bar widths and texts. Canvases are left out."""
import os, re, sys, tempfile, json
from playwright.sync_api import sync_playwright
here = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(here, 'enemy57.py')).read()
exec(src.split('def main():')[0].replace("here = os.path.dirname(os.path.abspath(__file__))", "here = %r" % here))
def ui2(route):
    r = route.fetch(); body = r.text()
    for old, add in (("const paint = () => {\n    const work", "window.__paint=()=>paint();"), ("if (!patchHurt(dlg.querySelector('.combat-arena'), b)) paint();", None)):
        assert old in body, old
    body = body.replace("if (!patchHurt(dlg.querySelector('.combat-arena'), b)) paint();", "window.__patched=patchHurt(dlg.querySelector('.combat-arena'), b);if(!window.__patched)paint();window.__paint=paint;window.__blow=Date.now();")
    route.fulfill(response=r, body=body + '\nexport const bench={openFrontierWalk,openDungeon,startPlay,refresh,openStation,openBattle,openTrial};')
SNAP = """()=>{const a=document.querySelector('#dlg > .repaint-hold')||document.querySelector('#dlg > .combat-arena');const out={}
  const add=(k,el)=>{if(!el)return;const walk=e=>{if(e.tagName==='CANVAS'||e.matches('.bl-rim,.defend-shield-x'))return null
      const o=[e.tagName.toLowerCase()+'.'+[...e.classList].filter(c=>!/^(bl-cast|turn-forward|face-native|face-mirror-x)$/.test(c)).sort().join('.')]
      if(e.tagName==='IMG')o.push((e.getAttribute('src')||'').split('?')[0].split('/').pop().slice(0,60))
      if(e.getAttribute('style')&&/outline|brightness/.test(e.getAttribute('style')))o.push('lit')
      if(e.tagName==='I'&&e.style.width)o.push('w='+Math.round(parseFloat(e.style.width)))
      for(const n of e.childNodes){if(n.nodeType===3&&n.textContent.trim())o.push(n.textContent.trim().replace(/\\s+/g,' '));else if(n.nodeType===1){const r=walk(n);if(r)o.push(r)}}
      return o}
    out[k]=walk(el)}
  const R=a.getBoundingClientRect();a.querySelectorAll('.battle-squad > [data-crew-pick], .battle-squad > [data-crew-pick] > img:not(.fx), .battle-squad > [data-crew-pick] > canvas, .fig.you, .fig.you > img:not(.fx)').forEach((e,i)=>{const r=e.getBoundingClientRect();out['box'+String(i).padStart(2,'0')+' '+e.tagName+' '+(e.dataset.crewPick||e.parentElement.dataset.crewPick||'you')]=[Math.round(r.width/4),Math.round(r.height/4)]})
  add('you',a.querySelector('.fig.you'));a.querySelectorAll('.battle-squad > [data-crew-pick]').forEach(e=>add('squad '+e.dataset.crewPick,e))
  a.querySelectorAll('.fig.foe').forEach((e,i)=>add('foe'+i,e));add('team',a.querySelector('.battle-team-roster'));add('yamacard',a.querySelector('.battle-yama-card'));add('boss',a.querySelector('.battle-boss-hud'));add('turns',a.querySelector('.battle-timeline'))
  return out}"""
def main2():
    port = sys.argv[1]; reps = int(sys.argv[2]) if len(sys.argv) > 2 else 4
    with sync_playwright() as pw, tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as prof:
        c = pw.chromium.launch_persistent_context(prof, executable_path=BRAVE, headless=True, viewport={'width': 1792, 'height': 958}, device_scale_factor=2,
            args=['--mute-audio', '--no-first-run', '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'])
        pg = c.pages[0]; errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        pg.route(re.compile(r'/src/ui\.js'), ui2); pg.add_init_script("localStorage.setItem('avegee.lang','th');localStorage.setItem('avegee.graphics','high');")
        for rep in range(reps):
            pg.goto(f'http://127.0.0.1:{port}/?blockout=1', wait_until='domcontentloaded')
            pg.wait_for_function("window.G&&document.documentElement.dataset.bootReady==='true'&&(!document.querySelector('#enter-gate').hidden||document.querySelector('#splash').hidden)", timeout=240000)
            if pg.locator('#enter-button').is_visible(): pg.locator('#enter-button').click()
            pg.locator('#t-start').wait_for(timeout=120000)
            pg.evaluate("()=>{window.__keep=[G.onChange,G.save]}"); pg.evaluate(SETUP); pg.evaluate("()=>{[G.onChange,G.save]=window.__keep}"); pg.wait_for_timeout(800)
            if pg.evaluate(CASE['team']) != 'ok': raise SystemExit('no fight')
            pg.wait_for_function("document.querySelector('#dlg .combat-arena')&&!document.querySelector('#dlg').classList.contains('battle-staging')", timeout=60000); pg.wait_for_timeout(3500)
            pg.evaluate("""()=>{window.__blow=0;const b=G.battle;for(const f of b.foes){f.hp=f.maxHp}b.turnQueue.remaining=[{id:'you',side:'ally'},...b.foes.map(f=>({id:f.id,side:'foe'}))];G.beginBattleTurns()}""")
            pg.locator('#dlg [data-command="attack"]').click(force=True); pg.wait_for_timeout(700)
            # the enemy's turn must not end while the two pictures are compared
            pg.evaluate("()=>{const st=window.setTimeout.bind(window);window.setTimeout=(f,ms,...a)=>st(f,ms>=750?ms+8000:ms,...a)}")
            pg.locator('#dlg .fig.foe.choose-target').first.click(force=True)
            pg.wait_for_function("window.__blow>0", timeout=30000, polling=20); pg.wait_for_timeout(60)
            a = pg.evaluate(SNAP); ok = pg.evaluate("window.__patched")
            pg.evaluate("window.__paint()"); pg.wait_for_function("!document.querySelector('#dlg > .repaint-hold')", timeout=5000, polling=20); pg.wait_for_timeout(40)
            b = pg.evaluate(SNAP)
            hit = pg.evaluate("()=>{const d=G.battle.dmg;return d.targetActorId||d.hitActor?.id||(d.you>0?'you':null)}")
            diff = [k for k in sorted(set(a) | set(b)) if a.get(k) != b.get(k)]
            print('rep', rep, 'hit', hit, 'patched', ok, 'different:', diff or 'nothing', flush=True)
            for k in diff:
                print('   patched ', json.dumps(a.get(k), ensure_ascii=False)[:700]); print('   repaint ', json.dumps(b.get(k), ensure_ascii=False)[:700])
        print('errors', errs[:3]); c.close()
main2()
