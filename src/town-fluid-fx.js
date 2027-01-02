// Z1-V5-FX: the painted lava / waterfall / river / ice / cloud-sea FRAMES (img/map-zone1/v5-fx, drawn by Codex) played over the v5 ground.
//
// Code only places, clips, blends and plays the drawn frames; it never recolours or filters them.
//  * Layout = fx-layout.json, in the 4915x3277 master space of v5 (== the 3840x2560 world). It is world based, so swapping the ground for the
//    2x v7 set (zone-skin.js terrain) changes nothing here.
//  * Each piece is clipped by its own coverage mask (alpha) and blended over the ground with the blend / opacity of the layout.
//  * Frames are cross-faded in time: frame N -> N+1 (and 8 -> 1) with premultiplied 'lighter' adds weighted (1-m, m), a true linear mix of two
//    DRAWN frames, so the seam between two drawn batches never jumps.
//  * Only pieces that touch the camera are fetched, decoded and drawn. Tiles are pre-scaled once (3 detail levels); every frame composes just the
//    visible part of a piece into a per-piece layer canvas at <= screen resolution, then blits it once. Nothing is read back.
//  * The clock stops with pause / hidden tab; reduced motion or the "weather" setting off draws nothing (the painted ground still holds the water).
//  * While this layer owns the fluids, the old particle flow (town-flow.js) and the old cloud banks (town-night-effects.js) step aside.
import { weatherEnabled } from './map-ambient.js?v=mapfx-k1d';
import { TOWN_SIZE } from './town-layout.js?v=k1d';
import { activeTownSkin } from './zone-skin.js';
import { zone234Old } from './zone-clouds.js';
import {registerGpuLossReset} from './gpu-budget.js';
import { graphicsProfile } from './graphics-setting.js';   // GFX-1110
import { inkMap, inked, cellRuns, worthCutting, drawRuns } from './fluid-ink.js';   // FPS56
import { fluidMode, ensureFluidShader, fluidShaderActive, fluidShaderPending, drawFluidShader, shaderStoreOf, FLUID_RESOLUTION } from './fluid-shader.js';   // FLUID-SHADER (default; ?fluid=frames = the drawn frames)

export const FLUID_TILE_LEVELS = Object.freeze([2.56, 1.28, .64]);   // pre-scaled tile density, px per world unit
export const SHADER_BASE_MS = 33;                                    // FLUID-Z234: zones 2-4: the shader pass runs 30 times a second at most, in High graphics too
export const SHADER_LOD_MS = 200;                                     // FLUID-Z234: zones 2-4, whole-map view: the shader runs this often at most
export const FLUID_MAX_SCALE = 2.56;                                  // the composing layer never exceeds this many px per world unit
const LOAD_PAD = 520;            // world units around the camera in which pieces start loading
const MAX_LOADING = 3;
const MIP_LEVELS = 4;
const RETRY_MS = 8000;           // a sheet / mask that failed to load is asked for again after this long
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const mod = (n, d) => ((n % d) + d) % d;

// ------------------------------------------------------------------------------------------------ pure helpers (unit tested)
/** Which two drawn frames to mix at `ms`, and how much of the second: `{i, j, mix}`. Linear in time, wraps n-1 -> 0 without a step. */
export function fluidFrame(frames, fps, ms) {
  if (!(frames > 1)) return { i: 0, j: 0, mix: 0 };
  const phase = Math.max(0, ms) / 1000 * fps, base = Math.floor(phase);
  return { i: base % frames, j: (base + 1) % frames, mix: phase - base };
}
/** World rectangle [x,y,w,h] of a piece (its mask rectangle) for a layout with `masterSize` / `worldSize`. */
export function fluidPieceRect(piece, layout) {
  const ux = layout.worldSize[0] / layout.masterSize[0], uy = layout.worldSize[1] / layout.masterSize[1], [x, y, w, h] = piece.maskRectPx;
  return [x * ux, y * uy, w * ux, h * uy];
}
/** Centre of a drifting puff at `sec`: moves linearly and wraps inside the region rectangle (the draw adds +-1 period copies). */
export function fluidPuffCenter(piece, sec) {
  const [rx, ry, rw, rh] = piece.rectWorld;
  return [rx + mod(piece.driftOriginWorld[0] - rx + piece.driftWorld[0] * sec, rw), ry + mod(piece.driftOriginWorld[1] - ry + piece.driftWorld[1] * sec, rh)];
}
/** Smallest pre-scaled density that is not coarser than `scale` device px per world unit (the sharpest level when zoomed in past it). */
export function fluidTileLevel(scale) {
  let pick = 0;
  for (let k = 0; k < FLUID_TILE_LEVELS.length; k++) if (FLUID_TILE_LEVELS[k] >= scale * .85) pick = k;
  return pick;
}
/** Largest mip whose frame is still at least as big as the destination (never magnifies a mip, never shimmers a big downscale). */
export function fluidMipFor(sourcePx, destPx) {
  let k = 0;
  while (k < MIP_LEVELS - 1 && sourcePx / 2 ** (k + 1) >= destPx * .92) k++;
  return k;
}
/** FX2 placed sprites. spot = [x, y, w, h, rot, phase, period, dx, dy]; returns the state of one sprite at `sec`, or null while it rests.
 *  swell = a wave crest that rises, drifts (dx,dy) toward the shore and fades, every period, each spot on its own phase;
 *  once  = plays the drawn frames once per period during the first `win` of it, then rests; rise = loops the drawn frames while drifting (dx,dy) and fading in/out. */
