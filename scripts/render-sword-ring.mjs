// PX2 (25 Dec 2569): renders Yama's sword ring - pixelfx `melee/sword-slash` (https://github.com/patch-gg/pixelfx, MIT) - to one sheet atlas per sword colour in img/fx/pixelfx/.
// Only that effect module and pixelfx's src/core are imported - no stand-in character (`act`), no CLI, no publishing.
// usage (outside the game, against a checkout of the pinned commit):
//   node scripts/render-sword-ring.mjs <pixelfx-checkout> <out-dir>     -> <out-dir>/slash-<colour>.png + manifest.json
//   then: for f in <out-dir>/*.png; do cwebp -lossless -z 9 $f -o ${f%.png}.webp && rm $f; done
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [repoArg, outArg] = process.argv.slice(2);
if (!repoArg || !outArg) { console.error('usage: node scripts/px1-render-pixelfx.mjs <pixelfx-checkout> <out-dir>'); process.exit(1); }
const repo = resolve(repoArg), out = resolve(outArg);
const load = p => import(pathToFileURL(join(repo, p)).href);
const { createFrame, clearFrame, createFx } = await load('src/core/index.js');
const { Painter } = await load('src/core/painter.js');
const { encodePNG } = await load('tools/lib/png.mjs');

// ---- finer grain: the effect is drawn on a K-times finer pixel grid than pixelfx's own.  Filled shapes (crescent, star) are evaluated per fine pixel;
// single dots keep their size (a K x K block, so dot loops do not turn into dotted lines) but move in fine steps; 1-unit lines become 1 fine pixel.
const K = 2;
const P0 = { ...Object.fromEntries(['place', 'toX', 'toY', 'fromX', 'fromY', 'cellX', 'cellY', 'dot', 'px', 'light', 'glow', 'glowLine', 'glowRing', 'rect'].map(n => [n, Painter.prototype[n]])) };
Object.assign(Painter.prototype, {
  place(x, y, flip, angle) { return P0.place.call(this, x * K, y * K, flip, angle); },
  toX(x, y) { return this.tx + K * (x * this.fx * this.cs - y * this.sn); },
  toY(x, y) { return this.ty + K * (x * this.fx * this.sn + y * this.cs); },
  fromX(sx, sy) { return P0.fromX.call(this, sx, sy) / K; },
  fromY(sx, sy) { return P0.fromY.call(this, sx, sy) / K; },
  cellX(x, y) { return K === 1 ? P0.cellX.call(this, x, y) : Math.floor(this.toX(x, y)); },
  cellY(x, y) { return K === 1 ? P0.cellY.call(this, x, y) : Math.floor(this.toY(x, y)); },
  dot(x, y, c, a = 1) { if (a <= 0) return; const X = this.cellX(x, y), Y = this.cellY(x, y); for (let j = 0; j < K; j++) for (let i = 0; i < K; i++) this.put(X + i, Y + j, c, a); },
  px(x, y, c) { this.dot(x, y, c, 1); },
  light(x, y, c, k = 1) { const X = this.cellX(x, y), Y = this.cellY(x, y); for (let j = 0; j < K; j++) for (let i = 0; i < K; i++) this.add(X + i, Y + j, c, k); },
  glow(x, y, r, c, k) { return P0.glow.call(this, x, y, r * K, c, k); },
  glowLine(x0, y0, x1, y1, r, c, k) { return P0.glowLine.call(this, x0, y0, x1, y1, r * K, c, k); },
  glowRing(x, y, R, r, c, k) { return P0.glowRing.call(this, x, y, R * K, r * K, c, k); },
  rect(x, y, w, h, c, a = 1) { if (K === 1) return P0.rect.call(this, x, y, w, h, c, a); this.shade(x, y, x + w, y + h, (lx, ly, o) => { if (lx < x || ly < y || lx >= x + w || ly >= y + h) return; o.c = c; o.a = a; }); },
});

