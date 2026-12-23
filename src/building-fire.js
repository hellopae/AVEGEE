// building-fire.js - FB7 GU2 (owner 23 Dec: "อาคารที่โดนทำลาย อยากให้วาด effect ไฟให้สวยกว่านี้"): the fire on a building the demons damaged, from the moment it
// burns (st.fire > 0) until it is repaired. Display only - nothing here changes the damage, the repair or the collision.
//  - flames sit on THIS building: anchor points are found inside the opaque part of its own picture (one small read of the picture, cached; never per frame), and no
//    flame is taller or wider than the picture leaves room for.
//  - art: the sheets the game already ships (town torch flames fx-fire-flame-a/b/c, fx-common-smoke-dark, fx-fire-embers) - no new picture, no recolour.
//  - 'lighter' only on small local draws (the flames' own glow and the sparks), never over the screen.
//  - a frozen `t` (reduced motion / pause) gives one still frame.
import { texCell } from './battle-fx-tex.js';
import { MOB, REPAIR_TIME } from './data.js';
import { gpuLossEpoch } from './gpu-budget.js';

const clamp01 = v => Math.max(0, Math.min(1, v));
/** share of the repair after which no flame is left (the rest of the repair shows thin smoke only) */
export const FLAMES_OUT_AT = .7;

/** how far the repair of a station has got, 0..1 (0 = not started, 1 = the work is done - also while it waits for the inspection) */
export function repairProgress(st, now = Date.now()) {
  const w = st?.workerWork;
  if (w?.kind === 'repair') return w.ready ? 1 : clamp01(1 - w.remaining / REPAIR_TIME);
  if (!st?.repair || st.repairWait) return 0;
  return clamp01(1 - (st.repair - now) / REPAIR_TIME);
}
/** what is left burning: { flame: 0..1 size of the fire, smoke: 0..1 amount of smoke, damage: 0..1 }. A finished repair leaves nothing. */
export function fireLevel(st, now = Date.now()) {
  if (!(st?.fire > 0)) return { flame:0, smoke:0, damage:0 };
  const damage = clamp01(st.fire / MOB.burnMax), p = repairProgress(st, now);
  if (p >= 1) return { flame:0, smoke:0, damage };
  const flame = p >= FLAMES_OUT_AT ? 0 : Math.max(.12, damage) * (1 - p / FLAMES_OUT_AT);
  const smoke = p >= FLAMES_OUT_AT ? .5 * (1 - (p - FLAMES_OUT_AT) / (1 - FLAMES_OUT_AT)) : Math.max(.3, damage) * (1 - p * .7);
  return { flame, smoke, damage };
}

/** wanted flame spots inside the picture's content box (0..1 across, 0..1 down): roof, eaves, windows. The first ones are used by a small fire. */
const WANTED = [[.50, .40], [.30, .56], [.70, .54], [.40, .70], [.63, .72], [.50, .26], [.20, .70], [.80, .68]];
const N = 96, SOLID = 150;
/** Anchors from a mask: alpha(x, y) on an n x n grid. Each anchor = { u, v (0..1 of the picture), room (0..1 of picture height the flame may rise), wide (0..1 of picture width) }. */
export function anchorsFromAlpha(alpha, n = N) {
  const solid = (x, y) => x >= 0 && y >= 0 && x < n && y < n && alpha(x, y) > SOLID;
  let x0 = n, y0 = n, x1 = -1, y1 = -1;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (solid(x, y)) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (x1 < 0) return [];
  const bw = x1 - x0 + 1, bh = y1 - y0 + 1;
  const up = (x, y) => { let k = 0; while (solid(x, y - k - 1)) k++; return k; };
  // a base needs some building under and beside it, and room above it for a flame
  const usable = (x, y) => solid(x, y) && solid(x - 2, y) && solid(x + 2, y) && solid(x, y + 2);
  const minRoom = Math.max(4, Math.round(bh * .12)), side = Math.max(2, Math.round(bw * .045));
  const out = [];
  for (const [u, v] of WANTED) {
    const tx = x0 + u * (bw - 1), ty = y0 + v * (bh - 1);
    let best = null, bestD = Infinity;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const d = (x - tx) ** 2 + (y - ty) ** 2;
      if (d >= bestD || !usable(x, y)) continue;
      const room = Math.min(up(x, y), up(x - side, y) + 2, up(x + side, y) + 2);
      if (room < minRoom || out.some(a => Math.hypot(a.x - x, a.y - y) < bw * .11)) continue;
      best = { x, y, room }; bestD = d;
    }
    if (!best) continue;
    let l = 0, r = 0; while (solid(best.x - l - 1, best.y)) l++; while (solid(best.x + r + 1, best.y)) r++;
    out.push({ ...best, wide:Math.min(l, r) * 2 + 1 });
  }
  return out.map(a => ({ x:a.x, y:a.y, u:(a.x + .5) / n, v:(a.y + 1) / n, room:a.room / n, wide:a.wide / n }));
}
const anchorCache = new Map();
/** anchors of one building picture (cached by picture): the only pixel read, once per picture, on a small copy */
function anchorsOf(im) {
  const key = im.src || im;
  let found = anchorCache.get(key);
  if (found) return found;
  if (typeof document === 'undefined' || !im.naturalWidth) return [];
  const c = document.createElement('canvas'); c.width = c.height = N;
  const p = c.getContext('2d', { willReadFrequently:true });
  p.drawImage(im, 0, 0, N, N);
  let data; try { data = p.getImageData(0, 0, N, N).data; } catch { anchorCache.set(key, []); return []; }
  found = anchorsFromAlpha((x, y) => data[(y * N + x) * 4 + 3]);
  anchorCache.set(key, found);
  return found;
}

