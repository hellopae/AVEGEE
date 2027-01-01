// L1 — light and shadow on the Zone 1 painted map.
// One sun for the whole town: it stands upper-left, so every object (building, tree, rock, lamp, actor)
// throws its shadow to the lower-right, the same way for everyone and proportional to its height.
//  * ground shadow: the object's own alpha silhouette, sheared once; two baked layers (tight + soft) give a
//    soft edge without shadowBlur / ctx.filter (both silhouettes are baked ONCE into small canvases);
//  * contact shade (AO): a baked radial blob under the base so nothing floats;
//  * a 1/4-resolution "shadow field" (all silhouettes unioned, baked only when the set of casters changes)
//    answers "is this actor standing in a shadow?"; only then is the actor drawn through a small offscreen
//    layer and darkened where the field overlaps it (cheap: usually zero actors are in shade).
// Relation to town-lighting.js (Codex): that file grades the painted ground and owns emissive lava + torch glow.
// This file never re-grades anything; it only multiplies a dark, soft shadow on top of the graded ground, and the
// torch pillars it lights are casters here too (their sprite comes from the same resolver the scenery draws with).
import {townSample} from './town-startup.js';
import { stationBox } from './art.js';
import { TOWN_PROP_SITES, TOWN_HOUSE_SITES, TOWN_DAIS, TOWN_SIZE, onTownLayoutChange, townPaintFloorAt as townFloorAt } from './town-layout.js?v=k1d';
import { floorGrid, shadowBox } from './tree-shadow-clip.js';
import { shadowFloorFor } from './town-shadow-ground.js';
import { activeTownZone, townArtFoot } from './zone-skin.js';
import {LossWeakMap,registerGpuLossReset} from './gpu-budget.js';

// Shadow offset per unit of height. A point H above the foot lands (KX*H, KY*H) right/below the foot.
export const SUN = { kx:.42, ky:.3 };
const SINK = .08;                      // fraction of sprite height the shadow root sits above the lowest visible pixel
const FIELD_RES = .25;                 // shadow-field pixels per world unit
// The cyberhell paving is already dark. Keep faces readable in the
// actor layer without weakening the shadows cast on the ground.
const SHADE_ALPHA = { th:.58, asia:.58, west:.58, cyberhell:.08 };
const SHADE_RGB = '16,8,34';
const GROUND = { tight:'rgba(14,8,26,.20)', soft:'rgba(14,8,26,.15)' };

// ---------- baked silhouettes ----------
const sil = new LossWeakMap();
function silhouette(art, level) {          // level: 'tight' (~192 px) | 'soft' (~40 px, upscaled = blurry)
  let per = sil.get(art); if (!per) { per = {}; sil.set(art, per); }
  if (per[level]) return per[level];
  const aw = art.naturalWidth || art.width, ah = art.naturalHeight || art.height;
  const sc = (level === 'soft' ? 40 : 192) / Math.max(aw, ah);
  const c = document.createElement('canvas');
  c.width = Math.max(2, Math.ceil(aw * sc)); c.height = Math.max(2, Math.ceil(ah * sc));
  // A canvas chooses its backing on the first getContext call. The contour
  // and field passes read pixels, so avoid blocking on a GPU round trip.
  const p = c.getContext('2d', { willReadFrequently:true }); p.imageSmoothingEnabled = true; p.imageSmoothingQuality = 'high';
  p.drawImage(townSample(art,192), 0, 0, c.width, c.height);
  p.globalCompositeOperation = 'source-in'; p.fillStyle = 'rgb(255,255,255)'; p.fillRect(0, 0, c.width, c.height);
  per[level] = c; return c;
}
// Painted sprites carry transparent margins, so the anchor point (x,y) can sit well below the visible base
// (the rock floated ~30 units above its anchor). Shadow and contact shade must follow the VISIBLE base.
const baseCache = new WeakMap();
const BASE_SIZE = 96;
// Read all newly loaded feet in one pass per batch. Reading even a tiny
// canvas back after each draw can require a separate GPU sync per sprite.
function measureBases(images) {
  const N = BASE_SIZE, batch = 16;
  if (!images.length) return;
  const c = document.createElement('canvas');
  c.width = N; c.height = N*Math.min(batch,images.length);
  const p = c.getContext('2d',{willReadFrequently:true});
  for (let start=0; start<images.length; start+=batch) {
    const count = Math.min(batch,images.length-start);
    p.clearRect(0,0,c.width,c.height);
    for(let i=0;i<count;i++) p.drawImage(townSample(images[start+i],N),0,i*N,N,N);
    let pixels;
    try { pixels=p.getImageData(0,0,N,N*count).data; } catch { return; }
    for(let i=0;i<count;i++) {
      const base = measureBase(pixels.subarray(i*N*N*4,(i+1)*N*N*4),N);
      if(base)baseCache.set(images[start+i],base);
    }
  }
}
export function baseOf(art) {
  if(!baseCache.has(art))measureBases([art]);
  return baseCache.get(art) || { b:1, cx:.5, wf:.5 };
}
function measureBase(d,N) {
  let bot = -1;
  for (let y = N - 1; y >= 0 && bot < 0; y--) for (let x = 0; x < N; x++) if (d[(y * N + x) * 4 + 3] > 40) { bot = y; break; }
  if (bot < 0) return null;
  let x1 = N, x2 = -1;
  for (let y = Math.max(0, bot - 12); y <= bot; y++) for (let x = 0; x < N; x++) if (d[(y * N + x) * 4 + 3] > 40) { if (x < x1) x1 = x; if (x > x2) x2 = x; }
  return { b:(bot + 1) / N, cx:(x1 + x2 + 1) / 2 / N, wf:(x2 - x1 + 1) / N };

}
/** Visible ground contact of a sprite anchored at (x,y), drawn w x h, optionally mirrored: {x,y,w}. */
export function visibleBase(art, x, y, w, h, flip = false) {
  if (!art || !(art.naturalWidth || art.width)) return { x, y, w:w * .4 };
  const b = baseOf(art);
  return { x:x + ((flip ? 1 - b.cx : b.cx) - .5) * w, y:y - h * (1 - b.b) - h * SINK, w:b.wf * w };
}
let aoSprite = null;
function ao() {
  if (aoSprite) return aoSprite;
  const c = document.createElement('canvas'); c.width = 64; c.height = 32;
  const p = c.getContext('2d'), g = p?.createRadialGradient?.(0, 0, 0, 0, 0, 32);
  if (!g) return (aoSprite = c);                       // stub canvas (tests): empty blob
  p.translate(32, 16); p.scale(1, .5);
  g.addColorStop(0, 'rgba(10,5,18,.8)'); g.addColorStop(.55, 'rgba(10,5,18,.42)'); g.addColorStop(1, 'rgba(10,5,18,0)');
  p.fillStyle = g; p.beginPath(); p.arc(0, 0, 32, 0, Math.PI * 2); p.fill();
  return (aoSprite = c);
}
/** Soft contact blob under an object's base (rx, ry in world units). */
export function drawContactAO(ctx, x, y, rx, ry, alpha = 1) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.drawImage(ao(), x - rx, y - ry, rx * 2, ry * 2); ctx.restore();
}