export function fluidSpotState(piece, spot, sec) {
  const period = spot[6] || 4, f = mod(sec / period + spot[5], 1), n = piece.frames, fps = piece.fps || 8;
  if (piece.mode === 'once') {
    const win = piece.win || .5;
    if (f >= win) return null;
    const g = f / win, pos = Math.min(n - 1, g * (n - 1)), i = Math.floor(pos), j = Math.min(n - 1, i + 1);
    const alpha = piece.group === 'sparkle' ? Math.sin(Math.PI * g) : Math.min(1, g * 6, (1 - g) * 6);   // glints swell and fade; a bubble only needs soft ends
    return { alpha, i, j, mix: pos - i, ox: 0, oy: 0 };
  }
  const fr = fluidFrame(n, fps, (sec + spot[5] * period) * 1000);
  if (piece.mode === 'rise') return { alpha: Math.sin(Math.PI * f) ** 1.2, ...fr, ox: spot[7] * f, oy: spot[8] * f };
  return { alpha: Math.sin(Math.PI * f) ** 1.5, ...fr, ox: spot[7] * (f - .5), oy: spot[8] * (f - .5) };   // swell
}
/** FLUID-SHADER: the drawn frames the shader replaces (lava / ice / river surfaces, every fall, the cloud sea and its puffs).  Spots (bubbles, steam, embers, sparkle) and the bank foam are not among them. */
export const fluidShaderReplaces = p => (p.kind === 'tile' && (p.group === 'lava' || p.group === 'ice' || p.group === 'river' || p.group === 'cloud')) || p.kind === 'rect' || p.kind === 'puff';
/** Per piece: same-mask puffs are drawn together in one layer so the 4 drifting clouds cost one composite. */
export function fluidDrawPlan(layout) {
  const plan = [];
  for (const p of layout.pieces) {
    if (p.off) continue;      // FX4: a piece switched off in fx-layout.json (no real painted fluid under it) is never loaded or drawn
    const last = plan[plan.length - 1], rect = fluidPieceRect(p, layout);
    if (p.kind === 'puff' && last && last.puffs && last.mask === p.mask && last.opacity === p.opacity && last.blend === p.blend) last.puffs.push(p);
    else if (p.kind === 'puff') plan.push({ puffs: [p], mask: p.mask, opacity: p.opacity, blend: p.blend, rect });
    else plan.push({ piece: p, rect });
  }
  return plan;
}

// Non-overlapping boxes in mask pixels, including 3px filter support.
// Keep the original world rect for tile phase and mask alignment. Pixel
// coverage is checked against the source WebPs in the PF4/PF5 tests.
const maskRegions = {
  'ice-upper': [
    [126,0,75,55], [0,62,39,67], [49,116,19,18], [148,55,53,55], [82,110,153,35],
    [91,145,70,64], [161,145,60,92], [221,145,89,135], [310,219,85,91], [395,253,40,75],
    [435,262,98,80], [544,319,42,22],
  ],
  'ice-central': [
    [43,229,100,63], [143,207,17,65], [0,292,124,47], [160,92,40,169], [200,74,25,79],
    [225,60,50,36], [200,184,68,50], [275,28,40,92], [315,0,41,97],
  ],
  'ice-lower': [
    [49,0,85,13], [134,0,17,55], [18,69,17,22], [0,109,100,36], [100,94,30,51],
    [130,55,19,90], [10,145,186,25], [43,170,190,15], [140,185,130,20], [147,205,160,55],
    [307,224,112,36], [222,260,299,10], [263,270,394,45], [348,315,153,25], [516,315,154,37],
    [670,336,70,42], [740,330,40,64], [780,344,84,69], [786,469,55,40], [796,509,32,61],
    [841,469,55,39], [896,467,20,73], [916,496,30,86], [856,602,40,38], [896,582,107,90],
  ],
  'ice-east': [
    [0,0,87,70], [127,5,37,125], [87,147,25,34], [112,130,60,96], [172,135,70,106],
    [242,154,23,102],
  ],
  'foam-ice-edge': [
    [700,231,40,33], [740,226,55,69], [795,202,50,100], [845,258,75,84], [920,275,55,105],
    [975,243,30,137], [1022,162,75,55], [1005,217,70,201], [1075,334,19,67], [441,447,89,40],
    [415,487,90,15], [297,502,206,40], [290,542,186,65], [305,607,122,55], [221,662,192,35],
    [199,697,158,40], [145,737,133,50], [128,831,132,130], [85,961,181,60], [117,1021,234,51],
    [277,1072,70,47], [347,1072,40,102], [387,1089,115,117], [502,1123,210,94], [712,1091,36,76],
    [853,1074,103,55], [864,1129,67,60], [770,1189,191,28], [509,1217,190,20], [772,1217,221,35],
    [871,1252,95,55], [865,1307,142,105], [891,1412,175,117], [1066,1464,65,60], [1057,1569,40,32],
    [1097,1558,166,115], [1211,1673,54,21], [1493,0,32,25], [1635,606,54,70], [1664,676,60,76],
    [1740,708,115,55], [1785,763,145,66],
  ],
  'cloud-sea': [[0,0,124,148], [1114,17,158,184], [133,435,195,129], [579,646,76,84]],
};

