// N2 — Yama stands still in the interrogation room: the map's drawn book-idle pose (blink only, feet and head never move)
// replaces the static painting that used to bob up and down via CSS. Frames come from the same atlas the map uses
// (img/yama-animation-v1/<style>/book-idle.webp, row 0 = facing the camera). Each frame is composed ONCE at native
// resolution into a canvas that has the same aspect/ratio and the same visible body box as the painting it replaces, so every
// existing CSS rule for `.trial-hud .hud-stage .fig img` (height, position) keeps working untouched.
// Any failure = the painting simply stays (still). Reduced motion = the painting stays (still).
import { yamaAnimationSrc, yamaAnimationStyle, animationFrame } from './yama-animation.js?v=20261015-live-v1';
import { BOOK_LABELS, mirrorBookLabel } from './yama-book-label.js';
import {forgePose,drawForge,warmForge,forgeFrame} from './yama-forge.js';
import {yamaFit} from './yama-fit.js';
import { encodeCanvas } from './encode-offthread.js';
import { decodedArt } from './decoded-art.js';

// FB2-v1: the four atlas poses are four separate drawings (crown/horns/robe redrawn each time, head and robe sit 1-4 px apart),
// so the old cycle 0 -> 1 -> 2 -> 3 -> 0 popped drawing-to-drawing four times per cycle and read as a stutter on every blink.
// Now every change goes through pose 0 (hold -> blink -> hold -> glance -> hold: two pops per blink instead of three) and each
// pose is registered onto pose 0 (whole pixels, search +-6) so the head/body stay put. Nothing is recoloured or resized.
export const TRIAL_IDLE_TIMING = Object.freeze([1300, 120, 1100, 320]);
export const TRIAL_IDLE_POSES = Object.freeze([0, 2, 0, 1]);   // atlas column shown during each TRIAL_IDLE_TIMING slot
const FRAME_W = 320, FRAME_H = 480, COLS = 4, ROW = 0, ALPHA = 8, ALIGN_RANGE = 6;

// FB12-YA2 (owner 25 Dec: "he only blinks"): with the drawings that exist. Left alone he grows drowsy (eyes shut, the head sinks, he jolts awake);
// when an issue or an answer is chosen he nods. Only the drawn head moves, above the line of the chin - no arm or hand is drawn in code.
export const DOZE_AFTER_MS = 12000, DOZE_CYCLE_MS = 8600, JOLT_MS = 700;
export const DOZE_STEPS = Object.freeze([[900, 0], [450, 3], [450, 6], [450, 9], [1100, 12]]);   // [ms, head drop in frame pixels], eyes shut
export const NOD_STEPS = Object.freeze([[130, 4], [240, 9], [140, 4]]);                          // eyes open
/** The line under the chin of the eyes-shut drawing (atlas column 2), one per outfit: everything above it is the head. */
export const TRIAL_CHIN = Object.freeze({
  th: [[40, 284], [99, 284], [107, 296], [121, 303], [136, 307], [155, 307], [172, 303], [187, 295], [196, 287], [280, 287]],
  asia: [[40, 277], [104, 277], [113, 284], [122, 291], [136, 295], [155, 295], [171, 291], [184, 285], [192, 280], [280, 280]],
  west: [[40, 275], [102, 272], [108, 279], [120, 288], [136, 293], [155, 293], [172, 288], [187, 279], [194, 283], [280, 283]],
  cyberhell: [[40, 272], [100, 272], [106, 281], [119, 287], [135, 290], [153, 290], [171, 286], [186, 278], [195, 270], [280, 270]],
});
/** YA1 drawn poses: one row of 4 frames of 320x480 with the feet where book-idle row 0 has them ({style} = the outfit).
 *  A sheet that does not load leaves the behaviour above (code-drawn doze and nod, no thinking poses) - never an empty frame. */
export const TRIAL_POSE_FILES = Object.freeze(Object.fromEntries(['think', 'scratch', 'thumbsUp', 'doze'].map(
  name => [name, `img/yama-animation-v1/{style}/trial-${name}.webp`])));