// ---------- casters ----------
// caster: {kind:'sprite', art, x, y (foot), left, top (offset of the drawn box from the foot), w, h, flip, lift}
//         {kind:'post', x, y, h, crown}   // lamp / torch / palm placeholders still drawn in code
function spriteCaster(art, x, y, w, h, flip, lift, contour = false) {   // anchor the shadow on the visible base, not on the anchor point
  const b = baseOf(art);
  // the cast shadow starts a little INSIDE the sprite's lowest rows (SINK) so it is attached to the object, not under it
  const off = ((flip ? 1 - b.cx : b.cx) - .5) * w;
  return { kind:'sprite', art, x:x + off, y:y - h * (1 - b.b) - h * SINK, left:-w / 2 - off, top:-h * b.b + h * SINK, w, h, flip, lift, contour };
}

// ---------- P5: buildings cast from their whole ground contour ----------
// A building is painted in 3/4 view: its footprint is a diamond, so the lowest pixel of each COLUMN of the sprite differs
// (the right wall meets the ground well above the front corner).  Rooting the whole shadow at the single lowest point (the old
// spriteCaster root) left a strip of bare pavement between the right wall and its shadow - the building looked like it floated
// (owner image 6, 22 Oct).  Here every column casts from its own lowest opaque pixel (contact line) instead.
// Only buildings (stations, houses) use it; trees/rocks keep the single trunk root (their canopy columns are not ground contact).
const CONTOUR_SINK = .022;              // fraction of sprite height the contact line sits inside the lowest rows
const contourProfiles = new WeakMap();  // art -> Float32Array of per-column lowest opaque row (0..1 of height), 192 columns
function contourProfile(art) {
  let p = contourProfiles.get(art); if (p) return p;
  const s = silhouette(art, 'tight'), cw = s.width, ch = s.height;
  let d; try { d = s.getContext('2d', { willReadFrequently:true }).getImageData(0, 0, cw, ch).data; } catch { d = null; }
  const raw = new Float32Array(cw).fill(-1);
  if (d) for (let x = 0; x < cw; x++) for (let y = ch - 1; y >= 0; y--) if (d[(y * cw + x) * 4 + 3] > 40) { raw[x] = (y + 1) / ch; break; }
  // gaps (spires, doorways) borrow the nearest column's contact; a +-2 column maximum keeps hairline columns attached
  p = new Float32Array(cw);
  let any = -1; for (let x = 0; x < cw; x++) if (raw[x] >= 0) { any = raw[x]; break; }
  let last = any;
  for (let x = 0; x < cw; x++) { if (raw[x] >= 0) last = raw[x]; p[x] = raw[x] >= 0 ? raw[x] : last; }
  const out = new Float32Array(cw);
  for (let x = 0; x < cw; x++) { let m = 0; for (let k = -2; k <= 2; k++) m = Math.max(m, p[Math.min(cw - 1, Math.max(0, x + k))]); out[x] = m; }
  contourProfiles.set(art, out); return out;
}
const BAKE = .6;                        // baked shadow pixels per world unit
const contourCache = new LossWeakMap();     // art -> Map(key -> baked | null)
/** Pure core of the contour shadow (exported for tests): inverse-maps every shadow pixel to the sprite.
 *  a shadow pixel (x,y) relative to the foot comes from the sprite point (X, yb(X) - v) with v = (y - yb(X)) / ky, X = x - kx*v,
 *  where yb(X) is the ground-contact row of the sprite column under X (no per-column strips, so no hatching).
 *  alpha = silhouette alpha (sw*sh, 0..255) · prof = per-column contact (0..1 of height, any column count) ·
 *  c = {left, top, w, h, flip, lift} foot-relative sprite box · returns {W,H,x,y,data (RGBA, white)} in bake pixels. */
