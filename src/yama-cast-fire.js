import {nextWeapon} from './battle-frame.js';
import {drawForge,forgePose,warmForge} from './yama-forge.js';
// T2b (17 Dec 2569) — Yama's open-palm cast (YC1, drawn by Codex) in the battle scene.
// Six frames of 640x640, feet anchor (240,570), facing right, no effect in the picture: the fireball (battle-fx.js R.fire) is drawn on top of it.
//   frame:  0 guard   1 draw back   2 charge (palm open)   3 release (palm pushed out)   4 follow through   5 back to guard
//   ms:     90        110           100                    90                          120                 200     (img/yama-sword-v3/hero-yama-cast-fire.json)
// Frames 0-2 last 300 ms = FIRE_CHARGE_MS, so the ball leaves the hand when frame 3 starts.
// The picture is never recoloured / filtered: it is only placed (scale + feet) the same way the sword idle is, from the visible box of the standing reference <img>.
import { eventWeaponSuffix } from './data.js';
import { revisedImageUrl } from './asset-preload.js?v=yama-live-20261015';
import { heldPicture } from './battle-bitmaps.js';

export const CAST_FIRE_STYLES = Object.freeze(['th', 'asia', 'west', 'cyberhell']);
export const CAST_FIRE_JSON = 'img/yama-sword-v3/hero-yama-cast-fire.json';
export const castFireStyle = style => CAST_FIRE_STYLES.includes(style) ? style : 'th';
export const castFireSrc = (style, weapon = null) => `img/yama-sword-v3/hero-yama-${castFireStyle(style)}-cast-fire${eventWeaponSuffix(weapon)}.webp`;
/** sheet pixels that equal the visible height of the standing reference picture, per outfit (records.json `bodyHeight` of frame 0 = the same figure as the sword idle) */
export const CAST_FIRE_UNIT = Object.freeze({ th:355, asia:352, west:346, cyberhell:320 });
/** the old fireball turn ended 710 - 654 = 56 ms before the drawn cast does (measured, 1280x720); the turn timer is lengthened by this much (a little under the 50 ms the brief allows, so timer jitter stays inside it) and the last (return to guard) frame is shown for all but ~16 ms */
export const CAST_FIRE_TAIL_MS = 40;
export const castFireUnit = style => CAST_FIRE_UNIT[castFireStyle(style)];

/** is this battle effect Yama's own fireball ('fire' command; a teammate's fire carries `crew`) */
export const isYamaCastFire = fx => !!fx && !fx.crew && fx.side === 'foe' && (fx.action || fx.key) === 'fire';

export const castFireTotal = meta => (meta?.durations || []).reduce((a, b) => a + b, 0);
/** frame index at `elapsed` ms after the cast started (< 0 = not started: the guard frame). Reduced motion holds frame 3 (the release) for the whole cast. */
export function castFireFrame(elapsed, meta, reduced = false) {
  const d = meta?.durations || [];
  if (elapsed < 0 || !d.length) return 0;
  if (reduced) return meta.contact ?? 3;
  let end = 0;
  for (let i = 0; i < d.length; i++) { end += d[i]; if (elapsed < end) return i; }
  return d.length - 1;
}
/** the palm of frame `frame` ('charge' = 2, 'release' = 3) in units of the body height, from the feet anchor: x to the right, y down (negative = above the feet). null = unknown */
export function castFirePalm(style, meta) {
  const m = meta?.[castFireStyle(style)]; if (!m?.palm) return null;
  const u = castFireUnit(style), [ax, ay] = m.anchor || [240, 570], at = key => { const p = m.palm[key]; return p ? { dx:(p[0] - ax) / u, dy:(p[1] - ay) / u } : null; };
  const charge = at(2), release = at(m.contact ?? 3);
  return charge && release ? { charge, release } : null;
}

// ---- loading: only the outfit Yama wears in this battle, and only when the battle starts (nothing for the other three) ----
const sheets = new Map();           // src -> { im, ok }
let meta = null, metaState = 0;     // 0 none · 1 loading · 2 ready · -1 failed
function loadSheet(style, weapon) {
  const src = castFireSrc(style, weapon);
  if (!sheets.has(src)) {
    const rec = { im:null, ok:false, failed:false };
    sheets.set(src, rec);
    if (typeof Image === 'function') {
      rec.im = new Image(); rec.im.onerror = () => { rec.failed = true; };
      rec.im.src = revisedImageUrl(src);
      (rec.im.decode ? rec.im.decode() : Promise.resolve()).then(() => { rec.ok = true; }, () => { rec.failed = true; });
    } else rec.failed = true;
  }
  return sheets.get(src);
}
export function prepareCastFire(style, weapon = null) {
  if (!weapon) warmForge(style,'fire');
  style = castFireStyle(style);
  const sheet = loadSheet(style, weapon);
  if (sheet.ok) heldPicture(sheet.im);   // FB6 BA2: ready before the cast, not decoded at it
  if (!metaState && typeof fetch === 'function') {
    metaState = 1;
    fetch(CAST_FIRE_JSON).then(r => r.ok ? r.json() : Promise.reject(new Error(String(r.status)))).then(j => { meta = j; metaState = 2; }, () => { metaState = -1; });
  }
}
/** loaded, decoded and described: the new pose may be used (otherwise the old pose stays) */
export function castFireReady(style, weapon = null) {
  style = castFireStyle(style);
  const rec = sheets.get(castFireSrc(style, weapon));
  return !!(rec?.ok && !rec.failed && rec.im?.naturalWidth && meta?.[style]?.frames === 6);
}
export const castFireMeta = style => meta?.[castFireStyle(style)] || null;
export const castFirePalmOf = style => castFirePalm(style, meta);
export const castFireTest = { setMeta:m => { meta = m; metaState = 2; }, reset:() => { sheets.clear(); meta = null; metaState = 0; } };

