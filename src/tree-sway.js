// E3a (owner 3 Dec, MP7): the trees on the town maps sway the SpriteCook way - leaf CLUMPS swing in a travelling wave, gusts run across the map and leave calm air behind them,
// the trunk stays still and the whole tree leans on a spring.  No frame is drawn for it: every clump is a piece of the tree's OWN picture.
//   data   img/tree-clumps/<picture stem>.labels.webp + .json (scripts/art/split-tree-clumps.py, offline, once per picture; the picture itself is never touched).
//          The label map says which piece each pixel belongs to, so the pieces stacked at rest ARE the picture (tests/e3-tree-clumps.test.mjs).
//   draw   inside (a darker copy of the canopy, so a moving clump never shows a hole) -> trunk -> clumps, each moved by whole tree-pixels, 10 times a second (tree-wind.js).
//          While the tree is calm - and whenever a picture has no data yet / was redrawn - the tree is one plain picture copy, exactly the still tree.
// Nothing here recolours, filters or redraws the art; a drawing saved over a tree file only needs the script run again (until then that tree simply stands still).
import { LossMap, registerGpuCache } from './gpu-budget.js';
import { TREE_CLUMP_STEMS } from './tree-clump-stems.js';
import { TP_WORLD, POSE_MS, alongOf, gustY, windAt, clumpOffset, stepLean } from './tree-wind.js';

// Town canopies use a gentler breeze than the exposed border routes.
export const TOWN_TREE_WIND = Object.freeze({ speed: .58, amplitude: .48, resolution: 2 });

export const CLUMP_DIR = 'img/tree-clumps/';
const INSIDE_SHADE = .78;          // the inside layer = the canopy x 0.78 (the notes use 0.55 on 100 px pixel art; on a painted tree 0.55 shows as a dark line wherever two clumps part)
const MIN_PX = 24;                 // smaller than this on screen: not worth slicing
const BUDGET_PX = 9e6;             // baked tree pixels kept at once (full copy + pieces), least recently drawn go first
const BAKES_PER_FRAME = 2;         // a bake is a few ms: spread a whole screen of newly visible trees over several frames (the still picture is drawn meanwhile)

