#!/usr/bin/env python3
"""N2 evidence: Yama on a bridge deck at the back limit / centre / near limit of the walkable strip, three places along the span, in the real game (Chromium via Playwright).

  python3 scripts/serve-nocache.py 8796 &                              # from the repo root; BASE overrides the URL
  python3 scripts/n2-bridge-shots.py <out-dir> <zone> <letters,...> [w=1440] [h=900] [tag=after]
        one contact sheet per bridge: rows = back / centre / near limit of the strip, columns = 20% / 50% / 80% of the span, each tile is the bridge at 3x
        (the rail band is drawn by the game itself, nothing is overlaid), plus <tag>-<zone>-<letter>-full.png (the whole screen, Yama at the centre of the span)
  env: BRIDGES_FILE=<json> reads bridge deck lines from that file instead of src/town-bridge-rails.js (not needed: the real table is read from the page)
Everything is an in-memory fixture (the save file is never written)."""
import importlib.util, io, json, os, sys
os.environ.setdefault('BASE', 'http://127.0.0.1:8796/index.html')
HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('n1', os.path.join(HERE, 'n1-walk-check.py'))
n1 = importlib.util.module_from_spec(spec); spec.loader.exec_module(n1)
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw

TABLE = """async()=>{const m=await import('./src/town-bridge-rails.js');return JSON.parse(JSON.stringify(m.BRIDGE_RAILS));}"""
DECKY = """([b,x])=>{const p=b.path;if(x<=p[0][0])return p[0][1];for(let i=1;i<p.length;i++)if(x<=p[i][0]){const a=p[i-1],c=p[i];return a[1]+(c[1]-a[1])*(c[0]===a[0]?0:(x-a[0])/(c[0]-a[0]));}return p.at(-1)[1];}"""

def main(out, zone, letters, w=1440, h=900, tag='after'):
    w, h = int(w), int(h)
    os.makedirs(out, exist_ok=True)
    with sync_playwright() as p:
        browser, pg, errs = n1.boot_town(p, zone, w, h)
        try:
            table = pg.evaluate(TABLE)[zone]
            for L in letters.split(','):
                b = table['ABCDE'.index(L)] if not (zone == 'th' and L != 'A') else None
                if b is None: print('skip', zone, L, '(no rail table entry)'); continue
                x0, y0, x1, y1 = b['rect']
                tiles = []
                n1.place_town(pg, [(x0 + x1) / 2, pg.evaluate("(a)=>(" + DECKY + ")(a)", [b, (x0 + x1) / 2])]); pg.wait_for_timeout(2500)      # let the ground chunks of this bridge stream in (the rail band is cut from them)
                for dy_name, dy_k in (('back', -1), ('centre', 0), ('near', 1)):
                    row = []
                    for fx in (.2, .5, .8):
                        x = x0 + (x1 - x0) * fx
                        yc = pg.evaluate("(a)=>(" + DECKY + ")(a)", [b, x])
                        y = yc + dy_k * (b['hw'] - 0.5)
                        n1.place_town(pg, [x, y])
                        pg.wait_for_timeout(500)
                        pos = pg.evaluate("()=>[G.player.x,G.player.y]")
                        a = pg.evaluate("([x,y])=>window.__sceneToClient(x,y)", [x0 - 12, y0 - 20])
                        c = pg.evaluate("([x,y])=>window.__sceneToClient(x,y)", [x1 + 12, y1 + 50])
                        im = Image.open(io.BytesIO(pg.screenshot())).convert('RGB')
                        crop = im.crop((int(a[0]), int(a[1]), int(c[0]), int(c[1])))
                        tiles.append((dy_name, fx, pos, crop))
                        if dy_name == 'centre' and fx == .5: im.save(f'{out}/{tag}-{zone}-{L}-full.png')
                        row.append(crop)
                tw, th = tiles[0][3].size
                sheet = Image.new('RGB', (tw * 3, th * 3))
                d = ImageDraw.Draw(sheet)
                for i, (nm, fx, pos, crop) in enumerate(tiles):
                    sheet.paste(crop, ((i % 3) * tw, (i // 3) * th))
                    d.text(((i % 3) * tw + 4, (i // 3) * th + 4), f'{nm} {int(fx*100)}% foot=({pos[0]:.0f},{pos[1]:.0f})', fill=(255, 255, 0))
                sheet.save(f'{out}/{tag}-{zone}-{L}-sheet.png'); print('wrote', zone, L, sheet.size, [round(t[2][1] - 0) for t in tiles])
        finally:
            browser.close()

if __name__ == '__main__':
    main(*sys.argv[1:])
