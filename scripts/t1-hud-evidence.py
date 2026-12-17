#!/usr/bin/env python3
"""T1 evidence: the town HUD (Yama card bottom-left, team bar bottom-right) at a given size, in the real game with Chromium.

  python3 scripts/serve-nocache.py 8793 &
  BASE=http://127.0.0.1:8793/index.html python3 scripts/t1-hud-evidence.py <out-prefix> <w> <h> [state]
state: normal (default) | hurt (Yama HP 35% MP 60%, crew morale 50/20, hunger 60/0) | full (3 workers hired + hurt; 5-slot team row)
Writes <out-prefix>-<w>x<h>-<state>.png (full page) and ...-hud.png (the two corners). In-memory fixture only (the save is never read back)."""
import importlib.util, os, sys, json
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('e12', os.path.join(HERE, 'e12-fx-evidence.py'))
e12 = importlib.util.module_from_spec(spec); spec.loader.exec_module(e12)
e12.BASE = os.environ.get('BASE', 'http://127.0.0.1:8793/index.html')

def main(prefix, w, h, state='normal'):
    w, h = int(w), int(h)
    with sync_playwright() as p:
        browser, pg, errs = e12.boot(p, w, h)
        pg.evaluate("()=>{for(const k of ['th','asia','west','cyberhell'])G.zoneIntroSeen[k]=true;}")
        pg.wait_for_timeout(1500)
        if state in ('hurt', 'full'):
            pg.evaluate("""()=>{G.coin=100000;G.hp=Math.round(G.hpMax*.35);G.mp=Math.round(G.mpMax*.6);
              const c=G.crew.filter(a=>!a.self);
              if(c[0]){c[0].morale=50;c[0].hunger=60;} if(c[1]){c[1].morale=20;c[1].hunger=0;}
              G.onChange&&G.onChange();}""")
        if state == 'full':
            pg.evaluate("""()=>{G.zoneEvents=G.zoneEvents||{};G.zoneEvents.th=G.zoneEvents.th||{};G.zoneEvents.th.frontierBreach='cleared';
              for(let i=0;i<3;i++){const r=G.hireWorker('auto');console.log('hire',!!r);}
              const ws=G.workers(); ws.forEach((a,i)=>{a.morale=[100,70,30][i]||100;a.hunger=[90,40,10][i]||100;}); G.onChange&&G.onChange();}""")
        pg.wait_for_timeout(1500)
        pg.evaluate("()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close&&d.close())}")
        pg.wait_for_timeout(500)
        out = f'{prefix}-{w}x{h}-{state}'
        pg.screenshot(path=out + '.png')
        # geometry of every HUD block, for the before/after comparison
        geo = pg.evaluate("""()=>{const q=s=>[...document.querySelectorAll(s)].filter(e=>e.offsetParent!==null||getComputedStyle(e).position==='fixed').map(e=>{const r=e.getBoundingClientRect();return [Math.round(r.x*10)/10,Math.round(r.y*10)/10,Math.round(r.width*10)/10,Math.round(r.height*10)/10]});
          const o={};for(const [k,s] of Object.entries({res:'.hud-res',topright:'.hud-top-right',bl:'.hud-bottom-left',avatar:'#hud-avatar',book:'#hud-book',bag:'#hud-bag',stars:'#hud-rank-stars',team:'#team-hud',tools:'.team-hud-tools',map:'.town-map-panel',ctrl:'.map-controls'}))o[k]=q(s);
          o.members=q('.team-member');return o}""")
        json.dump(geo, open(out + '.json', 'w'), ensure_ascii=False, indent=1)
        bl = pg.evaluate("()=>{const r=document.querySelector('.hud-bottom-left').getBoundingClientRect();return [r.x,r.y,r.width,r.height]}")
        tm = pg.evaluate("()=>{const r=document.querySelector('#team-hud').getBoundingClientRect();return [r.x,r.y,r.width,r.height]}")
        pad = 12
        pg.screenshot(path=out + '-yama.png', clip={'x': max(0, bl[0]-pad), 'y': max(0, bl[1]-pad), 'width': bl[2]+2*pad, 'height': min(h, bl[3]+2*pad)})
        pg.screenshot(path=out + '-team.png', clip={'x': max(0, tm[0]-pad), 'y': max(0, tm[1]-pad), 'width': tm[2]+2*pad, 'height': min(h, tm[3]+2*pad)})
        print(out, 'errors:', errs)
        browser.close()

if __name__ == '__main__':
    main(*sys.argv[1:])