/** [ms, frame of the sheet]: quick in, a long readable hold, quick out. Doze: heavy lids, the head sinks, asleep, then up with a start. */
export const POSE_STEPS = Object.freeze({
  think: Object.freeze([[140, 0], [850, 1], [850, 2], [140, 3]]),
  scratch: Object.freeze([[150, 0], [280, 1], [280, 2], [280, 1], [280, 2], [280, 1], [280, 2], [150, 3]]),   // 1 <-> 2 is the scratching
  thumbsUp: Object.freeze([[120, 0], [420, 1], [520, 2], [140, 3]]),
  doze: Object.freeze([[800, 0], [900, 1], [1700, 2], [500, 3]]),
});
export const WAKE_MS = 450;        // the player moves while he sleeps: frame 3 of the doze (head up, eyes open)
export const REPEAT_MS = 20000;    // a thinking pose just seen is not played again sooner than this, however often the player stops and moves
const POSE_WAITS = Object.freeze({ think:5000, scratch:8500 });   // idle time at which a drawn thinking pose is played once
const NOD_ON = '[data-line], [data-justice-ask]';                 // an issue is raised: he nods
const THUMB_ON = '[data-pickkey], #t-go, [data-justice-choice], #justice-sentence';   // an answer is given: thumb up

const valueAt = (steps, t) => { for (const [ms, value] of steps) { if (t < ms) return value; t -= ms; } return null; };
const DOZE_MS = DOZE_STEPS.reduce((sum, [ms]) => sum + ms, 0);
/** What Yama shows at `now`. idleSince = the last sign of the player; act = {at, pose:'nod'|'thumbsUp'|'wake'} from the player;
 *  have(name) = that drawn pose may be shown. -> 'pose0'..'pose3' (the blink loop), 'open<drop>' / 'shut<drop>' (head lowered),
 *  '<name>0'..'<name>3' (a drawn pose). Pure - exported for tests. */
export function trialFrame(now, idleSince, act = null, have = () => false) {
  const blink = 'pose' + TRIAL_IDLE_POSES[animationFrame(now, TRIAL_IDLE_TIMING)];
  const drawn = (name, t) => { const frame = valueAt(POSE_STEPS[name], t); return frame === null ? null : name + frame; };
  if (act) {
    const since = now - act.at;
    if (act.pose === 'wake') { if (since < WAKE_MS && have('doze')) return 'doze3'; }
    else if (POSE_STEPS[act.pose] && have(act.pose)) { const key = drawn(act.pose, since); if (key) return key; }
    else { const drop = valueAt(NOD_STEPS, since); if (drop !== null) return 'open' + drop; }
  }
  const idle = now - idleSince;
  if (idle >= DOZE_AFTER_MS) {
    const t = (idle - DOZE_AFTER_MS) % DOZE_CYCLE_MS;
    if (have('doze')) return drawn('doze', t) || blink;
    const drop = valueAt(DOZE_STEPS, t);
    if (drop !== null) return drop ? 'shut' + drop : 'pose2';
    return t < DOZE_MS + JOLT_MS ? 'pose0' : blink;   // the jolt: head up and eyes open at once
  }
  for (const [name, at] of Object.entries(POSE_WAITS))
    if (idle >= at && have(name)) { const key = drawn(name, idle - at); if (key) return key; }
  return blink;
}

const atlases = new Map();   // src -> Promise<ImageBitmap|HTMLImageElement|null>
const built = new Map();     // `${style}|${paintingSrc}` -> Promise<string[]|null> (4 object URLs)
const ready = new Map();     // style -> frame URLs once built (re-renders attach instantly, no flash of the painting)
const live = new Set();      // <img> currently animated
const held = [];             // every frame, decoded and kept referenced, so a swap never waits on a decode (at most 30 small ones per outfit)
let timer = 0;
let idleSince = 0, act = null, dozing = false, listening = false;
let played = {};             // thinking pose -> {at, idle}: when it was last seen and in which quiet spell
let owed = null;             // a nod for an issue just raised: {hidden} = the frightened beat or the talk took the stage before it was seen
const NOD_MS = NOD_STEPS.reduce((sum, [ms]) => sum + ms, 0);