export function contourShadowPixels(alpha, sw, sh, prof, c, bake = BAKE) {
  const pw = prof.length, kx = SUN.kx * c.lift, ky = SUN.ky * c.lift, sink = c.h * CONTOUR_SINK;
  const cols = new Float32Array(sw); let minY = 1e9, maxY = -1e9;
  for (let i = 0; i < sw; i++) {
    const k = Math.min(pw - 1, Math.max(0, Math.floor((c.flip ? 1 - (i + .5) / sw : (i + .5) / sw) * pw)));
    cols[i] = c.top + prof[k] * c.h - sink; minY = Math.min(minY, cols[i]); maxY = Math.max(maxY, cols[i]);
  }
  const ybAt = X => { const f = Math.min(sw - 1, Math.max(0, (X - c.left) / c.w * sw - .5)), i = Math.floor(f), j = Math.min(sw - 1, i + 1), t = f - i;
    return cols[i] * (1 - t) + cols[j] * t; };
  const x0 = c.left, x1 = c.left + c.w + kx * c.h, y0 = minY, y1 = maxY + ky * c.h + 2;
  const W = Math.max(2, Math.ceil((x1 - x0) * bake)), H = Math.max(2, Math.ceil((y1 - y0) * bake));
  const data = new Uint8ClampedArray(W * H * 4);
  const alphaAt = (fx, fy) => { // bilinear alpha of the silhouette at fractional pixel (fx,fy)
    if (fx < 0 || fy < 0 || fx > sw - 1 || fy > sh - 1) return 0;
    const ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy, jx = Math.min(sw - 1, ix + 1), jy = Math.min(sh - 1, iy + 1);
    const a = alpha[iy * sw + ix], b = alpha[iy * sw + jx], d = alpha[jy * sw + ix], e = alpha[jy * sw + jx];
    return (a * (1 - tx) + b * tx) * (1 - ty) + (d * (1 - tx) + e * tx) * ty;
  };
  for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
    const xw = x0 + (px + .5) / bake, yw = y0 + (py + .5) / bake;
    let X = xw, v = 0;
    for (let it = 0; it < 4; it++) { v = (yw - ybAt(X)) / ky; X = xw - kx * v; }
    if (v < 0 || X < c.left || X > c.left + c.w) continue;
    const Y = ybAt(X) - v;                               // foot-relative sprite row
    if (Y < c.top || Y > c.top + c.h) continue;
    let fx = (X - c.left) / c.w * sw - .5; if (c.flip) fx = sw - 1 - fx;
    const a = alphaAt(fx, (Y - c.top) / c.h * sh - .5);
    if (a <= 0) continue;
    const o = (py * W + px) * 4; data[o] = data[o + 1] = data[o + 2] = 255; data[o + 3] = a;
  }
  return { W, H, x:x0, y:y0, data, bake };
}
function bakeContour(c, level) {
  const key = [level, c.w | 0, c.h | 0, c.flip ? 1 : 0, c.lift, c.left | 0, c.top | 0].join('|');
  let per = contourCache.get(c.art); if (!per) { per = new Map(); contourCache.set(c.art, per); }
  if (per.has(key)) return per.get(key);
  let baked = null;
  try {
    const s = silhouette(c.art, level), sw = s.width, sh = s.height;
    const px = s.getContext('2d', { willReadFrequently:true }).getImageData(0, 0, sw, sh).data;
    const alpha = new Uint8Array(sw * sh); for (let i = 0; i < alpha.length; i++) alpha[i] = px[i * 4 + 3];
    const r = contourShadowPixels(alpha, sw, sh, contourProfile(c.art), c);
    const cv = document.createElement('canvas'); cv.width = r.W; cv.height = r.H;
    const p = cv.getContext('2d', { willReadFrequently:true }), img = p.createImageData(r.W, r.H); img.data.set(r.data); p.putImageData(img, 0, 0);
    baked = { canvas:cv, x:r.x, y:r.y, w:r.W / BAKE, h:r.H / BAKE };
  } catch { baked = null; }
  per.set(key, baked); return baked;
}

