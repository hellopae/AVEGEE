#!/usr/bin/env python3
"""N3b evidence: one station of the zone 2 city in its three states (empty plot / scaffold / built) at the medium zoom, so a before (main) and an after (branch) can be put side by side.
  BASE=http://127.0.0.1:8811/index.html python3 scripts/n3b-flip-shots.py <out-dir> <tag> [keys=tea,krata,dab] [zone=asia]
  writes <out-dir>/<tag>-<key>-<unbuilt|scaffold|built>.png  (in-memory fixture, the save file is never written)"""
import importlib.util, os, sys
os.environ.setdefault('BASE', 'http://127.0.0.1:8811/index.html')
HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('s', os.path.join(HERE, 'n3-z2-shots.py'))
s = importlib.util.module_from_spec(spec); spec.loader.exec_module(s)
import cv2
from playwright.sync_api import sync_playwright

STATE = """([k,state])=>{const d=window.__stationDefs;const mk=def=>({def,slots:[],crewK:null,intensity:3,build:0,buildWait:false,repair:0,repairWait:false,arrivalElapsed:0,fire:0,speedLv:0,capLv:0,fuelLv:0,mgCd:0});
  G.stations=d.filter(x=>x.k!==k).map(mk);
  if(state!=='unbuilt'){const st=mk(d.find(x=>x.k===k));if(state==='scaffold'){st.build=Date.now()+60000;st.buildWait=false;}G.stations.push(st);}
  G.syncBlocks(true);return d.find(x=>x.k===k)?[d.find(x=>x.k===k).bx,d.find(x=>x.k===k).by]:null;}"""

def main(out, tag, keys='tea,krata,dab', zone='asia'):
    os.makedirs(out, exist_ok=True)
    with sync_playwright() as p:
        browser, pg, errs = s.boot_built(p, zone)
        try:
            for k in keys.split(','):
                for state in ('unbuilt', 'scaffold', 'built'):
                    foot = pg.evaluate(STATE, [k, state])
                    pg.wait_for_timeout(300)
                    img = s.shot(pg, [foot[0], foot[1] - 50], wait=2500)
                    cv2.imwrite(f'{out}/{tag}-{k}-{state}.png', img)
                    print('wrote', k, state, [round(v) for v in foot], flush=True)
            print('errors:', errs)
        finally:
            browser.close()

if __name__ == '__main__':
    main(*sys.argv[1:])