export function fluidRegions(item) {
  const p = item.piece || item.puffs[0], boxes = maskRegions[p.mask];
  if (!boxes) return [item];
  const [x,y,w,h] = item.rect, [,,mw,mh] = p.maskRectPx;
  return boxes.map(([left,top,width,height], i) => {
    const bounds = [x + left*w/mw, y + top*h/mh, width*w/mw, height*h/mh];
    // Each part owns a separate scratch canvas and a cached camera transform.
    const part = { ...p, id: p.id + ':' + i };
    return item.piece ? { ...item, bounds, piece: part }
      : { ...item, bounds, puffs: [part, ...item.puffs.slice(1)] };
  });
}

// ------------------------------------------------------------------------------------------------ state
let profileFx = false;
export function profileFluidFx() { profileFx=true; }
const stores = new Map();    // dir -> store
// T1c: the pre-scaled sheets (tile / mip canvases) and the composed layers are blank after a GPU loss; the next frame requests the sheets again (the pictures are cached <img>)
registerGpuLossReset('town-fluid-fx', () => { for (const st of stores.values()) { st.sheets.clear(); st.layers.clear(); st.last?.clear?.(); } });
function storeOf(dir) {
  let st = stores.get(dir);
  if (!st) {
    st = { dir, status: 'idle', layout: null, plan: [], sheets: new Map(), masks: new Map(), loading: 0, clock: 0, lastRaw: null, frozen: false,
      drawn: 0, composites: 0, lastDraw: 0, ms: 0, error: null, layers: new Map(), frameNo: 0, last: new Map(), shader: null };
    stores.set(dir, st);
  }
  return st;
}
const cfgOf = () => { const c = activeTownSkin()?.fluidFx || null; return c && c.shaderOnly && zone234Old() ? null : c; };   // ?z234=old: zones 2-4 without the shader layer
/** True while the painted fluid layer is the one animating water / lava (loading or ready, not failed): the old particle flow must stay off. */
export const townFluidOwnsFlow = () => {
  const c = cfgOf(); if (!c) return false;
  if (c.shaderOnly) { const sh = shaderStoreOf(c.dir); return fluidMode() === 'shader' && sh.status !== 'failed'; }   // FLUID-Z234: no drawn frames behind the shader - the old particle flow takes over again when the shader is off / failed
  return storeOf(c.dir).status !== 'failed';
};
/** True when the painted cloud-sea is actually on screen duty: the old cloud banks over the heaven gate must stay off then. */
export const townFluidOwnsClouds = (reduced = false) => { const c = cfgOf(); return !!c && !reduced && weatherEnabled() && storeOf(c.dir).status === 'ready'; };
export const townFluidFxStats = () => { const c = cfgOf(); if (!c) return null; const st = storeOf(c.dir);
  return { status: st.status, clock: st.clock, frozen: st.frozen, ms: Math.round(st.ms * 100) / 100, drawn: st.drawn, composites: st.composites,
    pixels:st.pixels, buildMs:st.buildMs, compositeMs:st.compositeMs, calls:st.calls,
    shader: st.shader?.status || null, shaderDrawn: st.shader?.composites || 0, sheetsReady: [...st.sheets.values()].filter(s => s.state === 'ready').length, masksReady: [...st.masks.values()].filter(s => s.state === 'ready').length }; };