/** The flames of one building at this level. box = the drawn picture {x,y,w,h,flip}; anchors in picture coordinates.
 *  Returns world-space flames { x, y (base), w, h }: the VISIBLE flame, never above the room the picture leaves at that spot. */
export function flamePlan(box, anchors, level) {
  if (!(level.flame > .03) || !anchors.length) return [];
  const count = Math.min(anchors.length, 2 + Math.round(level.flame * (anchors.length - 2)));
  return anchors.slice(0, count).map((a, i) => {
    const want = box.h * (.13 + .19 * level.flame) * (i === 0 ? 1.2 : i < 3 ? 1 : .82);
    const h = Math.min(want, a.room * box.h);
    const u = box.flip ? 1 - a.u : a.u;
    return { x:box.x + u * box.w, y:box.y + a.v * box.h, h, w:Math.min(h * .72, a.wide * box.w) };
  });
}

let halo = null, haloEpoch = -1;
function haloSprite() {
  if (halo && haloEpoch !== gpuLossEpoch()) halo = null;
  if (halo || typeof document === 'undefined') return halo;
  haloEpoch = gpuLossEpoch();
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const p = c.getContext?.('2d'); if (!p || p.canvas !== c) return null;
  const g = p.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,150,55,.85)'); g.addColorStop(.3, 'rgba(255,112,34,.5)'); g.addColorStop(.65, 'rgba(235,80,20,.16)'); g.addColorStop(1, 'rgba(220,60,10,0)');
  p.fillStyle = g; p.fillRect(0, 0, 128, 128);
  return halo = c;
}
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const stamp = (ctx, tex, x, y, w, h) => { if (tex) ctx.drawImage(tex.src, tex.sx, tex.sy, tex.sw, tex.sh, x, y, w, h); };