const load = src => {
  // FPS55: as a bitmap, decoded in the background - drawing an <img> could decode it on the page's own thread, in the middle of the hearing
  if (!atlases.has(src)) atlases.set(src, decodedArt(src).catch(() => { atlases.delete(src); return null; }));
  return atlases.get(src);
};
const bboxOf = (ctx, w, h) => {
  const d = ctx.getImageData(0, 0, w, h).data; let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > ALPHA) {
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  return x1 < 0 ? null : { x0, y0, x1: x1 + 1, y1: y1 + 1 };
};
/** Whole-pixel shift (dx,dy) that lays `cur` onto `ref` (RGBA, w*h, premultiplied by alpha) with the least colour difference inside `box`;
 *  rows above `box.headY` (crown/face) count double so the face is what stays still. Pure — exported for tests. */
export function bestShift(ref, cur, w, h, box, range = ALIGN_RANGE) {
  const diff = (dx, dy, st) => {
    let sum = 0;
    for (let y = box.y0; y < box.y1; y += st) {
      const sy = y - dy; if (sy < 0 || sy >= h) { sum += 255 * 3 * w / st; continue; }
      const wgt = y < box.headY ? 2 : 1;
      for (let x = box.x0; x < box.x1; x += st) {
        const sx = x - dx, i = (y * w + x) * 4, j = (sy * w + sx) * 4;
        if (sx < 0 || sx >= w) { sum += 255 * 3 * wgt; continue; }
        const a = ref[i + 3] / 255, b = cur[j + 3] / 255;
        sum += wgt * (Math.abs(ref[i] * a - cur[j] * b) + Math.abs(ref[i + 1] * a - cur[j + 1] * b) + Math.abs(ref[i + 2] * a - cur[j + 2] * b));
      }
    }
    return sum;
  };
  // coarse pass on every 2nd pixel (4x cheaper — this runs once per outfit on the main thread, phones included), then an exact pass around the winner
  let best = { d: diff(0, 0, 2), dx: 0, dy: 0 };
  for (let dy = -range; dy <= range; dy++) for (let dx = -range; dx <= range; dx++) {
    if (!dx && !dy) continue;
    const d = diff(dx, dy, 2); if (d < best.d * 0.98) best = { d, dx, dy };   // need a real improvement (>2%) to move a pose off its drawn place
  }
  let fine = { d: diff(best.dx, best.dy, 1), dx: best.dx, dy: best.dy };
  for (let dy = best.dy - 1; dy <= best.dy + 1; dy++) for (let dx = best.dx - 1; dx <= best.dx + 1; dx++) {
    const d = diff(dx, dy, 1); if (d < fine.d) fine = { d, dx, dy };
  }
  const zero = diff(0, 0, 1);
  return zero <= fine.d * 1.02 ? { dx: 0, dy: 0 } : { dx: fine.dx, dy: fine.dy };
}
const toUrl = async canvas => { const b = await encodeCanvas(canvas); return b ? URL.createObjectURL(b) : null; };
// FPS55: the frames are built while the hearing is already on screen - a breath between the heavy steps lets frames through.
const breathe = () => new Promise(res => setTimeout(res, 0));

