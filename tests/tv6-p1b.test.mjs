import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';

// Use real Canvas clipping, source-atop tint and the shipped WebPs. Resolve all
// browser requests in the checkout, without a server or an external connection.
const chromium = `
import sys, json
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright

def serve(route):
    path = urlsplit(route.request.url).path.lstrip('/')
    if not path:
        return route.fulfill(content_type='text/html', body='<!doctype html>')
    file = Path(path).resolve()
    assert file.is_relative_to(Path.cwd()) and file.is_file(), path
    route.fulfill(path=file)

with sync_playwright() as p:
    browser = p.chromium.launch(args=['--disable-gpu','--single-process','--no-zygote'])
    page = browser.new_page()
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    page.route('**/*', serve)
    page.goto('https://avegee.test/')
    result = page.evaluate(sys.stdin.read())
    assert not errors, errors
    print(json.dumps(result))
    browser.close()
`;

async function checkRims() {
  const { drawPotSoul, potLayout } = await import('./src/pot-souls.js');
  const { wideStationRoom } = await import('./src/room-art-assets.js');
  const { bindZone, img, drawSoul } = await import('./src/art.js');
  const images = [];
  window.Image = class extends Image { constructor() { super(); images.push(this); } };
  const ctx = document.createElement('canvas').getContext('2d', {willReadFrequently:true});
  const nativeDraw = ctx.drawImage.bind(ctx);
  const flames = new Set();
  let pastSoul, hideFront, skipped, bufferLeft, checked = 0, fire = 0;
  ctx.drawImage = (im, ...args) => {
    if (pastSoul && bufferLeft===undefined) bufferLeft = args[0];
    if (!pastSoul) flames.add(im); // same three sheets used in both flame rows
    if (hideFront && pastSoul && flames.has(im)) { skipped++; return; }
    nativeDraw(im, ...args);
  };

  // Independent of the production mask. Scan across the dark-to-metal
  // transition, including the three projecting finials in the Thai picture.
  for (const [zone, y] of Object.entries({th:232, asia:163, west:178, cyberhell:224})) {
    const bg = new Image();
    bg.src = wideStationRoom(zone,'krata').image;
    await bg.decode();
    const pot = potLayout(bg.src);
    const w = ctx.canvas.width = bg.width, U = ctx.canvas.height = bg.height;
    const env = { px:x=>x*w, py:v=>v*U, U, t:0 };
    bindZone(()=>zone);
    const keys = ['spirit-worker','spirit-clerk','spirit-officer'];
    keys.forEach(key=>img(key));
    let ox;
    drawPotSoul(ctx,pot,0,env,x=>{ ox=x; });
    await Promise.all(images.map(im=>im.decode()));

    for (const [i, key] of keys.entries()) {
      if (!img(key)) throw Error(key);
      const h = U * (zone==='th' ? .112 : .085);
      const cx = Math.round(env.px(pot.cx[i])), r = Math.ceil(h/2 + U*.0014);
      const read = () => new Uint32Array(ctx.getImageData(cx-r,0,2*r+1,y+28).data.buffer);
      nativeDraw(bg,0,0);
      const blank = read(), width = 2*r+1;
      const band = [];
      for (let col=0; col<width; col++) {
        const metal = row => {
          const p = blank[row*width+col], g = p>>8 & 255;
          if (zone==='th') return g>=20 || (p&255)>=52;
          if (zone==='west') return (p>>16 & 255)>=65;
          if (zone==='cyberhell') return g>=50 || (g>=12 && (blank[(row-1)*width+col]>>8 & 255)<=8);
          return g>=54;
        };
        let top = y - (zone==='th' ? 8 : 12);
        while (top<=y+1 && !(metal(top) && metal(top+1) && metal(top+2))) top++;
        if (top>y+1) throw Error(`Cannot locate ${zone} rim x=${cx-r+col}`);
        for (let row=top; row<y+17; row++) band.push(row*width+col);
      }

      function render(t, soul, noFront) {
        nativeDraw(bg,0,0);
        flames.clear(); hideFront = noFront; pastSoul = false; skipped = 0; bufferLeft = undefined;
        drawPotSoul(ctx,pot,i,{...env,t},(x,feet,c)=>{
          pastSoul = true;
          if (soul) drawSoul(c,x,feet,h,t,'#ffe0b4',key);
        });
        if (noFront && skipped!==5) throw Error('Expected five foreground flames');
        return read();
      }

      // drawSoul uses sin(t/520 + bufferX). Choose the two exact extremes,
      // then both horizontal extremes while the heat pulse enables shake.
      const shake = sign => {
        for (let n=2; n<40; n++) {
          const t = (n*2*Math.PI + sign*Math.PI/2 - i*5)*23;
          if (Math.sin(t/190+i*2.1) > .8) return t;
        }
        throw Error('No heat pulse');
      };
      for (const sign of [1,-1]) for (const mode of ['bob','shake']) {
        const t = mode==='bob' ? (20*Math.PI+sign*Math.PI/2-ox)*520 : shake(sign);
        const full = render(t,true,false), empty = render(t,false,false), masked = render(t,true,true);
        const shift = bufferLeft + ox - env.px(pot.cx[i]);
        if (mode==='shake' && !(Math.abs(shift-sign*U*.0014)<1e-6))
          throw Error('Did not exercise the requested shake extreme');
        if (!full.some((v,j)=>j<(y-h*.5)*width && v!==empty[j])) throw Error('Invisible upper body');
        for (const j of band) {
          if (full[j]!==empty[j] || masked[j]!==blank[j])
            throw Error(`${zone} slot ${i} t=${t} x=${cx-r+j%width} y=${Math.floor(j/width)}`);
          if (full[j]!==blank[j]) fire++;
          checked++;
        }
      }
    }
  }
  return {checked,fire};
}

test('TV6-P1b: only front flames change painted rims at both bob and shake extremes', () => {
  const result = JSON.parse(execFileSync('python3',['-I','-c',chromium],{
    cwd:new URL('../',import.meta.url), input:checkRims.toString(), encoding:'utf8'
  }));
  assert.ok(result.checked > 60000 && result.fire > 0, JSON.stringify(result));
});