// ---------- pure pixel work (tested without a canvas) ----------
/** Picture file stem of a drawable (`img/theme-v4/town-tree-th-v1.webp?v=3` -> `town-tree-th-v1`), or null. A tinted copy carries `__treeSrc` of the picture it was made from. */
export function stemOf(image) {
  const u = String(image?.__treeSrc || image?.__srcUrl || image?.currentSrc || image?.src || '');
  const m = /([^/\\?#]+)\.(?:webp|png)(?:[?#].*)?$/i.exec(u);
  return m ? m[1] : null;
}
/** Cut an RGBA picture (W x H, straight alpha) into pieces by a label map (LW x LH, any size - sampled nearest): returns { pieces:[{id,x,y,w,h,data}], inside:{x,y,w,h,data}|null }.
 *  Every pixel with alpha > 0 lands in exactly one piece (label 0 / unknown = trunk, id 1), so stacking the pieces gives the picture back. `inside` = the pixels flagged in `ins`
 *  that are opaque (alpha >= 250), as an opaque darker copy: it is only ever drawn UNDER the pieces, so it can never change a pixel of the picture. */
export function splitPieces(rgba, W, H, lab, ins, LW, LH, shade = INSIDE_SHADE) {
  const ids = new Uint8Array(W * H), insAt = new Uint8Array(W * H), box = new Map();
  let ib = null;
  for (let y = 0; y < H; y++) {
    const sy = Math.min(LH - 1, ((y + .5) * LH / H) | 0) * LW;
    for (let x = 0; x < W; x++) {
      const o = y * W + x, a = rgba[o * 4 + 3];
      if (!a) continue;
      const k = sy + Math.min(LW - 1, ((x + .5) * LW / W) | 0);
      const id = lab[k] || 1; ids[o] = id;
      const b = box.get(id); if (!b) box.set(id, [x, y, x, y]); else { if (x < b[0]) b[0] = x; if (y < b[1]) b[1] = y; if (x > b[2]) b[2] = x; if (y > b[3]) b[3] = y; }
      if (ins[k] && a >= 250) { insAt[o] = 1; if (!ib) ib = [x, y, x, y]; else { if (x < ib[0]) ib[0] = x; if (y < ib[1]) ib[1] = y; if (x > ib[2]) ib[2] = x; if (y > ib[3]) ib[3] = y; } }
    }
  }
  const pieces = [];
  for (const [id, b] of [...box].sort((p, q) => p[0] - q[0])) {
    const w = b[2] - b[0] + 1, h = b[3] - b[1] + 1, data = new Uint8ClampedArray(w * h * 4);
    for (let y = b[1]; y <= b[3]; y++) for (let x = b[0]; x <= b[2]; x++) {
      const o = y * W + x; if (ids[o] !== id) continue;
      const t = ((y - b[1]) * w + (x - b[0])) * 4; data[t] = rgba[o * 4]; data[t + 1] = rgba[o * 4 + 1]; data[t + 2] = rgba[o * 4 + 2]; data[t + 3] = rgba[o * 4 + 3];
    }
    pieces.push({ id, x:b[0], y:b[1], w, h, data });
  }
  let inside = null;
  if (ib) {
    const w = ib[2] - ib[0] + 1, h = ib[3] - ib[1] + 1, data = new Uint8ClampedArray(w * h * 4);
    for (let y = ib[1]; y <= ib[3]; y++) for (let x = ib[0]; x <= ib[2]; x++) {
      const o = y * W + x; if (!insAt[o]) continue;
      const t = ((y - ib[1]) * w + (x - ib[0])) * 4;
      data[t] = Math.round(rgba[o * 4] * shade); data[t + 1] = Math.round(rgba[o * 4 + 1] * shade); data[t + 2] = Math.round(rgba[o * 4 + 2] * shade); data[t + 3] = 255;
    }
    inside = { x:ib[0], y:ib[1], w, h, data };
  }
  return { pieces, inside };
}
/** Mean absolute difference (0..255) between the alpha fingerprint stored with the data and the one of a picture's alpha channel: a redrawn tree shows up as a big number. */
export function fingerprintGap(meta, rgba, W, H) {
  const g = meta.fp_grid, fp = meta.fingerprint; let sum = 0;
  for (let j = 0; j < g; j++) for (let i = 0; i < g; i++) {
    const x0 = Math.floor(i * W / g), x1 = Math.max(x0 + 1, Math.floor((i + 1) * W / g)), y0 = Math.floor(j * H / g), y1 = Math.max(y0 + 1, Math.floor((j + 1) * H / g));
    let s = 0, n = 0; for (let y = y0; y < y1; y += 2) for (let x = x0; x < x1; x += 2) { s += rgba[(y * W + x) * 4 + 3]; n++; }
    sum += Math.abs(s / n - fp[j * g + i]);
  }
  return sum / (g * g);
}
/** The offsets of every piece of one tree at one pose tick, in WHOLE tree-pixels: { dx[], dy[] } indexed like meta.pieces; the lean is the tree's current lean. */
export function poseOf(meta, tSec, left, top, w, h, lean, amp = 1, minResolution = 1) {
  const n = meta.pieces.length, dx = new Float32Array(n), dy = new Float32Array(n), vis = meta.visible, H = meta.height, W = meta.width;   // E6: halves of a tree-pixel exist for big sprites (meta.res)
  const hp = meta.height_px, slow = meta.slow || 1, jitter = meta.jitter || 0, res = Math.max(meta.res || 1, minResolution);
  for (let i = 0; i < n; i++) {
    const p = meta.pieces[i];
    const wx = left + (p.cx / W) * w, wy = top + (p.cy / H) * h;      // map units of the clump's centre
    const fromTop = (p.cy - vis[1]) / hp * 100;
    const wind = windAt(tSec, alongOf(wx, wy), gustY(fromTop));
    // E6: a grove (meta.slow > 1) swings on a longer period and every clump keeps its own beat (meta.jitter radians, a fixed hash of the clump id); a plain tree has neither
    const phase = 2 * Math.PI * (tSec / (1.54 * slow) - alongOf(wx, wy) / 69) + (jitter ? jitter * Math.sin(p.id * 2.399) : 0);
    const o = clumpOffset(meta.kind, p.w, p.h, lean, wind.breeze, wind.gust, phase, amp, res);
    dx[i] = o.dx; dy[i] = o.dy;
  }
  return { dx, dy };
}

// ---------- data per picture (loaded once, shared by every tree of that picture) ----------
const types = new Map();   // stem -> { state:'loading'|'ready'|'off', meta, lab, ins, LW, LH }
let reader, readerTimer, nextLabel = 0, readerFailed = false;
const labels = new Map();
function stopReader() {
  clearTimeout(readerTimer);
  reader?.terminate();
  reader = null;
  for (const job of labels.values()) { clearTimeout(job.timer); job.resolve(null); }
  labels.clear();
}
function readLabels(url) {
  if (readerFailed || typeof Worker !== 'function' || typeof OffscreenCanvas !== 'function' ||
      !/^https?:$/.test(globalThis.location?.protocol)) return null;
  return new Promise(resolve => {
    try {
      clearTimeout(readerTimer);
      if (!reader) {
        reader = new Worker(new URL('./tree-label-worker.js?v=fps50',import.meta.url));
        reader.onerror = reader.onmessageerror = () => { readerFailed = true; stopReader(); };
        reader.onmessage = ({data:{id,result}}) => {
          const job=labels.get(id);
          if (!job) return;
          labels.delete(id);
          clearTimeout(job.timer);
          job.resolve(result);
          if (!labels.size) readerTimer=setTimeout(stopReader,3000);
        };
      }
      const id=++nextLabel;
      reader.postMessage({id,url:new URL(url,document.baseURI).href});
      labels.set(id,{resolve,timer:setTimeout(stopReader,6000)});
    } catch { readerFailed=true; stopReader(); resolve(null); }
  });
}

function loadType(stem) {
  let t = types.get(stem); if (t) return t;
  t = { state:'loading' }; types.set(stem, t);
  if (!TREE_CLUMP_STEMS.has(stem)) { t.state = 'off'; return t; }   // E5: a picture the script never cut (landmarks, new art) stands still and asks for NO file (no 404)
  if (typeof fetch !== 'function' || typeof Image === 'undefined' || typeof document === 'undefined') { t.state = 'off'; return t; }
  (async () => {
    try {
      const meta = await (await fetch(`${CLUMP_DIR}${stem}.json`)).json();
      const url = `${CLUMP_DIR}${stem}.labels.webp`;
      const decoded = await readLabels(url);
      if (decoded) { Object.assign(t, decoded, {meta,state:'ready'}); return; }
      const img = new Image(); img.src = url; await img.decode();
      const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
      const g = c.getContext('2d', { willReadFrequently:true }); g.drawImage(img, 0, 0);
      const d = g.getImageData(0, 0, c.width, c.height).data, n = c.width * c.height, lab = new Uint8Array(n), ins = new Uint8Array(n);
      for (let i = 0; i < n; i++) { lab[i] = d[i * 4]; ins[i] = d[i * 4 + 1] > 127 ? 1 : 0; }
      Object.assign(t, { meta, lab, ins, LW:c.width, LH:c.height, state:'ready' });
    } catch (error) { t.state = 'off'; }   // no data for this picture (new art): it stands still
  })();
  return t;
}
/** Counters of the frame drawn last (read by the evidence scripts / fps probes): trees drawn from baked pieces, how many of them were moving, plain still draws. */
export const swayStats = { t:-1, pieces:0, moving:0, still:0 };
export const treeDataState = stem => types.get(stem)?.state || 'none';
/** Test hook: hand the module ready data for a picture (no fetch). */
export function setTreeData(stem, meta, lab, ins, LW, LH) { types.set(stem, { state:'ready', meta, lab, ins, LW, LH }); }

// ---------- baked copies per (picture, size) ----------
const sets = new LossMap();   // 'drawable|pwxph' -> { full, pieces, cost, used }
const drawableIds = new WeakMap();
let nextDrawableId = 0;
let framePx = 0, frameStamp = -1, bakesLeft = BAKES_PER_FRAME, usedPx = 0;
registerGpuCache('tree-sway', () => { const mb = Math.round(usedPx * 4 / 1048576); sets.clear(); usedPx = 0; return mb; });
function evict(keep) {
  if (usedPx <= BUDGET_PX) return;
  for (const [k, s] of [...sets].sort((a, b) => a[1].used - b[1].used)) {
    if (usedPx <= BUDGET_PX) break;
    if (s === keep) continue;
    sets.delete(k); usedPx -= s.cost;
  }
}
function bakeFull(image, pw, ph) {
  const c = document.createElement('canvas'); c.width = pw; c.height = ph;
  const p = c.getContext('2d'); p.imageSmoothingEnabled = true; p.imageSmoothingQuality = 'high'; p.drawImage(image, 0, 0, pw, ph);
  return c;
}
function toCanvas(piece) {
  const c = document.createElement('canvas'); c.width = piece.w; c.height = piece.h;
  const p = c.getContext('2d'); p.putImageData(new ImageData(piece.data, piece.w, piece.h), 0, 0);
  return { x:piece.x, y:piece.y, w:piece.w, h:piece.h, canvas:c, id:piece.id };
}
function bakePieces(type, image, set) {
  const { full } = set, pw = full.width, ph = full.height;
  // Sample the original image on a software canvas. Copying the still
  // canvas here can force a GPU readback before getImageData even runs.
  const scratch = document.createElement('canvas');
  scratch.width = pw;
  scratch.height = ph;
  const readback = scratch.getContext('2d', { willReadFrequently:true });
  readback.imageSmoothingEnabled = true;
  readback.imageSmoothingQuality = 'high';
  readback.drawImage(image, 0, 0, pw, ph);
  const rgba = readback.getImageData(0, 0, pw, ph).data;
  // E5: the fingerprint grid (16 x 16) is only meaningful on a picture of real size: at about 40 px a tiny tree reads 20+ (measured: town-tree-th-v1 21 at 32 px, 4 at 128 px) and one far-zoom / phone draw switched the tree off for the whole session
  if (pw >= 64 && ph >= 64 && fingerprintGap(type.meta, rgba, pw, ph) > 14) { type.state = 'off'; if (typeof console !== 'undefined') console.warn('tree-sway: the picture of', type.meta.stem, 'is not the one scripts/art/split-tree-clumps.py cut - it stands still until the script is run again'); return false; }
  const cut = splitPieces(rgba, pw, ph, type.lab, type.ins, type.LW, type.LH);
  return mountPieces(type,set,cut);
}
function mountPieces(type,set,cut) {
  const byId = new Map(cut.pieces.map(p => [p.id, toCanvas(p)]));
  set.pieces = { trunk:byId.get(1) || null, clumps:type.meta.pieces.map(p => byId.get(p.id) || null), inside:cut.inside ? toCanvas(cut.inside) : null };
  const extra = cut.pieces.reduce((s, p) => s + p.w * p.h, 0) + (cut.inside ? cut.inside.w * cut.inside.h : 0);
  set.cost += extra; usedPx += extra;
  return true;
}

// Split only one border tree at a time. The original picture stays on
// screen while the worker is busy. A stale job never repopulates an evicted
// set or a cache that was cleared after a GPU reset.
let cutter, cutting=false, cutterTimer, cutterFailed=false;
async function splitRouteTree(type,image,set,key) {
  cutting=true;
  clearTimeout(cutterTimer);
  let clone, timeout;
  try {
    cutter ??= new Worker(new URL('./tree-sway-worker.js?v=fps49',import.meta.url),{type:'module'});
    const result = await new Promise((resolve,reject)=>{
      cutter.onerror=reject;
      cutter.onmessageerror=reject;
      cutter.onmessage=e=>resolve(e.data);
      timeout=setTimeout(reject,4000);
      const active=cutter;
      createImageBitmap(image).then(copy=>{
        if(active!==cutter){copy.close();return;}
        clone=copy;
        const {lab,ins,LW,LH,meta}=type;
        active.postMessage({image:copy,w:set.full.width,h:set.full.height,lab,ins,LW,LH,meta},[copy]);
        clone=null;
      }).catch(reject);
    });
    if(sets.get(key)!==set)return;
    if(!result){type.state='off';return;}
    mountPieces(type,set,result);
    evict(set);
  } catch {
    clone?.close();
    cutter?.terminate();cutter=null;
    cutterFailed=true;  // native file URLs and unsupported browsers keep the local bake
  } finally {
    clearTimeout(timeout);
    cutting=false;
    if(cutter)cutterTimer=setTimeout(()=>{cutter.terminate();cutter=null;},3000);
  }
}

// ---------- one state per tree (its lean spring and its current pose) ----------
const trees = new Map();   // 'stem|x|y' -> { lean, speed, t, tick, dx, dy, moving }
function treeState(stem, x, y) {
  const k = stem + '|' + Math.round(x) + '|' + Math.round(y);
  let s = trees.get(k); if (!s) { s = { lean:0, speed:0, t:null, tick:-1, dx:null, dy:null, moving:false }; trees.set(k, s); }
  return s;
}
/** Advance one tree to `timeMs`: the spring every call, the pose every POSE_MS. Returns the state (state.moving = some piece is off its rest place). */
export function advanceTree(state, meta, timeMs, left, top, w, h, motion) {
  timeMs *= motion?.speed ?? 1;
  const tSec = timeMs / 1000, kind = meta.kind;
  const root = windAt(tSec, alongOf(left + meta.foot[0] / meta.width * w, top + meta.foot[1] / meta.height * h), gustY(100));
  if (state.t === null || timeMs - state.t > 1500 || timeMs < state.t) { state.lean = 0; state.speed = 0; state.tick = -1; }
  else stepLean(state, kind, root.gust, (timeMs - state.t) / 1000);
  state.t = timeMs;
  const tick = Math.floor(timeMs / POSE_MS);
  if (tick !== state.tick) {
    state.tick = tick;
    const strength = motion?.amplitude ?? 1;
    const pose = poseOf(meta, tick * POSE_MS / 1000, left, top, w, h,
      state.lean * strength, (meta.amp ?? 1) * strength, motion?.resolution);
    state.dx = pose.dx; state.dy = pose.dy;
    state.moving = pose.dx.some(v => v) || pose.dy.some(v => v);
  }
  return state;
}

/** Draw the tree: (left, top) = the corner where a still draw would put it, w x h = its drawn size in map units, (worldX, worldY) = its root. Returns true when it was drawn from baked pieces
 *  (calm or moving); false = one plain draw of the picture (no data yet, too small, rotated map, a fade in progress ...). */
export function drawSwayingTree(ctx, image, left, top, w, h, timeMs, worldX, worldY = 0, motion) {
  const m = ctx.getTransform?.(), stem = stemOf(image);
  if (swayStats.t !== timeMs) { swayStats.t = timeMs; swayStats.pieces = swayStats.moving = swayStats.still = 0; }
  const still = () => { swayStats.still++; ctx.drawImage(image, left, top, w, h); return false; };
  if (!stem || typeof document === 'undefined' || !m || m.b || m.c || !(image.naturalWidth || image.width)) return still();
  const sx = Math.abs(m.a), sy = Math.abs(m.d), pw = Math.round(w * sx), ph = Math.round(h * sy);
  if (pw < MIN_PX || ph < MIN_PX) return still();
  const type = loadType(stem);
  if (type.state !== 'ready' || type.meta.width !== (image.naturalWidth || image.width)) return still();
  // A tinted tree and the original can share the clump data, but their
  // rendered pixels must each be baked from the correct drawable.
  if (!drawableIds.has(image)) drawableIds.set(image, ++nextDrawableId);
  const key = drawableIds.get(image) + '|' + pw + 'x' + ph;
  let set = sets.get(key);
  if (frameStamp !== timeMs) { frameStamp = timeMs; bakesLeft = BAKES_PER_FRAME; }
  if (!set) {
    if (bakesLeft <= 0) return still();
    bakesLeft--;
    set = { full:bakeFull(image, pw, ph), pieces:null, cost:pw * ph, used:timeMs }; sets.set(key, set); usedPx += set.cost; evict(set);
  }
  set.used = timeMs;
  const state = advanceTree(treeState(stem, worldX, worldY), type.meta, timeMs, left, top, w, h, motion);
  // device-pixel placement: the copy is baked at pw x ph device pixels, so it goes down 1:1 on whole pixels
  const dl = Math.round(left * sx + m.e), dt = Math.round(top * sy + m.f), L = (dl - m.e) / sx, T = (dt - m.f) / sy;
  const moving = state.moving && ctx.globalAlpha >= .999;   // while the tree is faded (the player stands behind it) the pieces would double up: one plain copy
  if (moving && !set.pieces && bakesLeft > 0) {
    if (!cutterFailed && image.__treeSrc && typeof Worker==='function' && typeof OffscreenCanvas==='function' &&
        typeof ImageBitmap==='function' && image instanceof ImageBitmap && globalThis.location?.protocol!=='file:') {
      if (!cutting) { bakesLeft--; void splitRouteTree(type,image,set,key); }
    } else {
      bakesLeft--;
      if (!bakePieces(type,image,set)) return still();
    }
  }
  swayStats.pieces++;
  ctx.save(); ctx.imageSmoothingEnabled = false;
  if (!moving || !set.pieces) ctx.drawImage(set.full, L, T, pw / sx, ph / sy);
  else {
    swayStats.moving++;
    const P = set.pieces, unit = (type.meta.height_px / type.meta.height) * ph / 100;   // device pixels of one tree-pixel
    const put = (q, ox = 0, oy = 0) => { if (q) ctx.drawImage(q.canvas, L + (q.x + ox) / sx, T + (q.y + oy) / sy, q.w / sx, q.h / sy); };
    put(P.inside); put(P.trunk);
    for (let i = 0; i < P.clumps.length; i++) put(P.clumps[i], Math.round(state.dx[i] * unit), Math.round(state.dy[i] * unit));
  }
  ctx.restore();
  return true;
}