const FPS = 30, END = .7;   // seconds of the effect that are kept
// One ramp (dark -> white) and four spark colours per sword colour of the game (WEAPON_SLASH in src/battle-fx-map.js; a "white" sword gets gold).
// gold = Yama's own blade trail (the variant the owner picked on 25 Dec); cyan / ember / crimson are taken from the game's own fx-slash-arc-<colour>.webp.
const COLOURS = {
  gold: { palette: ['#5a1e06', '#9a4408', '#d9820f', '#f8b526', '#ffd968', '#fff2bd', '#ffffff'], sparks: ['#fff6c4', '#ffd75a', '#ff9a2a', '#e0581a'] },
  cyan: { palette: ['#001b46', '#00477a', '#0679bd', '#10baf9', '#73e6ff', '#deffff', '#ffffff'], sparks: ['#e8ffff', '#8beaff', '#28bdf5', '#0a78c8'] },
  ember: { palette: ['#2b0600', '#782700', '#b8420c', '#ef6d1c', '#ffa42c', '#ffd33f', '#fff1b4'], sparks: ['#ffe9a0', '#ffae2e', '#f2601a', '#c02c08'] },
  crimson: { palette: ['#340000', '#800001', '#b5102f', '#e32b52', '#fa547e', '#f8b1c2', '#ffeaff'], sparks: ['#ffd8e4', '#fa547e', '#d8143c', '#92001a'] },
};

/** RGBA bytes of one layer. light: additive glow -> straight alpha = brightest channel (what pixelfx composite() does over transparency). */
function layer(buf, light) {
  const rgba = new Uint8ClampedArray(buf.length * 4);
  for (let i = 0; i < buf.length; i++) {
    const c = buf[i]; if (!c) continue;
    let r = c & 255, g = (c >>> 8) & 255, b = (c >>> 16) & 255, a = c >>> 24;
    if (light) { a = Math.max(r, g, b); if (!a) continue; r = r * 255 / a; g = g * 255 / a; b = b * 255 / a; }
    rgba.set([r, g, b, a], i * 4);
  }
  return rgba;
}
function trim(rgba, w, h) {
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (rgba[(y * w + x) * 4 + 3] > 2) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) return null;
  const tw = x1 - x0 + 1, th = y1 - y0 + 1, data = new Uint8ClampedArray(tw * th * 4);
  for (let y = 0; y < th; y++) data.set(rgba.subarray(((y0 + y) * w + x0) * 4, ((y0 + y) * w + x0 + tw) * 4), y * tw * 4);
  return { x: x0, y: y0, w: tw, h: th, data };
}
/** shelf packing, tallest first, 1 px gutter */
function pack(items, W) {
  let x = 0, y = 0, row = 0;
  for (const it of [...items].sort((a, b) => b.h - a.h)) {
    if (x + it.w > W) { x = 0; y += row + 1; row = 0; }
    it.ax = x; it.ay = y; x += it.w + 1; row = Math.max(row, it.h);
  }
  return y + row;
}

mkdirSync(out, { recursive: true });
const mod = await load('src/fx/melee/sword-slash.js');
const [W, H] = mod.meta.size, [OX, OY] = mod.meta.origin;
const manifest = { source: 'patch-gg/pixelfx@5294518ce7c72e48b6100a744596e0acf57f2826 melee/sword-slash', fps: FPS, grain: K, origin: [OX, OY], colours: {} };
for (const [colour, options] of Object.entries(COLOURS)) {
  const w = W * K, h = H * K, frame = createFrame(w, h), inst = createFx(mod, { x: OX, y: OY, ...options });
  const n = Math.round(END * FPS) + 1, frames = [], items = [];
  for (let i = 0; i < n; i++) {
    if (i > 0) inst.update(1 / FPS);
    clearFrame(frame);
    inst.draw(frame);   // `back` and `front` both on top (the game canvas is above the figures)
    const c = trim(layer(frame.color, false), w, h), l = trim(layer(frame.light, true), w, h);
    if (c) items.push(c);
    if (l) items.push(l);
    frames.push([c, l]);
  }
  const area = items.reduce((a, it) => a + (it.w + 1) * (it.h + 1), 0), AW = Math.min(2048, Math.max(Math.ceil(Math.sqrt(area)), ...items.map(it => it.w))), AH = pack(items, AW);
  const atlas = new Uint8ClampedArray(AW * AH * 4);
  for (const it of items) for (let y = 0; y < it.h; y++) atlas.set(it.data.subarray(y * it.w * 4, (y + 1) * it.w * 4), ((it.ay + y) * AW + it.ax) * 4);
  writeFileSync(join(out, `slash-${colour}.png`), encodePNG(AW, AH, atlas));
  const rec = it => it ? [it.ax, it.ay, it.w, it.h, it.x, it.y] : 0;   // [atlas x, atlas y, w, h, x in the effect frame, y in the effect frame]
  manifest.colours[colour] = { atlas: [AW, AH], frames: frames.map(f => f.map(rec)) };
  console.log(`slash-${colour}: ${n} frames, atlas ${AW}x${AH}`);
}
writeFileSync(join(out, 'manifest.json'), JSON.stringify(manifest) + '\n');
