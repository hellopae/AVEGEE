#!/usr/bin/env python3
"""N3b evidence: which shadow of the zone 2 city lies off the floor (over a cliff face, a wall or the air)?
  BASE=http://127.0.0.1:8811/index.html python3 scripts/n3b-shadow-audit.py <out.json> [zone=asia] [unclipped=0]
  every sprite caster (tree, house, station, dais) -> the share of its drawn shadow that is on not-floor ground and not under its own body (town-shade.js auditShadowOverhang).
  prints the casters over 1.5 % / 30 units^2 and totals per kind."""
import importlib.util, json, os, sys
os.environ.setdefault('BASE', 'http://127.0.0.1:8811/index.html')
HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('s', os.path.join(HERE, 'n3-z2-shots.py'))
s = importlib.util.module_from_spec(spec); spec.loader.exec_module(s)
from playwright.sync_api import sync_playwright
AUDIT = """async()=>{const t=await import('./src/town-shade.js');const r=t.auditShadowOverhang();
  // magenta picture of the off-floor shadow on a transparent sheet (half resolution, whole map)
  const c=document.createElement('canvas');c.width=r.W;c.height=r.H;const x=c.getContext('2d'),id=x.createImageData(r.W,r.H);
  for(let i=0;i<r.mask.length;i++)if(r.mask[i]){id.data[i*4]=255;id.data[i*4+1]=0;id.data[i*4+2]=255;id.data[i*4+3]=255;}
  x.putImageData(id,0,0);return {total:r.total,off:r.off,blobs:r.blobs.slice(0,60),png:c.toDataURL('image/png')};}"""
def main(out, zone='asia'):
    with sync_playwright() as p:
        browser, pg, errs = s.boot_built(p, zone)
        try:
            pg.wait_for_timeout(5000)
            r = pg.evaluate(AUDIT)
            png = r.pop('png'); import base64
            open(out.replace('.json', '-offfloor.png'), 'wb').write(base64.b64decode(png.split(',')[1]))
            json.dump(r, open(out, 'w'))
            print('shadow alpha total', r['total'], 'off the floor', r['off'], f"({100 * r['off'] / max(1, r['total']):.2f} %)", 'blobs', len(r['blobs']))
            for b in r['blobs'][:25]: print('  ', b)
            print('errors', errs)
        finally:
            browser.close()
if __name__ == '__main__': main(*sys.argv[1:])