// C1226-FIX: the desk turns him with scaleX(-1), so the lettering on the Zone 2 book is turned round in each picture first (yama-book-label.js).
const canvasOf = (width, height) => { const c = document.createElement('canvas'); c.width = width; c.height = height; return c; };
function turnLabel(ctx, label, ox = 0) {
  const [x, y, w, h] = label.rect, part = ctx.getImageData(ox + x, y, w, h);
  const changed = mirrorBookLabel(part.data, w, h, label, x, y);
  if (changed) ctx.putImageData(part, ox + x, y);
  return changed;
}
/** A one-row sheet of 320x480 frames with every book readable after the flip; other outfits get the sheet itself, untouched. */
function readableSheet(style, sheet) {
  const label = BOOK_LABELS[style]?.frame;
  if (!label) return sheet;
  const c = canvasOf(COLS * FRAME_W, FRAME_H), ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(sheet, 0, ROW * FRAME_H, c.width, FRAME_H, 0, 0, c.width, FRAME_H);
  for (let f = 0; f < COLS; f++) turnLabel(ctx, label, f * FRAME_W);
  return c;
}
const paintings = new Map();   // painting file -> {as drawn (a canvas, to measure), url with the lettering turned}
/** Puts the readable version into the still painting <img> (on screen until the frames are built, and for good with reduced motion)
 *  and returns the picture as drawn, which is what the frames are measured against. */
function readablePainting(img, style) {
  const label = BOOK_LABELS[style], file = img.dataset.yamaPainting || img.getAttribute('src');
  if (!label?.paintingFile.test(file || '')) return img;
  let made = paintings.get(file);
  if (!made) {
    if (img.naturalWidth !== 512 || img.naturalHeight !== 512) return img;   // the drawing the place was measured on; another one is shown as it is
    const drawn = canvasOf(512, 512); drawn.getContext('2d').drawImage(img, 0, 0);
    const turned = canvasOf(512, 512), ctx = turned.getContext('2d', { willReadFrequently: true }); ctx.drawImage(drawn, 0, 0);
    if (!turnLabel(ctx, label.painting)) return img;
    made = { drawn, url: turned.toDataURL('image/png') }; paintings.set(file, made);
    const keep = new Image(); keep.src = made.url; keep.decode?.().catch(() => {}); held.push(keep);
  }
  if (!img.dataset.yamaPainting && !img._yamaIdle) { img.dataset.yamaPainting = file; img.src = made.url; }
  return made.drawn;
}

