#!/usr/bin/env python3
"""E4: runs src/room-lights.js (the real module, in Chromium) over room pictures and draws what it found as circles on contact sheets (a review aid; nothing is written to the game).
  python3 scripts/e4-lights-sheet.py <outprefix> <zone> <picture> [<picture> ...]     (pictures relative to the repo root, 4 per sheet)"""
import json, os, sys
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright
BASE = os.environ.get('ROOT', 'http://127.0.0.1:8794')
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JS = """async([src,zone])=>{const m=await import('/src/room-lights.js');const im=new Image();im.src='/'+src;await im.decode();return m.findLights(im,zone,src.split('/').pop().replace(/\\.\\w+$/,''));}"""
COL = {'warm': (255, 255, 0), 'cool': (0, 255, 255), 'violet': (255, 0, 255)}

def main():
    out, zone, pics = sys.argv[1], sys.argv[2], sys.argv[3:]
    tiles, found = [], {}
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(); pg.goto(BASE + '/AGENTS.md')
        for src in pics:
            lights = pg.evaluate(JS, [src, zone]); found[src] = lights
            im = Image.open(os.path.join(ROOT, src)).convert('RGB'); W = 900; im = im.resize((W, int(im.height * W / im.width)))
            d = ImageDraw.Draw(im)
            for i, o in enumerate(lights):
                x, y = o['u'] * W, o['v'] * im.height; r = max(8, o['r'] * W * 1.6)
                d.ellipse([x - r, y - r, x + r, y + r], outline=COL[o['kind']], width=2)
            d.text((6, 4), f'{src.split("/")[-1]}  {len(lights)} lights', fill=(255, 255, 255)); tiles.append(im)
        b.close()
    for n in range(0, len(tiles), 4):
        chunk = tiles[n:n + 4]; h = max(t.height for t in chunk); rows = (len(chunk) + 1) // 2
        sheet = Image.new('RGB', (1800, h * rows))
        for i, t in enumerate(chunk): sheet.paste(t, ((i % 2) * 900, (i // 2) * h))
        sheet.save(f'{out}-{n // 4}.png'); print(f'{out}-{n // 4}.png')
    json.dump(found, open(out + '.json', 'w'))
if __name__ == '__main__': main()