// ---- clock: when the cast started (ms, Date.now()); null until the effect schedule is known ----
let startAt = null;
export const castFireReset = () => { startAt = null; };
export const castFireStart = ms => { startAt = ms; };
export const castFireStartedAt = () => startAt;
/** true while Yama should be drawn with the cast sheet: before it starts (the card is still up: guard frame) until the last frame has ended */
export const castFireLive = (style, now = Date.now(), weapon = null) => castFireReady(style, weapon) && (startAt == null || now < startAt + castFireTotal(castFireMeta(style)));

const boxes = new Map();
function visibleBox(im) {
  if (boxes.has(im.src)) return boxes.get(im.src);
  const canvas = document.createElement('canvas'); canvas.width = im.naturalWidth; canvas.height = im.naturalHeight;
  const ctx = canvas.getContext('2d', { willReadFrequently:true }); ctx.drawImage(im, 0, 0);
  const px = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  let top = canvas.height, bottom = 0, left = canvas.width, right = 0;
  for (let y = 0; y < canvas.height; y++) for (let x = 0; x < canvas.width; x++) if (px[(y * canvas.width + x) * 4 + 3] > 40) { top = Math.min(top, y); bottom = Math.max(bottom, y + 1); left = Math.min(left, x); right = Math.max(right, x + 1); }
  const box = { top:top / canvas.height, bottom:bottom / canvas.height, center:(left + right) / 2 / canvas.width };
  boxes.set(im.src, box); return box;
}
const canvasScale = () => Math.min(3, Math.max(1, Number(globalThis.devicePixelRatio) || 1));
const rasterScale = (h, dpr) => Math.max(dpr, Math.min(5, Math.ceil(320 / h)));

/** Draw the cast over the standing reference picture (same canvas size / place / feet / centre as mountBattleSwordIdle, so the two never differ in size).
 *  `onDone` runs when the last frame has ended (the caller hands over to the sword idle). */
export function mountBattleCastFire(stage, style, { weapon = null, rectOf = el => el.getBoundingClientRect(), reduced = false, onDone = () => {} } = {}) {
  style = castFireStyle(style);
  const actor = stage?.querySelector('.fig.you'), standing = actor?.querySelector('img:not(.fx)'), m = castFireMeta(style), rec = sheets.get(castFireSrc(style, weapon));
  if (!standing || !m || !rec?.ok) return false;
  const canvas = document.createElement('canvas'); canvas.className = 'yama-cast-fire'; canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, { position:'absolute', pointerEvents:'none', maxWidth:'none', zIndex:'1' });
  actor.append(canvas);
  const ctx = canvas.getContext('2d'), total = castFireTotal(m), unit = castFireUnit(style), [cw, ch] = m.cell, [ax, ay] = m.anchor;
  standing.style.visibility = 'hidden';
  let last = '';
  const finish = () => { const live = canvas.isConnected; standing.style.visibility = ''; canvas.remove(); if (live && actor.isConnected) onDone(); };
  const render = () => {
    if (!canvas.isConnected) return;
    const elapsed = startAt == null ? -1 : Date.now() - startAt;
    if (elapsed >= total) { finish(); return; }
    if (standing.complete && standing.naturalWidth) {
      const r = rectOf(standing), ar = rectOf(actor), box = visibleBox(standing);
      const scale = Math.min(r.width / standing.naturalWidth, r.height / standing.naturalHeight);
      const w = standing.naturalWidth * scale, h = standing.naturalHeight * scale;
      const x0 = r.left - ar.left + (r.width - w) / 2, y0 = r.top - ar.top + r.height - h;
      const dpr = rasterScale(h, canvasScale()), width = Math.ceil(w * 3 * dpr), height = Math.ceil(h * 2 * dpr);
      const flipped = getComputedStyle(standing).transform.startsWith('matrix(-1'), center = flipped ? 1 - box.center : box.center;
      const pose = !reduced && forgePose(style,'fire','right',elapsed,weapon);
      const frame = pose?'forge-'+pose.frame:castFireFrame(elapsed, m, reduced), key = `${frame}|${w}|${h}|${flipped}|${dpr}`;
      Object.assign(canvas.style, { left:`${x0 - w}px`, top:`${y0 - h}px`, width:`${w * 3}px`, height:`${h * 2}px` });
      if (key !== last) {
        if (canvas.width !== width) canvas.width = width;
        if (canvas.height !== height) canvas.height = height;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.clearRect(0, 0, width / dpr, height / dpr);
        const s = h * (box.bottom - box.top) / unit;   // the visible height of the standing reference = `unit` sheet pixels
        if (!drawForge(ctx,pose,w*(1+center),h*(1+box.bottom),unit*s))
          ctx.drawImage(heldPicture(rec.im), frame * cw, 0, cw, ch, w * (1 + center) - ax * s, h * (1 + box.bottom) - ay * s, cw * s, ch * s);
        last = key; canvas.dataset.frame = String(frame);
      }
    }
    nextWeapon(render);
  };
  render();
  return true;
}