/** Compose the 4 idle frames to match the painting's body box. Exported for tests/tools. */
export async function buildIdleFrames(style, painting) {
  const atlas = await load(yamaAnimationSrc(style, 'book-idle'));
  const W = painting.naturalWidth || painting.width, H = painting.naturalHeight || painting.height;
  if (!atlas || !W || !H) return null;
  const probe = document.createElement('canvas'); probe.width = W; probe.height = H;
  const pctx = probe.getContext('2d', { willReadFrequently: true }); pctx.drawImage(painting, 0, 0);
  const body = bboxOf(pctx, W, H); if (!body) return null;
  // sprite body box = union over the 4 frames, so the anchor never wobbles between frames
  const sc = document.createElement('canvas'); sc.width = FRAME_W; sc.height = FRAME_H;
  const sctx = sc.getContext('2d', { willReadFrequently: true });
  let u = null; const pix = [];
  for (let f = 0; f < COLS; f++) {
    sctx.clearRect(0, 0, FRAME_W, FRAME_H);
    sctx.drawImage(atlas, f * FRAME_W, ROW * FRAME_H, FRAME_W, FRAME_H, 0, 0, FRAME_W, FRAME_H);
    const b = bboxOf(sctx, FRAME_W, FRAME_H); if (!b) return null;
    pix.push(sctx.getImageData(0, 0, FRAME_W, FRAME_H).data);
    await breathe();
    u = u ? { x0: Math.min(u.x0, b.x0), y0: Math.min(u.y0, b.y0), x1: Math.max(u.x1, b.x1), y1: Math.max(u.y1, b.y1) } : b;
  }
  // register poses 1..3 onto pose 0 (the pose that is on screen most of the time and never moves)
  const box = { x0: u.x0, x1: u.x1, y0: u.y0, y1: u.y1, headY: u.y0 + Math.round((u.y1 - u.y0) * 0.6) };
  const shifts = [{ dx: 0, dy: 0 }];
  for (const d of pix.slice(1)) { shifts.push(bestShift(pix[0], d, FRAME_W, FRAME_H, box)); await breathe(); }
  // k: output pixels per sprite pixel, chosen so the body is as tall as the painting's (sprite drawn 1:1, no resampling)
  const k = (body.y1 - body.y0) / (u.y1 - u.y0), outW = Math.max(1, Math.round(W / k)), outH = Math.max(1, Math.round(H / k));
  const dx = Math.round((body.x0 + body.x1) / 2 / k - (u.x0 + u.x1) / 2), dy = Math.round(body.y1 / k - u.y1);
  const urls = {};
  const art = readableSheet(style, atlas);   // measured on the drawing as it is, composed from the readable copy
  const keep = async (key, source, sx, sy, at, into = urls) => {
    const c = document.createElement('canvas'); c.width = outW; c.height = outH;
    c.getContext('2d').drawImage(source, sx, sy, FRAME_W, FRAME_H, dx + at.dx, dy + at.dy, FRAME_W, FRAME_H);
    // Encode drawn poses asynchronously as a batch so the sheet is ready together.
    const url = await toUrl(c); if (!url) return false; into[key] = url;
    try { const im = new Image(); im.src = url; await im.decode(); held.push(im); } catch { /* decoding early is only a smoothness aid */ }   // no blank frame on the first swap
    return true;
  };
  for (let f = 0; f < COLS; f++) if (!await keep('pose' + f, art, f * FRAME_W, ROW * FRAME_H, shifts[f])) return null;
  // head lowered: the eyes-shut drawing for the doze, the open one for the nod (the chin line moves with that drawing's registration)
  for (const [, drop] of DOZE_STEPS) if (drop && !await keep('shut' + drop, headDown(art, style, 2, drop, drop * .45, { dx:0, dy:0 }), 0, 0, shifts[2])) return null;
  for (const [, drop] of NOD_STEPS) if (!urls['open' + drop] && !await keep('open' + drop, headDown(art, style, 0, drop, -drop * .45, shifts[2]), 0, 0, shifts[0])) return null;
  // the drawn poses are added after, so he stands as soon as before; each sheet arrives whole or not at all
  for (const [name, file] of Object.entries(TRIAL_POSE_FILES)) load(file.replace('{style}', style)).then(async sheet => {
    if (!sheet) return;
    const got = {}, readable = readableSheet(style, sheet);
    const complete = await Promise.all(Array.from({length:COLS}, (_,f) =>
      keep(name + f, readable, f * FRAME_W, 0, { dx:0, dy:0 }, got)));
    if (!complete.every(Boolean)) return;
    Object.assign(urls, got);
  }).catch(() => {});
  // Match the painting's registration and keep the cover readable after the CSS mirror.
  const fit=yamaFit(style).book[0];
  for (const name of ['nod',...Object.keys(POSE_STEPS)]) {
    const pending=warmForge(style,name);
    if(!pending)continue;
    pending.then(async()=>{
      const meta=forgePose(style,name,'down',0)?.meta;
      if(!meta)return;
      const got={};
      let ms=0;
      for(const span of meta.durations){
        const pose=forgePose(style,name,'down',ms);
        if(!pose)return;
        const cell=canvasOf(FRAME_W,FRAME_H);
        const ctx=cell.getContext('2d',{willReadFrequently:true});
        drawForge(ctx,pose,fit.footX,fit.footY,fit.height);
        if(BOOK_LABELS[style])turnLabel(ctx,BOOK_LABELS[style].frame,0);
        if(!await keep(pose.frame,cell,0,0,{dx:0,dy:0},got))return;
        ms+=span;
      }
      urls[name+'Forge']={meta,frames:got};
    }).catch(()=>{});
  }
  return urls;
}

/** One atlas frame with the drawn head lowered `drop` pixels and tipped `tilt` degrees about the chin. The head covers what it left:
 *  the drop is always larger than what the tilt lifts, so no hole can open along the cut. */