export const townFluidFxClock = () => { const c = cfgOf(); return c ? storeOf(c.dir).clock : 0; };
/** Test hook: install a layout without fetching. */
export function setFluidLayoutForTest(dir, layout) {
  const st = storeOf(dir); st.layout = layout; st.plan = fluidDrawPlan(layout).flatMap(fluidRegions); st.status = 'ready'; return st;
}

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const im = new Image(); im.decoding = 'async';
    im.onload = async () => { try { if (im.decode) await im.decode(); } catch {} resolve(im); };
    im.onerror = () => reject(new Error('fluid art unavailable: ' + url));
    im.src = url;
  });
}
function ensureLayout(cfg) {
  const st = storeOf(cfg.dir);
  if (cfg.shaderOnly && st.status === 'idle') { st.layout = { pieces: [] }; st.plan = []; st.status = 'ready'; return st; }   // FLUID-Z234: zones 2-4 have no drawn layer, only the shader
  if (st.status !== 'idle' || typeof fetch !== 'function') return st;
  st.status = 'loading';
  fetch(cfg.dir + 'fx-layout.json').then(r => { if (!r.ok) throw new Error('fx-layout ' + r.status); return r.json(); })
    .then(layout => { st.layout = layout; st.plan = fluidDrawPlan(layout).flatMap(fluidRegions); st.status = 'ready'; })
    .catch(error => { st.status = 'failed'; st.error = String(error); });
  return st;
}

// ------------------------------------------------------------------------------------------------ art loading
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
function scaled(source, sx, sy, sw, sh, w, h) {
  const c = mk(w, h), g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.drawImage(source, sx, sy, sw, sh, 0, 0, c.width, c.height); return c;
}
/** Tile families of a sheet: one pre-scaled canvas per frame and density level, cut from the decoded sheet then released. */
function buildTiles(entry, image, tileWorld) {
  entry.tiles = FLUID_TILE_LEVELS.map(ppu => {
    const tw = Math.min(entry.fw, Math.ceil(tileWorld[0] * ppu)), th = Math.min(entry.fh, Math.ceil(tileWorld[1] * ppu));
    const frames = [];
    for (let f = 0; f < entry.frames; f++) frames.push(scaled(image, f * entry.fw, 0, entry.fw, entry.fh, tw, th));
    return { tw, th, frames, patterns: null, tileWorld };
  });
}
/** Single drawn frames (waterfalls, lava falls, puffs): per frame a mip chain, each half the size of the one before. */
function buildMips(entry, image, baseW, baseH) {
  entry.mips = [];
  for (let k = 0; k < MIP_LEVELS; k++) {
    const w = Math.max(2, Math.round(baseW / 2 ** k)), h = Math.max(2, Math.round(baseH / 2 ** k)), frames = [];
    for (let f = 0; f < entry.frames; f++) frames.push(scaled(image, f * entry.fw, 0, entry.fw, entry.fh, w, h));
    entry.mips.push({ w, h, frames });
  }
}
function requestSheet(st, name) {
  let e = st.sheets.get(name);
  if (!e) {
    const users = st.layout.pieces.filter(p => p.sheet === name), p0 = users[0];
    e = { name, state: 'idle', frames: p0.frames, fw: p0.frameW, fh: p0.frameH, kind: p0.kind, tileWorld: p0.tileWorld || null,
      spriteWorld: p0.spriteWorld || null, tiles: null, mips: null };
    st.sheets.set(name, e);
  }
  if (e.state === 'error' && Date.now() - e.failedAt > RETRY_MS) e.state = 'idle';
  if (e.state !== 'idle' || st.loading >= MAX_LOADING) return e;
  e.state = 'loading'; st.loading++;
  loadImage(st.dir + 'sheets/' + name).then(image => {
    if (e.kind === 'tile') buildTiles(e, image, e.tileWorld);
    else if (e.kind === 'puff') buildMips(e, image, Math.ceil(e.spriteWorld[0] * FLUID_MAX_SCALE), Math.ceil(e.spriteWorld[1] * FLUID_MAX_SCALE));
    else buildMips(e, image, e.fw, e.fh);
    e.state = 'ready';
  }).catch(() => { e.state = 'error'; e.failedAt = Date.now(); }).finally(() => { st.loading--; });
  return e;
}
function requestMask(st, name) {
  let e = st.masks.get(name);
  if (!e) { e = { name, state: 'idle', image: null }; st.masks.set(name, e); }
  if (e.state === 'error' && Date.now() - e.failedAt > RETRY_MS) e.state = 'idle';
  if (e.state !== 'idle' || st.loading >= MAX_LOADING) return e;
  e.state = 'loading'; st.loading++;
  loadImage(st.dir + 'masks/' + name + '.webp?v=20261203-e2').then(image => { e.image = image; e.ink = inkMap(image, 3); e.state = 'ready'; })
    .catch(() => { e.state = 'error'; e.failedAt = Date.now(); }).finally(() => { st.loading--; });
  return e;
}
const maskNames = p => p.clipMask ? [p.mask, p.clipMask] : [p.mask];
function pieceReady(st, p, request) {
  const sheet = request ? requestSheet(st, p.sheet) : st.sheets.get(p.sheet);
  let ok = sheet?.state === 'ready';
  for (const m of maskNames(p)) { const e = request ? requestMask(st, m) : st.masks.get(m); ok = ok && e?.state === 'ready'; }
  return ok;
}