// propArt(p) = the scenery's own resolver (town-scenery.js: tree / rock / torch-pillar sprite), so shadow == what is drawn
const treeArt = (p, resolve, propArt) => propArt ? propArt(p) : (p.key ? (resolve(p.key) || (p.kind === 'tree' ? resolve('town-tree-th') : null)) : null);
/** E3b decision 1 (3 Dec): zone 1's walk mask is only the paths, not the whole floor, so E3b left zone 1 uncut.  N1 (3 Dec): zone 1 has its own "ground a shadow may fall on" mask (town-shadow-ground.js), so every zone is cut at the edge of its floor now. */
export const floorClipZone = zone => true;
/** N3b/N3c: clip house, station and prop shadows to the floor in the Eastern and Western cities. */
export const floorClipAllZone = zone => zone === 'asia' || zone === 'west';
export function listCasters(resolve, houseKey, stations, propArt) {
  const out = [];
  for (const p of TOWN_PROP_SITES) {
    const art = treeArt(p, resolve, propArt);
    if (art) {
      const h = p.w * (art.naturalHeight || art.height) / (art.naturalWidth || art.width);
      const foot=townArtFoot(art,p.x,p.y,p.w,h);
      out.push(spriteCaster(art, foot.x, foot.y, p.w, h, false, 1));
      if (p.kind === 'tree' ? floorClipZone(activeTownZone()) : floorClipAllZone(activeTownZone())) out[out.length - 1].floorClip = true;
    } else if (p.kind === 'lamp' || p.kind === 'torch' || p.kind === 'palm') {
      out.push({ kind:'post', x:p.x, y:p.y, h:p.h || 72, crown:p.kind === 'palm' ? p.w * .5 : 0, floorClip:floorClipAllZone(activeTownZone()) });
    } else if (p.kind === 'rock') {
      out.push({ kind:'post', x:p.x, y:p.y, h:p.w * .34, crown:p.w * .3, floorClip:floorClipAllZone(activeTownZone()) });
    }
  }
  const houseFallback = resolve('town-house-th');
  TOWN_HOUSE_SITES.forEach((s, i) => {
    const art = resolve(houseKey(i)) || houseFallback; if (!art) return;
    out.push(spriteCaster(art, s.x, s.y, s.w, s.h, !!s.flip, 1, true));
    if (floorClipAllZone(activeTownZone())) out[out.length - 1].floorClip = true;
  });
  for (const d of stations) {
    const b = stationBox(d); if (!b) continue;
    // Full facade silhouette: the former .48 lift cut the roof and crane shadows in half,
    // leaving the large punishment buildings looking detached from their ground plane.
    out.push(spriteCaster(b.im,b.x+b.w/2,b.y+b.h,b.w,b.h,!!b.flip,.92,true));
    if (floorClipAllZone(activeTownZone())) out[out.length - 1].floorClip = true;   // N3b
  }
  const dais = resolve('town-judgment-th');
  if (dais) {   // a flat platform: its sprite height is mostly ground, so it throws a short shadow
    const h = TOWN_DAIS.w * dais.naturalHeight / dais.naturalWidth;
    out.push(spriteCaster(dais, TOWN_DAIS.x, TOWN_DAIS.y, TOWN_DAIS.w, h, false, .32));
  }
  return out;
}
function paintCaster(ctx, c, level, fill) {
  if (c.kind === 'post') {
    ctx.save(); ctx.fillStyle = ctx.strokeStyle = fill;
    const tx = c.x + SUN.kx * c.h, ty = c.y + SUN.ky * c.h;
    ctx.lineCap = 'round'; ctx.lineWidth = level === 'soft' ? 7 : 3.6;
    ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(tx, ty); ctx.stroke();
    if (c.crown) { ctx.beginPath(); ctx.ellipse(tx, ty, c.crown, c.crown * .38, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore(); return;
  }
  const baked = c.contour ? bakeContour(c, level) : null;
  if (baked) { ctx.drawImage(baked.canvas, c.x + baked.x, c.y + baked.y, baked.w, baked.h); return; }
  const s = silhouette(c.art, level);
  ctx.save();
  // (u,v) with v up from the foot -> (x + kx*|v|, y + ky*|v|): sheared and flattened, mirrored vertically
  ctx.transform(1, 0, -SUN.kx * c.lift, -SUN.ky * c.lift, c.x, c.y);
  if (c.flip) { ctx.translate(c.left + c.w / 2, 0); ctx.scale(-1, 1); ctx.translate(-(c.left + c.w / 2), 0); }
  ctx.drawImage(s, c.left, c.top, c.w, c.h);
  ctx.restore();
}

// ---------- state: caster list + shadow field, rebuilt only when the set of ready art changes ----------
let casters = [], signature = '', field = null, fieldAlpha = null, fieldTint = null;
// T1c: the shadow tint canvas and the small scratch canvases are blank after a GPU loss; the signature check rebuilds the field on the next frame
registerGpuLossReset('town-shade', () => { signature = ''; field = null; fieldAlpha = null; fieldTint = null; layer = null; aoSprite = null; });
function sig(resolve, houseKey, stations, propArt) {
  let s = activeTownZone() + '|' + stations.map(d => d.k).join(',') + '|';   // M2: the zone is part of the signature (each zone has its own sprites)
  if (propArt) { const t = TOWN_PROP_SITES.find(p => p.kind === 'torch'); const a = t && propArt(t); s += a && (a.naturalWidth || a.width) ? 'T1' : 'T0'; }
  for (const k of ['town-tree-th', 'town-judgment-th', 'town-house-th', 'town-prop-rock', 'town-prop-palm',
                   'town-prop-lamp-gold', 'town-tree-red-th', 'town-tree-snow-th',   // K1e sprites load async: rebuild the shadow field when they arrive
                   ...TOWN_HOUSE_SITES.map((_,i)=>houseKey(i))]) { const a = resolve(k); s += a && (a.naturalWidth || a.width) ? '1' : '0'; }
  for (const d of stations) { const b = stationBox(d); s += b ? '1' : '0'; }
  return s;
}
function rebuildField() {
  const w = Math.ceil(TOWN_SIZE.w * FIELD_RES), h = Math.ceil(TOWN_SIZE.h * FIELD_RES);
  if (!field) { field = document.createElement('canvas'); field.width = w; field.height = h; fieldTint = document.createElement('canvas'); fieldTint.width = w; fieldTint.height = h; }
  const p = field.getContext('2d', { willReadFrequently: true });
  p.setTransform(1, 0, 0, 1, 0, 0); p.clearRect(0, 0, w, h);
  p.imageSmoothingEnabled = true; p.setTransform(FIELD_RES, 0, 0, FIELD_RES, 0, 0);
  for (const c of casters) paintCaster(p, c, 'soft', 'rgb(255,255,255)');
  try { fieldAlpha = p.getImageData(0, 0, w, h).data; } catch { fieldAlpha = null; }
  const t = fieldTint.getContext('2d'); t.setTransform(1, 0, 0, 1, 0, 0); t.clearRect(0, 0, w, h);
  t.drawImage(field, 0, 0); t.globalCompositeOperation = 'source-in'; t.fillStyle = `rgb(${SHADE_RGB})`; t.fillRect(0, 0, w, h);
  t.globalCompositeOperation = 'source-over';
}
/** Call once per frame before drawing shadows / actors (cheap when nothing changed). */
export function updateTownShade(resolve, houseKey, stations, propArt) {
  const s = sig(resolve, houseKey, stations, propArt);
  if (s === signature) return;
  const pending = new Set();
  const add = art => { if(art && !baseCache.has(art)) pending.add(art); };
  for(const p of TOWN_PROP_SITES)add(treeArt(p,resolve,propArt));
  TOWN_HOUSE_SITES.forEach((_,i)=>add(resolve(houseKey(i)) || resolve('town-house-th')));
  for(const d of stations)add(stationBox(d)?.im);
  add(resolve('town-judgment-th'));
  measureBases([...pending]);
  signature = s; casters = listCasters(resolve, houseKey, stations, propArt); rebuildField(); scheduleContourWarm();
}
// PERF-1110: a building's contour shadow is baked on its first visible frame (a 80-160 ms main-thread stall each, 3-4 of them while walking through the town).
// The bakes are the same pure function with the same inputs, so they are simply done early: one per idle slot right after the casters change, in the order
// the list has them, instead of in the middle of a walk.  A frame that needs one before its turn still bakes it on the spot (cache hit afterwards).
let warmTimer = 0;
function scheduleContourWarm() {
  if (typeof setTimeout !== 'function' || typeof document === 'undefined') return;
  clearTimeout(warmTimer);
  const todo = []; for (const c of casters) if (c.kind === 'sprite' && c.contour) for (const level of ['tight', 'soft']) todo.push([c, level]);
  for (const c of casters) if (c.floorClip) todo.push([c, 'clip']);   // E3b: the floor-clipped shadow of each tree is baked in the same idle slots
  const step = () => {
    warmTimer = 0;
    if (!todo.length || typeof document === 'undefined') return;
    // The town is covered. Do not bake its next shadow into an arena or room frame.
    if (document.querySelector?.('#dlg[open]')) {
      warmTimer = setTimeout(step, 350);
      return;
    }
    const next = todo.shift(); if (!next) return;
    try { if (next[1] === 'clip') { if (next[0].clipBake === undefined) next[0].clipBake = bakeClipped(next[0]); } else bakeContour(next[0], next[1]); } catch { /* the on-demand path reports it */ }
    warmTimer = setTimeout(step, 120);   // leave several frames between two bakes
  };
  if (todo.length) warmTimer = setTimeout(step, 600);
}
onTownLayoutChange(() => { signature = ''; });   // M2: casters follow the placed objects of the active zone layout
export const townShadeStats = () => ({ casters:casters.length, field:!!fieldAlpha });

const fieldAt = (x, y) => {
  if (!fieldAlpha) return 0;
  const ix = (x * FIELD_RES) | 0, iy = (y * FIELD_RES) | 0, w = field.width;
  if (ix < 0 || iy < 0 || ix >= w || iy >= field.height) return 0;
  return fieldAlpha[(iy * w + ix) * 4 + 3];
};
/** 0..255: the strongest shadow found over the actor's body (sampled on a small grid). */
export function townShadeAt(x, y, h) {
  let m = 0;
  for (const fy of [.02, .3, .6, .9]) for (const fx of [-.3, 0, .3]) m = Math.max(m, fieldAt(x + fx * h, y - fy * h));
  return m;
}

// ---------- drawing ----------
// E3b (owner 3 Dec, MP9b): a tree on a ledge threw its shadow over the cliff face / the wall / the air beyond the floor.  Each tree's shadow (the same two silhouettes, the same alphas) is baked ONCE into one small
// canvas and multiplied (destination-in) by the floor under it - townFloorAt() sampled every CLIP_CELL map units, grown by CLIP_GROW so the soft edge is not bitten off, upscaled bilinearly so the cut is soft.
// The shadow stays exactly as before wherever there is floor; the trees' contact shade (AO) and every other caster are untouched.  A tree cannot be baked (no canvas) = drawn the old way.
const CLIP_CELL = 4, CLIP_GROW = 5, CLIP_BAKE = 1;     // map units per floor cell · map units the shadow may reach past the floor · baked pixels per map unit (the silhouettes themselves are ~1 px per unit)
// N3b: lamps / torches / rock stand-ins ('post' casters, a thin line + crown) are cut at the floor the same way.
const casterBox = c => c.kind === 'post'
  ? { x:c.x - c.crown - 6, y:c.y - 6, w:SUN.kx * c.h + c.crown * 2 + 12, h:SUN.ky * c.h + c.crown * .76 + 12 }
  : shadowBox(c, SUN.kx, SUN.ky);
/** the very layers of the unclipped draw (same colours, same alphas) of one caster */
function paintShadowLayers(p, c) {
  if (c.kind === 'post') { for (const level of ['soft', 'tight']) paintCaster(p, c, level, GROUND[level]); return; }
  for (const level of ['soft', 'tight']) { p.save(); p.globalAlpha = level === 'soft' ? .3 : .38; paintTinted(p, c, level); p.restore(); }
}
function bakeClipped(c) {
  try {
    const b = casterBox(c), pad = CLIP_CELL * 2;
    const bx = Math.floor(b.x - pad), by = Math.floor(b.y - pad), bw = Math.ceil(b.w + pad * 2), bh = Math.ceil(b.h + pad * 2);
    if (!(bw > 1 && bh > 1) || bw * bh > 1.2e6) return null;
    const cv = document.createElement('canvas'); cv.width = Math.ceil(bw * CLIP_BAKE); cv.height = Math.ceil(bh * CLIP_BAKE);
    const p = cv.getContext('2d'); if (!p) return null;
    p.setTransform(CLIP_BAKE, 0, 0, CLIP_BAKE, -bx * CLIP_BAKE, -by * CLIP_BAKE); p.imageSmoothingEnabled = true;
    paintShadowLayers(p, c);   // the very draw of the unclipped path
    const cols = Math.ceil(bw / CLIP_CELL), rows = Math.ceil(bh / CLIP_CELL), grid = floorGrid(shadowFloorFor(activeTownZone(), townFloorAt), bx, by, cols, rows, CLIP_CELL, CLIP_GROW);
    const m = document.createElement('canvas'); m.width = cols; m.height = rows;
    const mc = m.getContext('2d'), id = mc.createImageData(cols, rows);
    for (let i = 0; i < grid.length; i++) id.data[i * 4 + 3] = grid[i] ? 255 : 0;
    mc.putImageData(id, 0, 0);
    p.setTransform(1, 0, 0, 1, 0, 0); p.globalCompositeOperation = 'destination-in'; p.imageSmoothingEnabled = true; p.imageSmoothingQuality = 'low';
    p.drawImage(m, 0, 0, cols, rows, 0, 0, cols * CLIP_CELL * CLIP_BAKE, rows * CLIP_CELL * CLIP_BAKE);
    p.globalCompositeOperation = 'source-over';
    return { canvas:cv, x:bx, y:by, w:cv.width / CLIP_BAKE, h:cv.height / CLIP_BAKE };
  } catch { return null; }
}
/** N3b evidence tool (browser only): draws the town's ground shadows exactly as the game does (drawTownShadows) into a half-resolution canvas of the whole map and reports where the
 *  shadow is on ground that is NOT floor (floorOf grown by `grow` map units) and not hidden under a caster's own picture.
 *  Returns {total, off, blobs:[{x, y, w, h, area}] (map units, biggest first), mask: Uint8Array (cols x rows at AUDIT_SCALE)}; `total` / `off` = shadow alpha sum / off-floor alpha sum in map units squared. */
export function auditShadowOverhang({ floorOf = shadowFloorFor(activeTownZone(), townFloorAt), grow = 10, scale = .5, minAlpha = 12 } = {}) {
  const W = Math.ceil(TOWN_SIZE.w * scale), H = Math.ceil(TOWN_SIZE.h * scale);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const p = cv.getContext('2d', { willReadFrequently: true }); p.setTransform(scale, 0, 0, scale, 0, 0);
  drawTownShadows(p);
  const body = document.createElement('canvas'); body.width = W; body.height = H;
  const q = body.getContext('2d', { willReadFrequently: true }); q.setTransform(scale, 0, 0, scale, 0, 0);
  for (const c of casters) {
    if (c.kind !== 'sprite') continue;
    q.save();
    if (c.flip) { q.translate(c.x + c.left + c.w / 2, 0); q.scale(-1, 1); q.translate(-(c.x + c.left + c.w / 2), 0); }
    q.drawImage(townSample(c.art,192), c.x + c.left, c.y + c.top, c.w, c.h); q.restore();
  }
  const sh = p.getImageData(0, 0, W, H).data, bd = q.getImageData(0, 0, W, H).data;
  const floor = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) floor[y * W + x] = floorOf((x + .5) / scale, (y + .5) / scale) ? 1 : 0;
  const r = Math.max(1, Math.round(grow * scale)), tmp = new Uint8Array(W * H), near = new Uint8Array(W * H);   // floor grown by r pixels (separable box)
  for (let y = 0; y < H; y++) { let last = -1e9; for (let x = 0; x < W; x++) { if (floor[y * W + x]) last = x; tmp[y * W + x] = x - last <= r ? 1 : 0; } last = 1e9; for (let x = W - 1; x >= 0; x--) { if (floor[y * W + x]) last = x; if (last - x <= r) tmp[y * W + x] = 1; } }
  for (let x = 0; x < W; x++) { let last = -1e9; for (let y = 0; y < H; y++) { if (tmp[y * W + x]) last = y; near[y * W + x] = y - last <= r ? 1 : 0; } last = 1e9; for (let y = H - 1; y >= 0; y--) { if (tmp[y * W + x]) last = y; if (last - y <= r) near[y * W + x] = 1; } }
  const mask = new Uint8Array(W * H); let total = 0, off = 0;
  for (let i = 0; i < W * H; i++) { const a = sh[i * 4 + 3]; if (!a) continue; total += a; if (a >= minAlpha && !near[i] && bd[i * 4 + 3] < 40) { mask[i] = 1; off += a; } }
  const seen = new Uint8Array(W * H), blobs = [], k = 1 / (scale * scale * 255);
  for (let i0 = 0; i0 < W * H; i0++) {
    if (!mask[i0] || seen[i0]) continue;
    const q2 = [i0]; seen[i0] = 1; let x1 = W, y1 = H, x2 = 0, y2 = 0, n = 0;
    for (let h = 0; h < q2.length; h++) { const i = q2[h], x = i % W, y = (i / W) | 0; n++; x1 = Math.min(x1, x); x2 = Math.max(x2, x); y1 = Math.min(y1, y); y2 = Math.max(y2, y);
      for (const j of [x ? i - 1 : -1, x < W - 1 ? i + 1 : -1, y ? i - W : -1, y < H - 1 ? i + W : -1]) if (j >= 0 && mask[j] && !seen[j]) { seen[j] = 1; q2.push(j); } }
    if (n >= 6) blobs.push({ x: Math.round(x1 / scale), y: Math.round(y1 / scale), w: Math.round((x2 - x1 + 1) / scale), h: Math.round((y2 - y1 + 1) / scale), area: Math.round(n / (scale * scale)) });
  }
  blobs.sort((a, b2) => b2.area - a.area);
  return { total: Math.round(total * k), off: Math.round(off * k), blobs, W, H, scale, mask };
}
function drawClippedTreeShadows(ctx, x0, y0, x1, y1) {
  for (const c of casters) {
    if (!c.floorClip) continue;
    if (c.clipBake === undefined) {
      const b = casterBox(c), pad = CLIP_CELL*2 + 2;
      if (b.x+b.w+pad<x0 || b.x-pad>x1 || b.y+b.h+pad<y0 || b.y-pad>y1) continue;
      c.clipBake = bakeClipped(c);
    }
    const k = c.clipBake;
    if (!k) { paintShadowLayers(ctx, c); continue; }
    if (k.x + k.w < x0 || k.x > x1 || k.y + k.h < y0 || k.y > y1) continue;
    ctx.drawImage(k.canvas, k.x, k.y, k.w, k.h);
  }
}
/** Ground shadows of every caster (call before the depth-sorted layer, after the terrain). */
export function drawTownShadows(ctx) {
  const m = ctx.getTransform?.(), plain = m && !m.b && !m.c && m.a && m.d;
  const x0 = plain ? -m.e / m.a : -1e9, y0 = plain ? -m.f / m.d : -1e9;
  const x1 = plain ? x0 + ctx.canvas.width / m.a : 1e9, y1 = plain ? y0 + ctx.canvas.height / m.d : 1e9;
  drawClippedTreeShadows(ctx, x0, y0, x1, y1);
  // PERF-1110: 'high' quality turns every sheared silhouette blit into a bicubic/mip draw (~2.5 ms/frame on an iGPU at DPR 2); the shadows are soft
  // dark blobs drawn at or above their baked resolution, so bilinear is visually identical (pixel-diffed, see Output/Toby/2026-11-10-avegee-perf-stutter.md).
  ctx.save(); ctx.imageSmoothingQuality = 'low';
  for (const level of ['soft', 'tight']) {
    ctx.fillStyle = ctx.strokeStyle = GROUND[level];
    for (const c of casters) {
      if (c.floorClip) continue;   // E3b: drawn above, clipped to the floor
      const reach = (c.kind === 'post' ? c.h : c.h * c.lift) * SUN.kx + (c.kind === 'post' ? c.crown : c.w);
      if (c.x + reach < x0 || c.x - reach > x1 || c.y + reach * .5 < y0 || c.y - (c.kind === 'post' ? c.h : c.h) > y1) continue;
      if (c.kind === 'sprite') {   // sprites are silhouettes in white: tint through alpha of a pre-multiplied colour pass
        ctx.save(); ctx.globalAlpha = level === 'soft' ? .3 : .38;
        paintTinted(ctx, c, level); ctx.restore();
      } else paintCaster(ctx, c, level, GROUND[level]);
    }
  }
  ctx.restore();
}
// Silhouettes are baked white; tint them dark with one small scratch canvas per level instead of per-sprite colour variants.
const dark = new LossWeakMap();
function paintTinted(ctx, c, level) {
  const b = c.contour ? bakeContour(c, level) : null;
  if (b) {
    if (!b.dark) { const d = document.createElement('canvas'); d.width = b.canvas.width; d.height = b.canvas.height; const p = d.getContext('2d');
      if (p) { p.drawImage(b.canvas, 0, 0); p.globalCompositeOperation = 'source-in'; p.fillStyle = '#0e081a'; p.fillRect(0, 0, d.width, d.height); } b.dark = d; }
    ctx.drawImage(b.dark, c.x + b.x, c.y + b.y, b.w, b.h); return;
  }
  let per = dark.get(c.art); if (!per) { per = {}; dark.set(c.art, per); }
  if (!per[level]) {
    const s = silhouette(c.art, level), d = document.createElement('canvas'); d.width = s.width; d.height = s.height;
    const p = d.getContext('2d'); p.drawImage(s, 0, 0); p.globalCompositeOperation = 'source-in'; p.fillStyle = '#0e081a'; p.fillRect(0, 0, d.width, d.height);
    per[level] = d;
  }
  ctx.save();
  ctx.transform(1, 0, -SUN.kx * c.lift, -SUN.ky * c.lift, c.x, c.y);
  if (c.flip) { ctx.translate(c.left + c.w / 2, 0); ctx.scale(-1, 1); ctx.translate(-(c.left + c.w / 2), 0); }
  ctx.drawImage(per[level], c.left, c.top, c.w, c.h);
  ctx.restore();
}

/** Soft ground shadow + contact blob of one actor (feet at x,y; height h). Drawn with the ground shadows. */
export function drawActorShadow(ctx, x, y, h) {
  const len = h * .62;
  ctx.save(); ctx.globalAlpha = .26;
  ctx.drawImage(ao(), x - h * .12, y - h * .06, h * .55 + len * .6, h * .17);   // long soft blob toward the lower right
  ctx.restore();
}

let layer = null, actorShade = true;
/** Test / tool hook: switch the actor darkening on or off (A/B screenshots). */
export const setActorShade = on => { actorShade = !!on; };
/** Draw an actor; if it stands in a building/tree shadow, darken the part that is shaded (no per-frame filters). */
export function withTownShade(ctx, x, y, h, draw) {
  if (!actorShade || !fieldAlpha || townShadeAt(x, y, h) < 24) return draw(ctx);
  const m = ctx.getTransform(); if (m.b || m.c || !m.a) return draw(ctx);
  const sc = m.a, bw = h * 1.5, bh = h * 1.4, left = x - bw / 2, top = y - h * 1.25;
  const pw = Math.ceil(bw * sc), ph = Math.ceil(bh * sc);
  if (pw > 1400 || ph > 1400 || pw < 2 || ph < 2) return draw(ctx);
  if (!layer) layer = document.createElement('canvas');
  if (layer.width < pw || layer.height < ph) { layer.width = Math.max(layer.width, pw); layer.height = Math.max(layer.height, ph); }
  const p = layer.getContext('2d'); p.setTransform(1, 0, 0, 1, 0, 0); p.globalCompositeOperation = 'source-over';
  p.globalAlpha = 1; p.clearRect(0, 0, layer.width, layer.height); p.imageSmoothingEnabled = true;
  p.setTransform(sc, 0, 0, sc, -left * sc, -top * sc);
  const r = draw(p);
  p.setTransform(1, 0, 0, 1, 0, 0); p.globalCompositeOperation = 'source-atop'; p.globalAlpha = SHADE_ALPHA[activeTownZone()] ?? .58;
  p.drawImage(fieldTint, left * FIELD_RES, top * FIELD_RES, bw * FIELD_RES, bh * FIELD_RES, 0, 0, pw, ph);
  p.globalCompositeOperation = 'source-over'; p.globalAlpha = 1;
  ctx.save(); ctx.imageSmoothingEnabled = true; ctx.drawImage(layer, 0, 0, pw, ph, left, top, bw, bh); ctx.restore();
  return r;
}
