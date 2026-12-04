#!/usr/bin/env python3
"""N2 evidence: nobody of the party stands on a bridge rail while crossing.  Yama is walked across every deck of the city bridge table with a real mouse click
(scripts/n1-walk-check.py), and every frame the positions of Yama AND of the crew that trails her (G.crew) are tested against the rail table (bridgeSurface == 0 = rail / beam / air).

  python3 scripts/n2-follow-check.py <out-json> [zones=th,asia,west,cyberhell]        env: ONLY=A,D  BASE=http://127.0.0.1:8796/index.html"""
import importlib.util, json, os, sys
os.environ.setdefault('BASE', 'http://127.0.0.1:8796/index.html')
HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('n1', os.path.join(HERE, 'n1-walk-check.py'))
n1 = importlib.util.module_from_spec(spec); spec.loader.exec_module(n1)
from playwright.sync_api import sync_playwright

TRACE = """()=>{window.__trk=(window.__trk||0)+1;const my=window.__trk;window.__trace=[];
  const f=()=>{if(window.__trk!==my)return;window.__trace.push([[G.player.x,G.player.y],...(G.crew||[]).map(c=>[c.x,c.y])]);requestAnimationFrame(f);};requestAnimationFrame(f);}"""
COUNT = """async(zone)=>{const m=await import('./src/town-bridge-rails.js');let n=0,bad=[],crewSamples=0,maxCrew=0;
  for(const row of window.__trace){row.forEach((p,i)=>{if(i)crewSamples++;if(m.bridgeSurface(zone,p[0],p[1])===0){n++;if(bad.length<5)bad.push([i,Math.round(p[0]),Math.round(p[1])]);}});maxCrew=Math.max(maxCrew,row.length-1);}
  return {frames:window.__trace.length,onRail:n,crewSamples,maxCrew,bad};}"""

def main(out, zones='th,asia,west,cyberhell'):
    rows = []
    with sync_playwright() as p:
        for zone in zones.split(','):
            browser, pg, errs = n1.boot_town(p, zone, 1440, 900)
            try:
                for letter, path in n1.BRIDGE_PATHS[zone].items():
                    if os.environ.get('ONLY') and letter not in os.environ['ONLY'].split(','): continue
                    s, e = n1.LANDINGS.get((zone, letter)) or n1.ends(path)
                    for tag, a, b in (('fwd', s, e), ('back', e, s)):
                        n1.place_town(pg, a)
                        # the crew trails her: put them on the landing behind her, as they stand when she sets out
                        pg.evaluate("([x,y])=>{(G.crew||[]).forEach((c,i)=>{c.x=x;c.y=y+6*i;c.path=null;});}", a)
                        pg.evaluate(TRACE)
                        m = n1.town_mouse(pg, a, b)
                        pg.wait_for_timeout(1500)         # the crew catches up
                        c = pg.evaluate(COUNT, zone)
                        row = dict(zone=zone, bridge=letter, dir=tag, arrived=m['arrived'], ratio=m['ratio'], **c)
                        print(json.dumps(row), flush=True); rows.append(row)
                rows.append(dict(zone=zone, errors=errs))
            finally:
                browser.close()
    json.dump(rows, open(out, 'w'), indent=1)

if __name__ == '__main__':
    main(*sys.argv[1:])