// ------------------------------------------------------------------------------------------------ drawing
// One composing canvas PER PIECE (sized up in 64 px steps, never shrunk while in use). A single shared scratch canvas forced the browser to
// copy its whole texture each time it was re-cleared for the next piece, before the main canvas had read the previous one: measured as the
// main cost of this layer on a throttled phone. Layers of pieces that left the camera are dropped after a few seconds.
function layerOf(st, id, w, h, frameNo) {
  let s = st.layers.get(id);
  if (!s) { const canvas = mk(Math.ceil(w / 64) * 64, Math.ceil(h / 64) * 64); s = { canvas, ctx: canvas.getContext('2d'), used: frameNo }; st.layers.set(id, s); }
  else if (s.canvas.width < w || s.canvas.height < h) { s.canvas.width = Math.max(s.canvas.width, Math.ceil(w / 64) * 64); s.canvas.height = Math.max(s.canvas.height, Math.ceil(h / 64) * 64); }
  s.used = frameNo;
  return s;
}
function pruneLayers(st, frameNo) {
  if (frameNo % 180) return;
  for (const [id, s] of st.layers) if (frameNo - s.used > 300) { s.canvas.width = s.canvas.height = 1; st.layers.delete(id); }
}
function tilePattern(g, level, index) {
  const patterns = level.patterns ||= [];
  if (patterns[index]) return patterns[index];
  const canvas = level.frames[index], p = g.createPattern(canvas,'repeat');
  if (p?.setTransform && typeof DOMMatrix !== 'undefined') {
    p.setTransform(new DOMMatrix([level.tileWorld[0]/canvas.width,0,0,level.tileWorld[1]/canvas.height,0,0]));
  }
  return patterns[index] = p;
}
/** Draw `fn(frameIndex, alpha)` for the two mixed frames with premultiplied adds: a true cross-fade of two drawn frames. */
function mixFrames(g, frame, fn) {
  g.globalCompositeOperation = 'lighter';
  if (frame.mix < .004 || frame.i === frame.j) { g.globalAlpha = 1; fn(frame.i); }
  else { g.globalAlpha = 1 - frame.mix; fn(frame.i); g.globalAlpha = frame.mix; fn(frame.j); }
  g.globalAlpha = 1;
}
// FPS56: a piece shows only where its mask has ink (and, for placed sprites, where a sprite is). Those cells of the layer are the
// only ones filled, masked and copied to the map; the rest is transparent either way.
const CELL = 64;
function maskRuns(st, p, geo, rect, also) {
  const maps = maskNames(p).map(name => st.masks.get(name)?.ink);
  if (maps.some(map => !map)) return [[0, 0, geo.lw, geo.lh]];
  const [x, y, w, h] = rect;
  return worthCutting(cellRuns(geo.lw, geo.lh, CELL, (u0, v0, u1, v1) => {
    if (also && !also(u0, v0, u1, v1)) return false;
    const x0 = geo.wx0 + (u0 - 2) / geo.sx, y0 = geo.wy0 + (v0 - 2) / geo.sy, x1 = geo.wx0 + (u1 + 2) / geo.sx, y1 = geo.wy0 + (v1 + 2) / geo.sy;
    if (x1 < x || y1 < y || x0 > x + w || y0 > y + h) return false;
    return maps.every(map => inked(map, (x0 - x) * map.w / w - 1, (y0 - y) * map.h / h - 1, (x1 - x) * map.w / w + 1, (y1 - y) * map.h / h + 1));
  }), geo.lw, geo.lh);
}
const wholeLayer = (runs, geo) => runs.length === 1 && runs[0][2] >= geo.lw && runs[0][3] >= geo.lh;
function clipToMask(g, st, p, geo, rect, runs) {
  const mask = () => {
    g.setTransform(geo.sx, 0, 0, geo.sy, -geo.wx0 * geo.sx, -geo.wy0 * geo.sy);
    g.globalCompositeOperation = 'destination-in';
    for (const name of maskNames(p)) g.drawImage(st.masks.get(name).image, rect[0], rect[1], rect[2], rect[3]);
    g.globalCompositeOperation = 'source-over';
  };
  if (wholeLayer(runs, geo)) { mask(); return; }
  for (const [x, y, w, h] of runs) {
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); g.rect(x, y, w, h); g.clip(); mask(); g.restore();
  }
  // Anything drawn outside those cells was going to be masked away; clear it, a bilinear read at a cell edge can reach it.
  g.setTransform(1, 0, 0, 1, 0, 0);
  const inside = (u, v) => runs.some(([x, y, w, h]) => u >= x && u < x + w && v >= y && v < y + h);
  for (const [x, y, w, h] of cellRuns(geo.lw, geo.lh, CELL, (u, v) => !inside(u, v))) g.clearRect(x, y, w, h);
}
const rawDraw = typeof CanvasRenderingContext2D !== 'undefined' ? CanvasRenderingContext2D.prototype.drawImage : null;