// inside the 128 x 256 flame picture the flame itself spans about these shares (the rest is black matte, made transparent by battle-fx-tex)
const FLAME_W = .62, FLAME_H = .86, FLAME_FOOT = .93;
const KEYS = ['fx-fire-flame-a', 'fx-fire-flame-b', 'fx-fire-flame-c'];
/** A torch frame with its foot faded out. The picture was drawn for a torch bowl, so its foot is a hard round edge: on a wall that reads as a cup stuck to the building. */
const softFeet = new Map(); let softEpoch = -1;
function softFlame(key) {
  const tex = texCell(key);
  if (!tex?.real || typeof document === 'undefined') return tex;
  if (softEpoch !== gpuLossEpoch()) { softFeet.clear(); softEpoch = gpuLossEpoch(); }
  const kept = softFeet.get(key); if (kept) return kept;
  const w = Math.round(tex.sw), h = Math.round(tex.sh), c = document.createElement('canvas'); c.width = w; c.height = h;
  const p = c.getContext?.('2d'); if (!p || p.canvas !== c) return tex;
  p.drawImage(tex.src, tex.sx, tex.sy, tex.sw, tex.sh, 0, 0, w, h);
  p.globalCompositeOperation = 'destination-in';
  const g = p.createLinearGradient(0, h * .58, 0, h * FLAME_FOOT);
  g.addColorStop(0, '#000'); g.addColorStop(.45, 'rgba(0,0,0,.72)'); g.addColorStop(.8, 'rgba(0,0,0,.22)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  p.fillStyle = g; p.fillRect(0, 0, w, h);
  const out = { src:c, sx:0, sy:0, sw:w, sh:h, real:true };
  softFeet.set(key, out);
  return out;
}
/** one flame: the three torch frames cross-faded, its foot swaying; drawn solid then lit a little from inside */
function flame(ctx, f, t, seed) {
  const phase = t / 105 + seed * 9, i = Math.floor(phase), mix = phase - i;
  const breathe = .86 + .14 * Math.sin(t / 170 + seed * 17) * Math.sin(t / 97 + seed * 5);
  const dw = f.w / FLAME_W, dh = f.h / FLAME_H * Math.min(1, breathe);
  const lean = Math.sin(t / 290 + seed * 7) * .07;
  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.transform(1, 0, lean, 1, 0, 0);   // the foot stays put, the tip sways
  const top = -dh * FLAME_FOOT;
  for (const [k, a] of [[i, 1], [i + 1, mix]]) {
    ctx.globalAlpha = .95 * a;
    stamp(ctx, softFlame(KEYS[((k % 3) + 3) % 3]), -dw / 2, top, dw, dh);
  }
  ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .32;
  stamp(ctx, softFlame(KEYS[((i % 3) + 3) % 3]), -dw * .34, -dh * .66 * FLAME_FOOT, dw * .68, dh * .66);
  ctx.restore();
}

/** soft orange light on the ground round a burning building - drawn right after the ground, under every sprite */
export function drawFireGroundGlow(ctx, box, level, t, seed = 0) {
  const gl = haloSprite(); if (!gl || !box || !(level.flame > .03)) return;
  const rx = box.w * (.8 + .4 * level.flame), ry = rx * .5;
  const cx = box.x + box.w / 2, cy = box.y + box.h * .86;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = (.42 + .45 * level.flame) * (.9 + .1 * Math.sin(t / 210 + seed) * Math.sin(t / 130 + seed * 3));
  ctx.drawImage(gl, cx - rx, cy - ry, rx * 2, ry * 2);
  ctx.restore();
}

/** flames, smoke and sparks of one building, drawn right after the building so they share its depth: a character standing in front of the building stays in front of them */
export function drawBuildingFire(ctx, box, level, t, seed = 0) {
  if (!box?.im || !(level.flame > .03 || level.smoke > .02)) return 0;
  const anchors = anchorsOf(box.im);
  if (!anchors.length) return 0;
  const flames = flamePlan(box, anchors, level);
  const gl = haloSprite();
  ctx.save();
  // smoke first: it rises behind the flames. With no flame left (end of a repair) a thin trail still leaves the burnt spots.
  const vents = flames.length ? flames.filter((_, i) => i < 4) : anchors.slice(0, 3).map(a => ({ x:box.x + (box.flip ? 1 - a.u : a.u) * box.w, y:box.y + a.v * box.h, h:box.h * .12 }));
  const smoke = texCell('fx-common-smoke-dark');
  if (level.smoke > .02) for (const [i, v] of vents.entries()) for (let k = 0; k < 3; k++) {
    const ph = (t / 3600 + hash(seed * 31 + i * 7 + k) * .25 + k / 3) % 1;
    const r = box.w * (.09 + .17 * ph) * (.7 + .5 * level.smoke);
    const x = v.x + (Math.sin(ph * 4.2 + i * 2 + k) * .05 + ph * .09) * box.w;
    const y = v.y - v.h * .75 - ph * box.h * .46;
    ctx.globalAlpha = Math.sin(Math.PI * ph) * (.5 + .3 * level.smoke);
    stamp(ctx, smoke, x - r, y - r, r * 2, r * 2);
  }
  // the light each flame throws on the wall behind it
  if (gl) {
    ctx.globalCompositeOperation = 'lighter';
    for (const [i, f] of flames.entries()) {
      const r = f.h * .78;
      ctx.globalAlpha = .26 + .07 * Math.sin(t / 140 + i * 2.6 + seed);
      ctx.drawImage(gl, f.x - r, f.y - f.h * .35 - r * .8, r * 2, r * 1.6);
    }
    ctx.globalCompositeOperation = 'source-over';
  }
  // back to front: the higher flame first
  for (const [i, f] of flames.map((f, i) => [i, f]).sort((a, b) => a[1].y - b[1].y)) flame(ctx, f, t, hash(seed * 13 + i));
  // sparks
  if (flames.length) {
    ctx.globalCompositeOperation = 'lighter';
    const n = Math.round(5 + level.flame * 13);
    for (let k = 0; k < n; k++) {
      const f = flames[k % flames.length], h1 = hash(seed + k * 3.7), ph = (t / (1100 + h1 * 900) + h1) % 1;
      const s = box.w * (.022 + .02 * hash(k * 9.1)) * (1 - ph * .5);
      const x = f.x + (hash(k * 5.3) - .5) * f.w + Math.sin(ph * 7 + k) * box.w * .03;
      const y = f.y - f.h * .5 - ph * box.h * .34;
      ctx.globalAlpha = (1 - ph) * .95;
      stamp(ctx, texCell('fx-fire-embers', k % 2), x - s, y - s, s * 2, s * 2);
    }
  }
  ctx.restore();
  return flames.length;
}