function headDown(atlas, style, column, drop, tilt, moved) {
  const chin = (TRIAL_CHIN[style] || TRIAL_CHIN.th).map(([x, y]) => [x + moved.dx, y + moved.dy]);
  const part = keepHead => {
    const c = document.createElement('canvas'); c.width = FRAME_W; c.height = FRAME_H;
    const ctx = c.getContext('2d');
    ctx.drawImage(atlas, column * FRAME_W, ROW * FRAME_H, FRAME_W, FRAME_H, 0, 0, FRAME_W, FRAME_H);
    ctx.globalCompositeOperation = keepHead ? 'destination-in' : 'destination-out';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(FRAME_W, 0); ctx.lineTo(FRAME_W, chin.at(-1)[1]);
    for (let i = chin.length - 1; i >= 0; i--) ctx.lineTo(...chin[i]);
    ctx.lineTo(0, chin[0][1]); ctx.closePath(); ctx.fill();
    return c;
  };
  const out = part(false), ctx = out.getContext('2d'), head = part(true), x = 146 + moved.dx, y = Math.max(...chin.map(p => p[1]));
  ctx.globalCompositeOperation = 'source-over';
  ctx.translate(x, y + drop); ctx.rotate(tilt * Math.PI / 180); ctx.drawImage(head, -x, -y);
  return out;
}

// somebody else has the floor (a talk scene, the frightened beat, a first lesson): no dozing then
const busy = img => !!img.closest?.('dialog.trial-talking, .is-fear-zoom, [inert]');   // .tk-court stays on after a talk, dialog.trial-talking does not
const rested = (name, now) => { const p = played[name]; return !p || p.idle === idleSince || now - p.at >= REPEAT_MS; };
function tick() {
  timer = 0;
  const now = performance.now();
  for (const img of [...live]) if (!img.isConnected) live.delete(img);
  for (const img of live) {
    if (busy(img)) { idleSince = now; if (owed) owed.hidden = true; }
    else if (owed?.hidden) { act = { at:now, pose:'nod' }; owed = null; }   // back at the desk: the nod the player could not see
    else if (owed && now - act?.at >= NOD_MS) owed = null;
    const urls = img._yamaIdle, key = trialFrame(now, idleSince, act, name => !!urls[name + '0'] && rested(name, now));
    const thinking = Object.keys(POSE_WAITS).find(name => key.startsWith(name));
    if (thinking && played[thinking]?.idle !== idleSince) played[thinking] = { at:now, idle:idleSince };
    dozing = now - idleSince >= DOZE_AFTER_MS;
    const gesture=thinking || (key.startsWith('open')?'nod':key.startsWith('thumbsUp')?'thumbsUp':key.startsWith('doze')?'doze':null);
    let picture=urls[key] || urls.pose0;
    const forge=gesture && urls[gesture+'Forge'];
    if(forge && !(act?.pose==='wake'&&now-act.at<WAKE_MS)){
      const elapsed=thinking ? now-idleSince-POSE_WAITS[thinking] : gesture==='doze' ? (now-idleSince-DOZE_AFTER_MS)%DOZE_CYCLE_MS : now-(act?.at??now);
      picture=forge.frames[forgeFrame(forge.meta,elapsed)] || picture;
    }
    if(img.src!==picture)img.src=picture;
    img.dataset.yamaIdleFrame=key;
  }
  if (live.size) timer = setTimeout(tick, 70);
}
function redraw() { if (timer) { clearTimeout(timer); timer = 0; } tick(); }
/** The player is here: he wakes at once, with a start if he was asleep. A raised issue gets a nod, an answer a thumb up, right away
 *  (a nod the camera or the talk scene swallows is given again when the desk is back). */