/** Layer geometry for the visible part `vis` (world rect) of something, in the main canvas device pixels. */
function layerGeometry(m, vis, cw, ch, maxScale = FLUID_MAX_SCALE, snap = false) {
  const start = snap ? Math.round : Math.floor, end = snap ? Math.round : Math.ceil;
  const dx0 = Math.max(0, start(m.e + vis[0] * m.a)), dy0 = Math.max(0, start(m.f + vis[1] * m.d));
  const dx1 = Math.min(cw, end(m.e + (vis[0] + vis[2]) * m.a)), dy1 = Math.min(ch, end(m.f + (vis[1] + vis[3]) * m.d));
  if (dx1 <= dx0 || dy1 <= dy0) return null;
  const ratio = Math.min(1, maxScale / Math.max(m.a, m.d)) * FLUID_RESOLUTION;
  const sx = m.a * ratio, sy = m.d * ratio, wx0 = (dx0 - m.e) / m.a, wy0 = (dy0 - m.f) / m.d;
  return { dx0, dy0, dw: dx1 - dx0, dh: dy1 - dy0, lw: Math.max(1, Math.ceil((dx1 - dx0) * ratio)), lh: Math.max(1, Math.ceil((dy1 - dy0) * ratio)), sx, sy, wx0, wy0 };
}
function drawPiece(st, p, geo, rect, sec) {
  const layer = layerOf(st, p.id, geo.lw, geo.lh, st.frameNo), g = layer.ctx;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, geo.lw, geo.lh);
  g.setTransform(geo.sx, 0, 0, geo.sy, -geo.wx0 * geo.sx, -geo.wy0 * geo.sy);
  const sheet = st.sheets.get(p.sheet), frame = fluidFrame(p.frames, p.fps, sec * 1000);
  const runs = layer.runs = maskRuns(st, p, geo, rect);
  if (p.kind === 'tile') {
    const level = sheet.tiles[fluidTileLevel(Math.max(geo.sx, geo.sy))];
    mixFrames(g, frame, f => {
      g.fillStyle = tilePattern(g, level, f);
      if (wholeLayer(runs, geo)) { g.fillRect(geo.wx0, geo.wy0, geo.lw / geo.sx + 1, geo.lh / geo.sy + 1); return; }
      g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath();
      for (const [x, y, w, h] of runs) g.rect(x, y, w, h);   // one path: no seam between cells
      g.setTransform(geo.sx, 0, 0, geo.sy, -geo.wx0 * geo.sx, -geo.wy0 * geo.sy); g.fill();
    });
  } else {
    const m0 = sheet.mips[0], mip = sheet.mips[Math.min(fluidMipFor(m0.w, rect[2] * geo.sx), fluidMipFor(m0.h, rect[3] * geo.sy))];
    mixFrames(g, frame, f => g.drawImage(mip.frames[f], rect[0], rect[1], rect[2], rect[3]));
  }
  clipToMask(g, st, p, geo, rect, runs);
  return layer;
}
function drawSpots(st, p, geo, rect, vis, sec) {
  const layer = layerOf(st, p.id, geo.lw, geo.lh, st.frameNo), g = layer.ctx;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, geo.lw, geo.lh);
  const sheet = st.sheets.get(p.sheet), m0 = sheet.mips[0], drawn = [];
  for (const sp of p.spots) {
    const r = Math.max(sp[2], sp[3]) * .75 + Math.hypot(sp[7], sp[8]);
    if (sp[0] + r < vis[0] || sp[0] - r > vis[0] + vis[2] || sp[1] + r < vis[1] || sp[1] - r > vis[1] + vis[3]) continue;
    const s = fluidSpotState(p, sp, sec);
    if (!s || s.alpha < .01) continue;
    const mip = sheet.mips[Math.min(fluidMipFor(m0.w, sp[2] * geo.sx), fluidMipFor(m0.h, sp[3] * geo.sy))];
    const half = Math.hypot(sp[2], sp[3]) / 2, u = (sp[0] + s.ox - geo.wx0) * geo.sx, v = (sp[1] + s.oy - geo.wy0) * geo.sy;
    drawn.push([u - half * geo.sx - 2, v - half * geo.sy - 2, u + half * geo.sx + 2, v + half * geo.sy + 2]);   // FPS56: whatever way it is turned
    g.setTransform(geo.sx, 0, 0, geo.sy, -geo.wx0 * geo.sx, -geo.wy0 * geo.sy);
    g.translate(sp[0] + s.ox, sp[1] + s.oy); g.rotate(sp[4]);
    g.globalCompositeOperation = 'lighter';
    if (s.mix < .004 || s.i === s.j) { g.globalAlpha = s.alpha; g.drawImage(mip.frames[s.i], -sp[2] / 2, -sp[3] / 2, sp[2], sp[3]); }
    else {
      g.globalAlpha = s.alpha * (1 - s.mix); g.drawImage(mip.frames[s.i], -sp[2] / 2, -sp[3] / 2, sp[2], sp[3]);
      g.globalAlpha = s.alpha * s.mix; g.drawImage(mip.frames[s.j], -sp[2] / 2, -sp[3] / 2, sp[2], sp[3]);
    }
  }
  g.globalAlpha = 1;
  const runs = layer.runs = maskRuns(st, p, geo, rect, (u0, v0, u1, v1) => drawn.some(b => b[2] >= u0 && b[0] <= u1 && b[3] >= v0 && b[1] <= v1));
  clipToMask(g, st, p, geo, rect, runs);
  return layer;
}
function drawPuffs(st, group, geo, vis, sec) {
  const layer = layerOf(st, group.puffs[0].id, geo.lw, geo.lh, st.frameNo), g = layer.ctx;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, geo.lw, geo.lh);
  g.setTransform(geo.sx, 0, 0, geo.sy, -geo.wx0 * geo.sx, -geo.wy0 * geo.sy);
  const [rx, ry, rw, rh] = group.rect;
  for (const p of group.puffs) {
    const sheet = st.sheets.get(p.sheet), [sw, sh] = p.spriteWorld, [cx, cy] = fluidPuffCenter(p, sec);
    const mip = sheet.mips[fluidMipFor(sheet.mips[0].w, sw * geo.sx)].frames[0];
    for (const ox of [-rw, 0, rw]) for (const oy of [-rh, 0, rh]) {
      const x = cx + ox - sw / 2, y = cy + oy - sh / 2;
      if (x + sw < vis[0] || x > vis[0] + vis[2] || y + sh < vis[1] || y > vis[1] + vis[3]) continue;
      g.drawImage(mip, x, y, sw, sh);
    }
  }
  clipToMask(g, st, group.puffs[0], geo, [rx, ry, rw, rh], layer.runs = [[0, 0, geo.lw, geo.lh]]);
  return layer;
}
/** The previous composition of a piece, re-aimed at the camera as it is now, while it is younger than `intervalMs` and the zoom has not changed. */
function reuseLayer(st, id, m, time, intervalMs) {
  if (!intervalMs) return null;
  const prev = st.last.get(id), layer = st.layers.get(id);
  if (!prev || !layer || time < prev.at || time - prev.at >= intervalMs || Math.abs(m.a - prev.a) > 1e-6 || Math.abs(m.d - prev.d) > 1e-6) return null;
  layer.used = st.frameNo;
  return { layer, geo: { ...prev.geo, dx0: prev.geo.dx0 + (m.e - prev.e), dy0: prev.geo.dy0 + (m.f - prev.f) } };
}
function composite(ctx, st, layer, geo, blend, opacity) {
  const start = profileFx && performance.now();
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = opacity; ctx.globalCompositeOperation = blend === 'normal' ? 'source-over' : blend; ctx.imageSmoothingQuality = 'low';
  drawRuns(ctx, layer.runs, geo.lw, geo.lh, geo.dx0, geo.dy0, geo.dw, geo.dh, () => {   // FPS56
    if (rawDraw) rawDraw.call(ctx, layer.canvas, 0, 0, geo.lw, geo.lh, geo.dx0, geo.dy0, geo.dw, geo.dh);
    else ctx.drawImage(layer.canvas, 0, 0, geo.lw, geo.lh, geo.dx0, geo.dy0, geo.dw, geo.dh);
  });
  ctx.restore();
  st.composites++;
  st.calls++; st.pixels+=geo.dw*geo.dh; if(profileFx) st.compositeMs+=performance.now()-start;
}
const intersect = (a, b) => {
  const x0 = Math.max(a[0], b[0]), y0 = Math.max(a[1], b[1]), x1 = Math.min(a[0] + a[2], b[0] + b[2]), y1 = Math.min(a[1] + a[3], b[1] + b[3]);
  return x1 > x0 && y1 > y0 ? [x0, y0, x1 - x0, y1 - y0] : null;
};
export function fluidClockTick(st, raw, frozen) {
  st.frozen = !!frozen;
  if (st.lastRaw != null && !st.frozen) st.clock += clamp(raw - st.lastRaw, 0, 100);   // a long gap (tab switch, breakpoint) never jumps the animation
  st.lastRaw = raw;
}