function listen() {
  if (listening || typeof document === 'undefined') return;
  listening = true;
  const here = () => {
    if (!live.size) return;
    idleSince = performance.now();
    if (!dozing) return;
    dozing = false;
    if ([...live].some(img => /^doze[012]$/.test(img.dataset.yamaIdleFrame))) act = { at:idleSince, pose:'wake' };
    redraw();
  };
  for (const type of ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart']) document.addEventListener(type, here, { capture:true, passive:true });
  document.addEventListener('click', event => {
    const chosen = live.size && event.target.closest?.(`.trial-comment8 :is(${NOD_ON}, ${THUMB_ON}):not(:disabled)`);
    if (!chosen) return;
    here(); act = { at:performance.now(), pose:chosen.matches(NOD_ON) ? 'nod' : 'thumbsUp' };
    owed = act.pose === 'nod' ? { hidden:false } : null;
    redraw();   // whatever pose he was in is dropped on the spot
  }, true);
}

/** Swap the trial's Yama painting <img> for the standing idle animation. Safe to call on every re-render. */
export function mountYamaTrialIdle(img, style) {
  if (!img || typeof window === 'undefined') return;
  style = yamaAnimationStyle(style);
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {   // painting stays, perfectly still
    const still = () => { if (img.naturalWidth) readablePainting(img, style); };
    if (img.complete) still(); else img.addEventListener('load', still, { once: true });
    return;
  }
  listen();
  if (!img._yamaIdle) {   // a new hearing; a repaint carries the old <img> across (the border court repaints a new one: keep the click that caused it)
    idleSince = performance.now(); dozing = false;
    if (!act || idleSince - act.at > 100) { act = owed = null; played = {}; }
  }
  const attach = urls => { img._yamaIdle = urls; img.dataset.yamaIdle = style; img.dataset.yamaIdleFrame = ''; live.add(img);
    // P2: draw the current frame NOW (not at the next timer wake) — a re-render used to show the static painting for up to a second
    redraw(); };
  if (ready.has(style)) { attach(ready.get(style)); return; }
  const start = () => {
    if (!img.isConnected || !img.naturalWidth) return;
    const key = `${style}|${img.dataset.yamaPainting || img.getAttribute('src')}`;
    (img.decode?.() || Promise.resolve()).catch(() => {}).then(() => {   // FPS55: measured only once it is decoded
    if (!img.isConnected) return;
    const drawn = readablePainting(img, style);
    if (!built.has(key)) built.set(key, buildIdleFrames(style, drawn).catch(() => null).then(u => { if (!u) built.delete(key); return u; }));
    built.get(key).then(urls => {
      if (!urls) return;
      ready.set(style, urls);
      if (img.isConnected) attach(urls);
    });
    });
  };
  if (img.complete) start(); else img.addEventListener('load', start, { once: true });
}

/** C1226-FIX: the warrant button changes the scene at once, so the thumb up it earns was never seen. */
export const THUMB_LEAD_MS = 750;   // the thumb is up from 120 ms; long enough to read, short enough not to feel stuck
let holding = false;
/** Runs `act` (issue the warrant) after the thumb has been seen - at once when there is no drawn thumb on `img` (reduced motion, pictures not
 *  loaded). Until then no click, key or Esc reaches `host`, so nothing is issued twice and no choice changes; a second call is dropped. */
export function afterThumbUp(host, img, act, { win = globalThis.window, ms = THUMB_LEAD_MS, later = setTimeout } = {}) {
  if (holding) return;
  if (!/^thumbsUp/.test(img?.dataset?.yamaIdleFrame || '')) { act(); return; }
  holding = true;
  const block = event => {
    const other = event.target?.closest?.('dialog[open]');
    if (other && other !== host) return;   // the pause window that leaving the tab opens stays usable
    event.preventDefault(); event.stopImmediatePropagation();
  };
  const types = ['click', 'keydown', 'keyup', 'change', 'cancel'];
  types.forEach(type => win.addEventListener(type, block, true));
  later(() => { types.forEach(type => win.removeEventListener(type, block, true)); holding = false; act(); }, ms);
}