/** Call once per frame with the world transform active (after the terrain, before props / characters). `time` = scene ms. */
export function drawTownFluidFx(ctx, time, { reduced = false, paused = false } = {}) {
  const cfg = cfgOf();
  if (!cfg || typeof document === 'undefined' || typeof ctx.getTransform !== 'function') return;
  const st = ensureLayout(cfg);
  fluidClockTick(st, time, paused || reduced || document.hidden);
  if (st.status !== 'ready' || reduced || !weatherEnabled()) return;
  const m = ctx.getTransform();
  if (!(m.a > 0 && m.d > 0) || m.b || m.c) return;
  const cv = ctx.canvas;
  const view = [Math.max(0, -m.e / m.a), Math.max(0, -m.f / m.d), 0, 0];
  view[2] = Math.min(TOWN_SIZE.w, (cv.width - m.e) / m.a) - view[0]; view[3] = Math.min(TOWN_SIZE.h, (cv.height - m.f) / m.d) - view[1];
  if (!(view[2] > 0 && view[3] > 0)) return;
  const loadView = [view[0] - LOAD_PAD, view[1] - LOAD_PAD, view[2] + 2 * LOAD_PAD, view[3] + 2 * LOAD_PAD];
  const sec = st.clock / 1000, t0 = performance.now(), fluidMs = Math.max(graphicsProfile().fluidIntervalMs, SHADER_BASE_MS);   // P2: the painted layers are re-composed 30 times a second at most too (High graphics, every zone)
  st.frameNo++;
  st.calls=st.pixels=st.buildMs=st.compositeMs=0;
  if (!fluidMs && st.last.size) st.last.clear();
  let drawn = 0;
  // FLUID-SHADER: the default, before the drawn layers (so its copy of the ground is clean).  Any failure leaves st.shader.status 'failed' = drawn frames only.
  st.shader = fluidMode() === 'shader' ? ensureFluidShader(cfg.dir) : null;
  if (fluidShaderActive(st.shader)) drawn += drawFluidShader(ctx, st.shader, { m, view, cv, sec, time, geometry: layerGeometry, intersect, lodMs: cfg.shaderOnly ? SHADER_LOD_MS : 0, baseMs: SHADER_BASE_MS });
  const shaderOwns = fluidMode() === 'none' || fluidShaderActive(st.shader) || fluidShaderPending(st.shader);   // loading: the painted ground holds the liquid for the moment - no frames, no flip
  for (const item of st.plan) {
    const p = item.piece || item.puffs[0], rect = item.rect;
    if (shaderOwns && fluidShaderReplaces(p)) continue;   // not even fetched while the shader plays it (p = the piece, or the first puff of a puff group)
    const bounds = item.bounds || rect;
    if (!intersect(bounds, loadView)) continue;
    const ready = (item.piece ? [p] : item.puffs).every(q => pieceReady(st, q, true));
    const vis = intersect(bounds, view);
    if (!ready || !vis) continue;
    // GFX-1110 (Performance graphics): between two re-compositions the last layer is blitted again at the camera's new position
    const again = reuseLayer(st, p.id, m, time, fluidMs);
    if (again) { composite(ctx, st, again.layer, again.geo, p.blend, p.opacity); drawn++; continue; }
    // Snap shared boundaries to the same device pixel so adjacent pieces
    // never blend twice. Preserve the falls at their native cap.
    const soft = p.kind === 'tile';
    const scale = soft ? Math.min(FLUID_MAX_SCALE, Math.max(m.a,m.d)*.5) : FLUID_MAX_SCALE;
    const geo = layerGeometry(m, vis, cv.width, cv.height, scale, !!item.bounds);
    if (!geo) continue;
    const buildStart=profileFx && performance.now();
    const layer = !item.piece ? drawPuffs(st, item, geo, vis, sec) : p.kind === 'spots' ? drawSpots(st, p, geo, rect, vis, sec) : drawPiece(st, p, geo, rect, sec);
    if(profileFx) st.buildMs+=performance.now()-buildStart;
    if (fluidMs) st.last.set(p.id, { geo, at: time, e: m.e, f: m.f, a: m.a, d: m.d });
    composite(ctx, st, layer, geo, p.blend, p.opacity);
    drawn++;
  }
  pruneLayers(st, st.frameNo);
  st.drawn = drawn; st.lastDraw = time; st.ms += (performance.now() - t0 - st.ms) * .05;   // smoothed cost of this pass, for diagnostics
}
