import { getGraphicsMode } from './graphics-setting.js';
import { ultimateStyles, elements, drawUltimate, ultimateWarmTasks } from './battle-ultimate.js';
import { drawSpecial, contactMs } from './battle-special.js';
import { drawSummon, drawSummonPose, hasSummonMotion, isStationarySummon, summonContacts, summonFxSource } from './summon-motion.js';
import {loadPoseCatalog} from './combat-sprites.js?v=night-v1';
import { SKILL_FX } from './combat-skill-assets.js';
// M2: battle effect engine — one canvas over the arena, a pooled particle system and a recipe per move (see battle-fx-map.js).
// Performance rules: single canvas, no ctx.filter / shadowBlur, <= MAX_PARTICLES live particles, requestAnimationFrame only while
// something is playing. Camera: shake/dim/focus go through the adapter below (M1 camera plugs in with setBattleCamera()).
import { TEX, warmProcedural, texCell, preloadTex, setTexSuffix, TEX_KEYS } from './battle-fx-tex.js?v=m2';
import { recipeFor, slashColorOf, RECIPE_IDS, RECIPE_META, powerVisual, FOE_RANK_FX, ZONE_HIT_HUE, FIRE_CHARGE_MS, FIRE_FLIGHT_MS } from './battle-fx-map.js?v=m2';

export const MAX_PARTICLES = 300;
/** PX2: Yama's sword ring (src/sword-ring.js, sheets in img/fx/pixelfx/) replaces the arc line of his plain cut. ?pixelfx=0 = never loaded: the arc line as before. */
const RING_OFF = /[?&]pixelfx=0(?:&|$)/.test(globalThis.location?.search || '');
let ring = null, ringModule = null;
/** fetch the ring sheet of the sword in Yama's hand as the arena opens (idempotent: safe on every repaint). Not there when the blow lands = the arc line plays. */
export function prepareSwordRing(weapon) {
  if (RING_OFF) return;
  ringModule ||= import('./sword-ring.js').then(m => (ring = m.createSwordRing({ add, state:E })));
  ringModule.then(r => r.prepare(weapon)).catch(e => console.warn('sword ring not loaded', e));
}
/** quality knobs (tests / low-end tuning): canvas pixel-ratio cap, built-in shake and dim fallbacks */
export const FX_TUNE = { dprCap:2, shake:true, dim:true };
const TAU = Math.PI * 2;
const FONT = '"IBM Plex Sans Thai","Sarabun","Noto Sans Thai",system-ui,sans-serif';
let manualT = null;   // lab/test only: fxAdvance() drives a virtual clock so frames can be captured deterministically
const now = () => manualT !== null ? manualT : (typeof performance !== 'undefined' ? performance.now() : Date.now());

// ---------------------------------------------------------------- math / easing
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const lerp = (a, b, k) => a + (b - a) * k;
const ease = {
  lin: k => k, out: k => 1 - (1 - k) ** 3, in: k => k * k, in3: k => k * k * k, io: k => k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2,
  back: k => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * (k - 1) ** 3 + c1 * (k - 1) ** 2; },
};
/** value of a prop at time k in 0..1: number | fn(k) | [from, to, easeName] */
const val = (p, k) => typeof p === 'number' ? p : typeof p === 'function' ? p(k) : Array.isArray(p) ? lerp(p[0], p[1], (ease[p[2]] || ease.lin)(k)) : 0;
/** piecewise-linear envelope: kf([[0,0],[.2,1],[1,0]]) */
const kf = pts => k => { if (k <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (k <= pts[i][0]) { const [k0, v0] = pts[i - 1], [k1, v1] = pts[i]; return lerp(v0, v1, (k - k0) / (k1 - k0 || 1)); } return pts[pts.length - 1][1]; };
const env = (inK, outK) => kf([[0, 0], [inK, 1], [outK, 1], [1, 0]]);
const rnd = (a = 0, b = 1) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];

// ---------------------------------------------------------------- engine state
const E = {
  stage:null, canvas:null, ctx:null, dimEl:null, w:0, h:0, dpr:1, items:[], sched:[], raf:0, last:0,
  shake:null, dim:null, camera:null, reduce:false, started:false,
  stats:{ frames:0, sumMs:0, maxMs:0, peakParticles:0, peakItems:0, plays:0 },
  styleDone:false, res:1, ema:16.7, slow:0, fast:0,
};
const P = Array.from({ length:MAX_PARTICLES }, () => ({ on:false }));
let pCursor = 0, pLive = 0;

function ensureStyle() {
  if (E.styleDone || typeof document === 'undefined') return;
  E.styleDone = true;
  const s = document.createElement('style');
  s.textContent = `.arena.fx-handled .fig .fx,.arena.fx-handled .dmg.foe,.arena.fx-handled .dmg.you{display:none!important}
.fx-layer{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:8}
.combat-arena .fx-layer{will-change:transform;contain:strict}
.fx-dim{position:absolute;inset:0;pointer-events:none;background:#07030a;opacity:0;will-change:opacity;contain:strict}`;
  document.head.appendChild(s);
}

/** Put the canvas (and the dim layer) into the freshly painted arena. Safe to call after every paint; running effects continue. */
export function attachBattleFx(stage) {
  if (!stage || typeof document === 'undefined') return;
  ensureStyle(); setTexSuffix('?v=m3');
  if (!E.canvas) {
    E.canvas = document.createElement('canvas'); E.canvas.className = 'fx-layer'; E.canvas.setAttribute('aria-hidden', 'true');
    E.ctx = E.canvas.getContext('2d');
    E.dimEl = document.createElement('div'); E.dimEl.className = 'fx-dim'; E.dimEl.setAttribute('aria-hidden', 'true');
  }
  E.reduce = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  E.stage = stage;
  // With the M1 camera the canvas lives in the camera's world-space fx layer (it zooms/pans with the scene) and the camera owns dim/shake/flash.
  const host = E.camera?.layer ? E.camera.layer('fx') : null;
  if (host) { if (E.dimEl.parentNode) E.dimEl.remove(); if (E.canvas.parentNode !== host) host.appendChild(E.canvas); }
  else {
    if (E.dimEl.parentNode !== stage) stage.insertBefore(E.dimEl, stage.firstChild);
    if (E.canvas.parentNode !== stage) stage.appendChild(E.canvas);
  }
  sizeCanvas(!E.sized); E.sized = true;   // resizing clears the bitmap — only when the size really changed or the canvas is new
  preloadTex(HIT_ART_KEYS); prewarm(); preloadFlipbooks();
  if (E.items.length || E.sched.length || pLive || E.shake || E.dim) wake();
}

/** Build every stand-in texture in small idle slices (a few per tick) so the first effect never hitches on texture creation. Once per page. */
let warmed = false, nextTexture = 0, nextSoft = 0;
function prewarm() {
  if (warmed) return; warmed = true;
  const keys = TEX_KEYS.slice(); let i = nextTexture, j = nextSoft;
  const soft = ultimateWarmTasks();   // TV6-V: the soft-light textures are built here too, so no ultimate pays for them on its first frame
  const slice = () => {
    const light = getGraphicsMode() === 'performance';
    if (E.stage?.isConnected === false || E.stage?.closest?.('dialog')?.open === false) {
      nextTexture = i; nextSoft = j; warmed = false;
      return;
    }
    // Building unrelated moves during a dash stalls the current hit. Assets for
    // a requested move are still fetched immediately by texCell.
    if (light && (E.stage?.closest?.('dialog.battle-staging') || E.items.length || E.sched.length || pLive)) { setTimeout(slice,100); return; }
    const t0 = now(), limit = light ? i+2 : keys.length;
    while (i < keys.length && i < limit && now()-t0 < (light?3:6)) {
      const key = keys[i++];
      // Loading the real art is enough. Generating a temporary gradient
      // for each file before it can load stalls the first attack.
      if (TEX[key].procOnly) warmProcedural(key);
      else if (light) preloadTex([key]);
      else texCell(key,0);
    }
    while (i >= keys.length && j < soft.length && now()-t0 < (light?3:9)) soft[j++]();
    if (i < keys.length || j < soft.length) setTimeout(slice, light?60:30);
  };
  setTimeout(slice, 300);
}

/** FX1: the three TsubuNova flipbook atlases (~2.4 MB together, see battle-fx-tex.js FLIP) are fetched once, a moment after the arena opens, never at page load. A recipe that finds one not loaded yet skips it. */
export const FLIPBOOK_KEYS = Object.freeze(['fx-tn-lotus', 'fx-tn-hexshield', 'fx-tn-icecrystal']);
/** FX2a: the flipbooks of the moves that are not in every battle. prepareFlipbooks(moveIds) fetches only the sheets that the moves named (the foes' skills, the lamp helpers in the team's slots) use; it is idempotent, so the
 *  caller may repeat it on every repaint. Nothing here is fetched at page load or for a battle without such a move. Not yet loaded when the move is cast = the move plays without it (the old look), as in FX1. */
export const MOVE_FLIP = Object.freeze({
  overdueSeal:'fx-tn-icecrystal',
  sealPress:'fx-tn-sealgold', lockOn:'fx-tn-sealcircle', systemRuling:'fx-tn-sealcircle',
  thor:'fx-tn-stormorb', colMove9:'fx-tn-stormorb',
  scanBeam:'fx-tn-scan', deleteRow:'fx-tn-scan',
  revokeBolt:'fx-tn-gridviolet', restoreBackup:'fx-tn-grid',
  ryujin:'fx-tn-tide', jormungandr:'fx-tn-tide', tailTide:'fx-tn-tide', wrathTide:'fx-tn-tide',
  lupin:'fx-tn-night', threeShadows:'fx-tn-night', batStorm:'fx-tn-night', lanternNight:'fx-tn-night',
  lucifer:'fx-tn-holy', eirlin:'fx-tn-holy',
  palmFromThrone:'fx-tn-holy',   // PT1 (18 Dec 2569, owner OK): Lord Yama's one palm from the throne - the golden halo of the holy sheet on the one it falls on (same placement as lucifer / eirlin)
});
/** HY1 (18 Dec 2569): a whole recipe (not one move) that carries a sheet - `hypno` is shared by Kan's hypnosis, Yama's hypnosis power and the interrogation. prepareFlipbooks(['hypno']) fetches it. */
export const RECIPE_FLIP = Object.freeze({ hypno:'fx-tn-hypno' });
const flipAsked = new Set();
export function prepareFlipbooks(moveIds) {
  const want = [];
  for (const id of moveIds || []) { const k = MOVE_FLIP[id] || RECIPE_FLIP[id]; if (k && !flipAsked.has(k)) { flipAsked.add(k); want.push(k); } }
  if (want.length) preloadTex(want);
  return want;
}
/** HIT2: the painted marks of a punch and of a claw (~0.6 MB) are fetched and unpacked ahead of the first blow: when the game starts (ui.js) and again as an arena opens. */
export const HIT_ART_KEYS = Object.freeze(['fx-punch-impact', 'fx-punch-shock', 'fx-punch-streaks', 'fx-claw-rake', 'fx-claw-rake-jade']);
export function warmHitArt() { setTexSuffix('?v=m3'); preloadTex(HIT_ART_KEYS); }
let flipbooksLoading = false;
function preloadFlipbooks() {
  if (flipbooksLoading) return;
  flipbooksLoading = true;
  let i = 0;
  const next = () => {
    if (E.stage?.isConnected === false || E.stage?.closest?.('dialog')?.open === false) { flipbooksLoading = false; return; }
    if (getGraphicsMode()==='performance' && (E.items.length || E.sched.length || pLive || E.stage?.closest?.('dialog.battle-staging'))) {
      setTimeout(next,160);
      return;
    }
    preloadTex([FLIPBOOK_KEYS[i++]]);
    if (i < FLIPBOOK_KEYS.length) setTimeout(next,180);
  };
  setTimeout(next,1200);
}

function sizeCanvas(force) {
  const st = E.stage; if (!st || !E.canvas) return;
  const cs = E.camera?.size ? E.camera.size() : null;
  const w = (cs && cs.w) || st.clientWidth || 1, h = (cs && cs.h) || st.clientHeight || 1;
  let dpr = Math.min(getGraphicsMode() === 'performance' ? 1 : 2, FX_TUNE.dprCap, (typeof devicePixelRatio === 'number' && devicePixelRatio) || 1);
  dpr *= E.res;   // adaptive resolution: drops below 1 only when frames run long (see frame())
  while (w * h * dpr * dpr > 2.6e6 && dpr > .5) dpr -= .1;
  if (!force && w === E.w && h === E.h && dpr === E.dpr) return;
  E.w = w; E.h = h; E.dpr = dpr;
  E.canvas.width = Math.round(w * dpr); E.canvas.height = Math.round(h * dpr);
}

/** Drop everything (battle ended / dialog closed). */
let blowUntil = 0;   // PX3
export function stopBattleFx() {
  blowUntil = 0;
  E.stage?._battleLight?.stop();
  for (const item of E.items) item.restorePose?.();
  E.items.length = 0; E.sched.length = 0; for (const p of P) p.on = false; pLive = 0;
  if (E.raf) cancelAnimationFrame(E.raf); E.raf = 0;
  if (E.ctx) E.ctx.clearRect(0, 0, E.canvas.width, E.canvas.height);
  if (E.stage) { E.stage.style.translate = ''; E.stage.style.willChange = ''; }
  if (E.dimEl) E.dimEl.style.opacity = '0';
  E.shake = null; E.dim = null;
}
export const fxStats = () => ({ ...E.stats, live:pLive, items:E.items.length, avgMs:E.stats.frames ? E.stats.sumMs / E.stats.frames : 0, avgWorkMs:E.stats.frames ? (E.stats.workMs || 0) / E.stats.frames : 0, active:!!E.raf });
export const resetFxStats = () => { E.stats = { frames:0, sumMs:0, maxMs:0, peakParticles:0, peakItems:0, plays:0, log:[] }; };
export const fxResolution = () => E.res;
export const ultimateActive = () => E.items.some(o=>o.ultimate);
export const fxIdle = () => !E.raf && !E.items.length && !E.sched.length && !pLive;

// ---------------------------------------------------------------- camera adapter
/** M1 camera plugs in here: api = { focus(point,{zoom,ms}), shake(power,ms), dim(alpha,ms), release() } (any subset). Missing methods use the built-in fallback. */
export function setBattleCamera(api) { E.camera = api || null; if (E.canvas && E.stage) attachBattleFx(E.stage); }
export const hasBattleCamera = () => !!E.camera;
/** stage-local, zoom-1 rect of an element via the camera (only meaningful while a camera is set) */
export const cameraRectOf = el => { const r = E.camera?.rectOf?.(el); return r ? { l:r.left, t:r.top, r:r.right, b:r.bottom } : null; };
const cam = {
  // When the M1 camera is present its cue() already shakes / dims / flashes at the impact moment (docs §5.1) — M2 must not fight it.
  shake(power, ms) {
    if (E.camera || E.reduce || !FX_TUNE.shake) return;
    E.shake = { p:power, t0:now(), ms }; if (E.stage) E.stage.style.willChange = 'translate'; wake();   // own compositor layer while shaking: translate then costs no repaint
  },
  dim(alpha, ms) {
    if (E.camera || !FX_TUNE.dim) return;
    E.dim = { a:alpha * (E.reduce ? .5 : 1), t0:now(), ms }; wake();
  },
  flash(color, alpha, ms, delay = 0) {
    const go = () => E.camera?.flash ? E.camera.flash({ color, alpha, ms }) : add({ kind:'rect', color, dur:ms, a:kf([[0, 0], [.07, alpha], [1, 0]]) });
    if (delay > 0) at(delay, go); else go();
  },
};

// ---------------------------------------------------------------- items, schedule, particles
function wake() { if (manualT === null && !E.raf && E.canvas) { E.last = now(); E.raf = requestAnimationFrame(frame); } }
/** lab/test: advance the virtual clock by ms (in 16 ms steps), rendering every step. Switches the engine to manual time on first call. */
export function fxAdvance(ms, step = 16) {
  if (manualT === null) { manualT = (typeof performance !== 'undefined' ? performance.now() : 0); E.last = manualT; if (E.raf) cancelAnimationFrame(E.raf); E.raf = 0; }
  for (let t = 0; t < ms; t += step) { manualT += Math.min(step, ms - t); E.raf = 0; frame(manualT); }
}
const T0 = () => now();
/** add a timed layer. kind: 'spr' | 'rect' | 'num' */
function add(o) { o.t0 = T0() + (o.delay || 0); o.dur = Math.max(16, o.dur || 400); E.items.push(o); if (E.items.length > E.stats.peakItems) E.stats.peakItems = E.items.length; wake(); return o; }
function at(ms, fn) { if (ms <= 0) fn(); else { E.sched.push({ at:T0() + ms, fn }); wake(); } }
/** one particle. o: tex,cell,x,y,vx,vy,ax,ay,drag,rot,vr,s0,s1,a (peak alpha),life,env('out'|'pop'),blend,sway */
function emit(o) {
  if (pLive >= MAX_PARTICLES) return false;
  for (let n = 0; n < MAX_PARTICLES; n++) {
    const p = P[(pCursor + n) % MAX_PARTICLES];
    if (!p.on) {
      Object.assign(p, { on:true, x:0, y:0, vx:0, vy:0, ax:0, ay:0, drag:0, rot:0, vr:0, s0:12, s1:4, a:1, life:600, age:0, env:'out', blend:null, cell:0, sway:0, ph:Math.random() * TAU }, o);
      p.age = -(o.delay || 0); pCursor = (pCursor + n + 1) % MAX_PARTICLES; pLive++; wake(); return true;
    }
  }
  return false;
}
function updateParticles(c, dt) {
  const k = dt / 1000, dpr = E.dpr; let live = 0;
  for (const p of P) {
    if (!p.on) continue;
    p.age += dt; if (p.age < 0) { live++; continue; }
    if (p.age >= p.life) { p.on = false; continue; }
    live++;
    if (p.drag) { const f = Math.max(0, 1 - p.drag * k); p.vx *= f; p.vy *= f; }
    p.vx += p.ax * k; p.vy += p.ay * k; p.x += p.vx * k; p.y += p.vy * k; p.rot += p.vr * k;
    const u = p.age / p.life, a = p.a * (p.env === 'pop' ? Math.sin(Math.PI * u) ** .6 : p.env === 'in' ? Math.min(1, u * 5) * (1 - u) : (1 - u) ** 1.4);
    if (a < .01) continue;
    const tx = texCell(p.tex, p.cell); if (!tx) continue;
    const s = lerp(p.s0, p.s1, u), cos = Math.cos(p.rot), sin = Math.sin(p.rot), px = p.x + (p.sway ? Math.sin(p.age / 180 + p.ph) * p.sway : 0);
    c.globalAlpha = a > 1 ? 1 : a; c.globalCompositeOperation = p.blend || tx.blend;
    c.setTransform(cos * dpr, sin * dpr, -sin * dpr, cos * dpr, px * dpr, p.y * dpr);
    const asp = tx.sw / tx.sh;
    c.drawImage(tx.src, tx.sx, tx.sy, tx.sw, tx.sh, -s * asp / 2, -s / 2, s * asp, s);
  }
  pLive = live; if (live > E.stats.peakParticles) E.stats.peakParticles = live;
}

function drawItem(c, o, k) {
  const dpr = E.dpr;
  if (o.kind === 'special') {
    c.save();
    c.setTransform(dpr,0,0,dpr,0,0);
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
    o.draw(c, k*o.dur);
    c.restore();
    return;
  }
  if (o.kind === 'rect') {
    const a = val(o.a, k); if (a <= .004) return;
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalAlpha = Math.min(1, a * (E.reduce ? .4 : 1)); c.globalCompositeOperation = o.blend || 'lighter';
    c.fillStyle = o.color; c.fillRect(0, 0, E.w, E.h); return;
  }
  if (o.kind === 'num') { drawNum(c, o, k); return; }
  const tx = texCell(o.tex, typeof o.cell === 'function' ? o.cell(k) : o.cell | 0); if (!tx) return;   // FX1: `cell` may be k => frame index (TsubuNova flipbooks)
  const a = val(o.a, k); if (a <= .004) return;
  const w = val(o.w, k), h = val(o.h, k), x = val(o.x, k), y = val(o.y, k), rot = val(o.rot || 0, k), sx = o.sx === undefined ? 1 : val(o.sx, k), sy = o.sy === undefined ? 1 : val(o.sy, k);
  const cos = Math.cos(rot), sin = Math.sin(rot), ax = o.ax ?? .5, ay = o.ay ?? .5, fl = o.flip ? -1 : 1;
  c.globalAlpha = a > 1 ? 1 : a; c.globalCompositeOperation = o.blend || tx.blend;
  if (o.sq === undefined) c.setTransform(cos * sx * fl * dpr, sin * sx * fl * dpr, -sin * sy * dpr, cos * sy * dpr, x * dpr, y * dpr);
  else { const q = val(o.sq, k); c.setTransform(cos * sx * dpr, q * sin * sx * dpr, -sin * sy * dpr, q * cos * sy * dpr, x * dpr, y * dpr); }   // sq = screen-space y squash (a turning ground circle)
  c.drawImage(tx.src, tx.sx, tx.sy, tx.sw, tx.sh, -w * ax, -h * ay, w, h);
}
function drawNum(c, o, k) {
  const pop = E.reduce ? 1 : k < .18 ? ease.back(k / .18) : 1, a = k < .08 ? k / .08 : k > .72 ? 1 - (k - .72) / .28 : 1;
  const rise = E.reduce ? 0 : ease.out(Math.min(1, k * 1.4)) * o.rise, sc = E.reduce ? 1 : (.35 + .65 * pop) * (k > .72 ? 1 - (k - .72) * .25 : 1) * (1 + (o.ultimate ? .27 : .12) * Math.sin(Math.min(1, k * 3) * Math.PI));
  const dpr = E.dpr;
  c.globalCompositeOperation = 'source-over'; c.globalAlpha = clamp(a);
  c.setTransform(dpr * sc, 0, 0, dpr * sc, o.x * dpr, (o.y - rise) * dpr);
  c.rotate(o.tilt * (1 - pop * .5)); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  c.font = `italic 800 ${o.size}px ${FONT}`;
  c.lineWidth = o.size * .2; c.strokeStyle = 'rgba(30,8,18,.92)'; c.strokeText(o.text, 0, 0);
  const g = c.createLinearGradient(0, -o.size * .5, 0, o.size * .5); g.addColorStop(0, o.c0); g.addColorStop(1, o.c1);
  c.lineWidth = o.size * .06; c.strokeStyle = o.edge; c.strokeText(o.text, 0, 0); c.fillStyle = g; c.fillText(o.text, 0, 0);
  if (o.label) {
    c.setTransform(dpr * sc, 0, 0, dpr * sc, o.x * dpr, (o.y - rise - o.size * .78) * dpr); c.rotate(o.tilt * .5);
    c.font = `italic 800 ${o.size * .42}px ${FONT}`; c.lineWidth = o.size * .1; c.strokeStyle = 'rgba(30,8,18,.92)'; c.strokeText(o.label, 0, 0);
    c.fillStyle = o.labelColor; c.fillText(o.label, 0, 0);
  }
}

function frame(t) {
  const w0 = now();
  E.raf = 0;
  if (!E.canvas || !E.canvas.isConnected) { E.raf = 0; return; }
  const dt = Math.min(64, Math.max(0, t - E.last)); E.last = t;
  if (dt > 0) {
    E.stats.frames++; E.stats.sumMs += dt; if (dt > E.stats.maxMs) E.stats.maxMs = dt;
    if (manualT === null && dt < 120) {   // adaptive resolution: sustained slow frames -> render the canvas at lower pixel ratio (never touches game timing)
      E.ema = E.ema * .92 + dt * .08;
      if (E.ema > 26 && E.res > .55) { if (++E.slow > 14) { E.res = Math.max(.55, E.res - .15); E.slow = 0; E.ema = 20; sizeCanvas(true); E.stats.resDrops = (E.stats.resDrops || 0) + 1; } } else E.slow = 0;
    }
  }
  sizeCanvas(false);
  const c = E.ctx; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, E.canvas.width, E.canvas.height);
  const tn = now();
  if (E.sched.length) { const due = E.sched.filter(s => s.at <= tn); if (due.length) { E.sched = E.sched.filter(s => s.at > tn); for (const s of due) s.fn(); } }
  const items = E.items;
  for (let i = items.length - 1; i >= 0; i--) { if ((tn - items[i].t0) / items[i].dur >= 1) items.splice(i, 1); }
  for (const o of items) { const k = (tn - o.t0) / o.dur; if (o.kind !== 'num' && k >= 0 && k < 1) drawItem(c, o, k); }
  updateParticles(c, dt);
  // Numbers stay above later targets' bursts and airborne debris.
  for (const o of items) if (o.kind==='num' && tn>=o.t0) drawNum(c,o,(tn-o.t0)/o.dur);
  c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.setTransform(1, 0, 0, 1, 0, 0);
  // fallback camera: shake (CSS `translate` composes with any transform the real camera sets) and dim (a layer under the figures)
  if (E.shake) {
    const u = (tn - E.shake.t0) / E.shake.ms;
    if (u >= 1) { E.shake = null; E.stage.style.translate = ''; E.stage.style.willChange = ''; }
    else { const m = E.shake.p * (1 - u) ** 1.5; E.stage.style.translate = `${((Math.random() - .5) * 2 * m).toFixed(1)}px ${((Math.random() - .5) * 2 * m).toFixed(1)}px`; }
  }
  if (E.dim && E.dimEl) {
    const u = (tn - E.dim.t0) / E.dim.ms;
    if (u >= 1) { E.dim = null; E.dimEl.style.opacity = '0'; }
    else E.dimEl.style.opacity = (E.dim.a * kf([[0, 0], [.15, 1], [.7, 1], [1, 0]])(u)).toFixed(3);
  }
  E.stats.workMs = (E.stats.workMs || 0) + (now() - w0); if (now() - w0 > (E.stats.maxWorkMs || 0)) E.stats.maxWorkMs = now() - w0;
  if (manualT === null && (items.length || E.sched.length || pLive || E.shake || E.dim)) E.raf = requestAnimationFrame(frame);
}

// ---------------------------------------------------------------- geometry helpers
/** FXO1: where the canvas' own (0,0) sits in the frame the rects come from.  With the M1 camera the callers' rects are the camera's rest-frame screen rects (battleSpriteRect / cameraRectOf / fxRectSync: they carry
 *  the stage's own left/top, ~27 / 23 px at 1280x720), while the canvas lives in the camera's world layer and draws in the world's own px (0,0 = the stage's padding box corner).  Every point taken from
 *  a rect has to give that origin back, or the effect lands that far right/down of its target - so it is done once, here, for every effect.  No camera = the callers' rects are already stage-local (0,0). */
const stageOrigin = () => {
  const st = E.camera?.stageEl?.(); if (!st?.getBoundingClientRect) return { x:0, y:0 };
  const r = st.getBoundingClientRect(); return { x:r.left + (st.clientLeft || 0), y:r.top + (st.clientTop || 0) };
};
/** rect {l,t,r,b} as the callers measured it -> the same rect in canvas (world) px */
const worldRect = r => { const o = stageOrigin(); return { l:r.l - o.x, t:r.t - o.y, r:r.r - o.x, b:r.b - o.y }; };
/** rect {l,t,r,b} (the callers' frame, see stageOrigin) -> body info in canvas px */
const body = rect => { const r = worldRect(rect); return { x:(r.l + r.r) / 2, y:(r.t + r.b) / 2, w:r.r - r.l, h:r.b - r.t, feet:r.b, top:r.t, l:r.l, r:r.r }; };
const spr = (tex, o) => add({ kind:'spr', tex, ...o });
const sparks = (tex, x, y, n, o = {}) => {
  for (let i = 0; i < n; i++) {
    const a = o.arc ? o.arc[0] + Math.random() * (o.arc[1] - o.arc[0]) : Math.random() * TAU, sp = rnd(o.v?.[0] ?? 120, o.v?.[1] ?? 340);
    emit({ tex, cell:(Math.random() * 4) | 0, x:x + rnd(-1, 1) * (o.spread || 0), y:y + rnd(-1, 1) * (o.spread || 0), vx:Math.cos(a) * sp, vy:Math.sin(a) * sp, drag:o.drag ?? 2.2, ay:o.g ?? 160,
      s0:rnd(o.s?.[0] ?? 10, o.s?.[1] ?? 20), s1:o.s1 ?? 2, life:rnd(o.life?.[0] ?? 380, o.life?.[1] ?? 700), vr:rnd(-4, 4), a:o.a ?? 1, delay:o.delay || 0 });
  }
};
const numberAt = (t, text, o = {}) => add({ kind:'num', ultimate:o.ultimate, text:String(text), x:t.x, y:t.top + t.h * .08, size:o.size || clamp(t.h * .5, 26, 66), rise:o.rise ?? t.h * .45, tilt:rnd(-.12, .06), delay:o.delay || 0, dur:o.dur || 1100,
  c0:o.c0 || '#fff6cc', c1:o.c1 || '#ffb43a', edge:o.edge || '#ff7a2e', label:o.label || '', labelColor:o.labelColor || '#ffd6ee' });

/** FX1: play a TsubuNova flipbook (32 frames, straight over `dur` ms) as one additive sprite. Returns false when the atlas is not loaded (the move then simply plays without it).
 *  Reduced motion: no animation - one still frame (`still` 0..1 through the sheet) fades in and out over the same time, at lower strength (.7). o = the usual spr() props (x, y, w, h, ax, ay, delay, a, sx, sy ...). */
const FLIP_FRAMES = 32;
const flipbook = (tex, o) => {
  if (!texCell(tex, 0)) return false;
  const { still = .4, ...rest } = o;
  if (E.reduce) { spr(tex, { ...rest, cell:Math.round(still * (FLIP_FRAMES - 1)), a:kf([[0, 0], [.12, .7], [.8, .7], [1, 0]]), sx:1, sy:1 }); return true; }   // same timing as the moving version (the hit card may still be on screen at the start)
  spr(tex, { ...rest, cell:k => Math.min(FLIP_FRAMES - 1, Math.floor(k * FLIP_FRAMES)) });
  return true;
};

// ---------------------------------------------------------------- recipes
// ctx: { src (attacker body), tg:[target body + dmg], dir (+1 attacker is left of targets), U (stage unit), opts }
const R = {};

R.slash = (X, cross) => {
  const ringed = !cross && X.opts.move === 'atk' && !X.opts.standing && !!ring?.play(X);   // PX2: Yama's plain cut - the ring round him stands for the arc line; everything on the foe stays. TF1: he did not run up = the arc line on the foe
  const arc = `fx-slash-arc-${slashColorOf(X.opts.weapon)}`, imp = X.opts.weapon === 'fang' ? 'fx-slash-impact-ember' : 'fx-slash-impact-white';
  X.tg.forEach((t, i) => {
    const d = i * 60, sw = t.h * (cross ? 2.1 : 1.8), ang = (X.dir > 0 ? .55 : Math.PI - .55);
    const cut = (delay, rot, scale = 1) => spr(arc, { x:t.x - Math.cos(rot) * sw * .5 * scale, y:t.y - Math.sin(rot) * sw * .5 * scale, w:sw * scale, h:sw * scale / 4, rot, ax:0, ay:.5, dur:240, delay:d + delay,
      sx:[.25, 1.05, 'out'], a:kf([[0, 0], [.12, 1], [.6, .9], [1, 0]]) });
    if (!ringed) cut(70, ang * (X.dir > 0 ? 1 : 1));
    if (cross) cut(150, X.dir > 0 ? -.5 : Math.PI + .5, 1.05);
    spr(imp, { x:t.x, y:t.y, w:t.h * (cross ? 1.5 : 1.05), h:t.h * (cross ? 1.5 : 1.05), rot:rnd(-.5, .5), dur:260, delay:d + (cross ? 170 : 130), sx:[.5, 1.1, 'out'], sy:[.5, 1.1, 'out'], a:kf([[0, 0], [.15, 1], [1, 0]]) });
    spr('fx-common-flash-star-white', { x:t.x, y:t.y, w:t.h * (cross ? 1.8 : 1.1), h:t.h * (cross ? 1.8 : 1.1), dur:220, delay:d + (cross ? 170 : 130), a:kf([[0, 0], [.2, 1], [1, 0]]) });
    at(d + (cross ? 170 : 130), () => { sparks('fx-common-sparks-gold', t.x, t.y, cross ? 14 : 8, { v:[140, 380], s:[10, 22] }); if (X.opts.weapon === 'fang') sparks('fx-common-sparks-orange', t.x, t.y, 5, { v:[80, 240] }); });
    if (cross) spr('fx-common-ray-burst-gold', { x:t.x, y:t.y, w:t.h * 3, h:t.h * 3, rot:rnd(0, 1), dur:420, delay:d + 170, a:kf([[0, 0], [.1, .8], [1, 0]]), sx:[.4, 1, 'out'], sy:[.4, 1, 'out'] });
  });
  X.hit = cross ? 170 : 130; cam.shake(cross ? 5 : 2.5, cross ? 260 : 160); if (cross) cam.dim(.25, 600);
  return cross ? 900 : 620;
};

// Share the flurry clock with the sound callback. A dash already sounded
// the initial physical strike, so only its follow-throughs need booking.
const LOG_HITS = [130,270,415];
export function recipeContacts(recipe,hit,opts={},targets=1) {
  if (recipe==='bash_multi') return LOG_HITS;
  if (recipe==='slash_multi') return opts.weapon==='lokishade' ? [130,225] : [130,225,320,415];
  if (['fire_s','fire_m','fire_l'].includes(recipe)) return Array.from({length:targets},(_,i)=>hit+i*40);
  return [hit];
}

R.slash_multi = X => {
  const shadow = X.opts.weapon === 'lokishade';
  const arc = `fx-slash-arc-${slashColorOf(X.opts.weapon)}`;
  X.tg.forEach(t => {
    for (let i = 0; i < (shadow ? 2 : 4); i++) {
      const d = 60 + i * 95, rot = (X.dir > 0 ? 1 : -1) * (shadow ? .5 : [.5, -.45, .15, -.7][i]) + (X.dir > 0 ? 0 : Math.PI), sw = t.h * rnd(1.4, 1.9), ox = rnd(-.2, .2) * t.w, oy = rnd(-.15, .15) * t.h;
      spr(arc, { x:t.x + ox - Math.cos(rot) * sw * .5, y:t.y + oy - Math.sin(rot) * sw * .5, w:sw, h:sw / 4, rot, ax:0, dur:210, delay:d, sx:[.25, 1.05, 'out'], a:kf([[0, 0], [.15, 1], [.6, .9], [1, 0]]) });
      spr('fx-slash-impact-white', { x:t.x + ox, y:t.y + oy, w:t.h * .85, h:t.h * .85, rot:rnd(-.6, .6), dur:220, delay:d + 70, sx:[.5, 1.1, 'out'], sy:[.5, 1.1, 'out'], a:kf([[0, 0], [.2, 1], [1, 0]]) });
      at(d + 70, () => { sparks('fx-common-sparks-gold', t.x + ox, t.y + oy, 5, { v:[120, 300] }); cam.shake(2, 110); });
    }
    spr('fx-common-flash-star-white', { x:t.x, y:t.y, w:t.h * 1.7, h:t.h * 1.7, dur:260, delay:60 + 3 * 95 + 70, a:kf([[0, 0], [.2, 1], [1, 0]]) });
  });
  X.hit = 415; return 900;
};

const rocks = (x, y, n, h, vUp) => { for (let i = 0; i < n; i++) emit({ tex:'fx-club-rocks', cell:i % 8, x:x + rnd(-1, 1) * h * .3, y, vx:rnd(-1, 1) * h * 1.6, vy:-rnd(.6, 1) * vUp, ay:1500, s0:rnd(.12, .26) * h, s1:rnd(.1, .2) * h, life:rnd(550, 850), vr:rnd(-9, 9), a:1, env:'out' }); };
R.club = (X, big) => {
  const m = big ? 1.5 : 1;
  X.tg.forEach(t => {
    const d = 110, fy = t.feet - t.h * .04, ww = t.h * 2.2 * m;
    spr('fx-club-impact', { x:t.x, y:t.y + t.h * .15, w:t.h * 1.2 * m, h:t.h * 1.2 * m, rot:rnd(-.3, .3), dur:240, delay:d, sx:[.4, 1.15, 'out'], sy:[.4, 1.15, 'out'], a:kf([[0, 0], [.12, 1], [1, 0]]) });
    spr('fx-club-shockwave', { x:t.x, y:fy, w:ww, h:ww * .3125, dur:520, delay:d, sx:[.2, 1.4, 'out'], sy:[.2, 1.4, 'out'], a:kf([[0, 0], [.1, 1], [1, 0]]) });
    spr('fx-club-shockwave', { x:t.x, y:fy, w:ww, h:ww * .3125, dur:620, delay:d + 90, sx:[.1, 1.8, 'out'], sy:[.1, 1.8, 'out'], a:kf([[0, 0], [.1, .7], [1, 0]]) });
    spr('fx-club-crack', { x:t.x, y:fy, w:ww * .8, h:ww * .25, dur:760, delay:d, sx:[.4, 1, 'out'], a:kf([[0, 0], [.08, 1], [.6, .8], [1, 0]]) });
    for (let i = 0; i < (big ? 6 : 4); i++) spr('fx-club-dust', { x:t.x + rnd(-1, 1) * t.w * .7, y:fy - t.h * .05, w:t.h * .8, h:t.h * .8, dur:760, delay:d + i * 25, a:kf([[0, 0], [.15, .75], [1, 0]]), sx:[.4, 1.5, 'out'], sy:[.4, 1.5, 'out'], rot:rnd(-1, 1) });
    at(d, () => { rocks(t.x, fy, big ? 14 : 8, t.h, t.h * 5.2); sparks('fx-common-sparks-gold', t.x, t.y, big ? 12 : 7, { v:[160, 400] }); });
    if (big) spr('fx-common-flash-star-white', { x:t.x, y:t.y, w:t.h * 2, h:t.h * 2, dur:240, delay:d, a:kf([[0, 0], [.2, 1], [1, 0]]) });
  });
  X.hit = 110; cam.shake(big ? 9 : 6, big ? 420 : 300); if (big) cam.dim(.3, 800);
  return big ? 1000 : 900;
};

// HIT1: the plain blows that are not a cut - no arc anywhere. Contact at HIT_AT = the plain cut's own, so the number, the camera and the sound stay where they were.
const HIT_AT = 130;
const eachHit = (X, fn) => X.tg.forEach((t, i) => fn(t, i * 60 + HIT_AT, X.dir > 0 ? 1 : -1));
const plainDone = X => { X.hit = HIT_AT; cam.shake(2.5, 160); return 620; };
/** HIT2: a painted strip played once, F1 -> F4 in its own order.  `d` = the moment of the hit = the first ms of F2; F2 pops on it, F3 and F4 cross over from the frame before.
 *  [lead, f2, f3, f4] = how long each frame holds, ms (F1 starts `lead` before the hit). */
const STRIP_MIX = 24;
const strip = (tex, o, d, [lead, f2, f3, f4]) => {
  [[d - lead, lead, 0], [d, f2, 0], [d + f2, f3, STRIP_MIX], [d + f2 + f3, f4, STRIP_MIX]].forEach(([delay, hold, fadeIn], cell) => {
    const last = cell === 3, dur = hold + (last ? 0 : STRIP_MIX);
    spr(tex, { ...o, cell, delay, dur, a:k => Math.min(fadeIn ? Math.min(1, k * dur / fadeIn) : 1, last ? 1 - k * k : Math.min(1, (1 - k) * dur / STRIP_MIX)) });
  });
};
/** a fist or palm (HIT2): the painted burst thrown the way the blow goes, with the ring of pressed air and the speed lines behind it, a puff at the feet.
 *  The burst's cell is 1.28 x the foe's height; its widest painted frame is about one foe tall, so the whole mark stays under the sword's. */
R.punch = X => {
  eachHit(X, (t, d, dir) => {
    const h = t.h, x = t.x - dir * h * .08, y = t.y - h * .06, flip = dir < 0, s = h * 1.28;
    spr('fx-punch-shock', { x:x + dir * h * .02, y, w:h * 1.3, h:h * 1.3, flip, dur:270, delay:d, sx:[.5, 1, 'out'], sy:[.5, 1, 'out'], a:kf([[0, 0], [.07, 1], [.4, .8], [1, 0]]) });
    spr('fx-punch-streaks', { x:k => x + dir * h * (-.26 + .36 * ease.out(k)), y, w:h * 1.1, h:h * .55, flip, dur:270, delay:d - 20, a:kf([[0, 0], [.08, 1], [.6, .95], [1, 0]]) });
    strip('fx-punch-impact', { x, y, w:s, h:s, flip }, d, [45, 90, 90, 140]);
    for (const side of [-1, 1]) spr('fx-club-dust', { x:t.x + side * h * .3, y:t.feet - h * .08, w:h * .6, h:h * .6, dur:520, delay:d, sx:[.4, 1.45, 'out'], sy:[.4, 1.45, 'out'], a:kf([[0, 0], [.15, .75], [1, 0]]) });
    at(d, () => sparks('fx-common-sparks-orange', x, y, 6, { v:[120, 300], s:[8, 16] }));
  });
  return plainDone(X);
};
/** claws or fangs (HIT2): the painted four-stroke rake - jade for Ryujin's own, ember for the rest.  The bright frame is short so the face is soon clear again. */
R.claw = X => {
  const jade = X.opts.sheet === 'foe:boss-ryujin-asia';
  eachHit(X, (t, d, dir) => {
    const h = t.h, s = h * 1.28;
    strip(jade ? 'fx-claw-rake-jade' : 'fx-claw-rake', { x:t.x, y:t.y - h * .08, w:s, h:s, flip:dir < 0 }, d, [45, 90, 60, 150]);
    at(d, () => sparks(jade ? 'fx-common-sparks-green' : 'fx-common-sparks-orange', t.x, t.y, 9, { v:[100, 320], s:[8, 16], g:380 }));
  });
  return plainDone(X);
};
/** a point driven in: a cone along the thrust that comes out of the far side */
R.pierce = X => {
  eachHit(X, (t, d, dir) => {
    const h = t.h, rot = dir > 0 ? 0 : Math.PI;
    spr('fx-spear-pierce-cone', { x:t.x - dir * h * .25, y:t.y, w:h * 1.7, h:h * 1.05, rot, dur:250, delay:d, sx:[.4, 1.1, 'out'], sy:[1, .6, 'out'], a:kf([[0, 0], [.1, 1], [1, 0]]) });
    spr('fx-spear-pierce-cone', { x:t.x + dir * h * .55, y:t.y, w:h * 1.3, h:h * .5, rot, dur:280, delay:d + 40, sx:[.3, 1.2, 'out'], a:kf([[0, 0], [.1, .9], [1, 0]]) });
    spr('fx-punch-shock', { x:t.x - dir * h * .08, y:t.y, w:h * 1.15, h:h * 1.15, flip:dir < 0, dur:250, delay:d, sx:[.35, 1, 'out'], sy:[.35, 1, 'out'], a:kf([[0, 0], [.1, .95], [1, 0]]) });
    spr('fx-common-flash-star-white', { x:t.x, y:t.y, w:h * 1.1, h:h * 1.1, dur:170, delay:d, a:kf([[0, 0], [.2, 1], [1, 0]]) });
    at(d, () => sparks('fx-common-sparks-gold', t.x + dir * h * .2, t.y, 9, { v:[220, 480], s:[9, 18], g:60, arc:dir > 0 ? [-.5, .5] : [Math.PI - .5, Math.PI + .5] }));
  });
  return plainDone(X);
};
/** one hard thing landing (the club family, without the club's earthquake): `m` = its weight */
const thud = (t, x, y, d, m, heavy) => {
  const h = t.h, fy = t.feet - h * .04, ww = h * 1.9 * m;
  spr('fx-club-impact', { x, y, w:h * 1.2 * m, h:h * 1.2 * m, rot:rnd(-.3, .3), dur:240, delay:d, sx:[.4, 1.12, 'out'], sy:[.4, 1.12, 'out'], a:kf([[0, 0], [.1, 1], [1, 0]]) });
  spr('fx-club-shockwave', { x:t.x, y:fy, w:ww, h:ww * .3125, dur:440, delay:d, sx:[.2, 1.3, 'out'], sy:[.2, 1.3, 'out'], a:kf([[0, 0], [.1, heavy ? 1 : .75], [1, 0]]) });
  for (const s of [-1, 1]) spr('fx-club-dust', { x:t.x + s * h * .32 * m, y:fy - h * .06, w:h * .7 * m, h:h * .7 * m, dur:600, delay:d, sx:[.4, 1.45, 'out'], sy:[.4, 1.45, 'out'], a:kf([[0, 0], [.15, .75], [1, 0]]), rot:rnd(-1, 1) });
  at(d, () => { rocks(t.x, fy, heavy ? 7 : 3, h, h * (heavy ? 4.2 : 3)); sparks('fx-common-sparks-gold', x, y, heavy ? 8 : 4, { v:[140, 340], s:[9, 18] }); });
};
R.bash = (X, heavy) => {
  eachHit(X, (t, d) => {
    thud(t, t.x, t.y + t.h * .06, d, heavy ? 1.2 : .85, heavy);
    if (!heavy) return;
    spr('fx-club-crack', { x:t.x, y:t.feet - t.h * .04, w:t.h * 1.6, h:t.h * .5, dur:520, delay:d, sx:[.4, 1, 'out'], a:kf([[0, 0], [.08, 1], [.6, .8], [1, 0]]) });
    spr('fx-common-flash-star-white', { x:t.x, y:t.y, w:t.h * 1.5, h:t.h * 1.5, dur:180, delay:d, a:kf([[0, 0], [.2, 1], [1, 0]]) });
  });
  return plainDone(X);
};
/** Dam's three quick blows (hammer / log), the last one the heaviest, landing where the flurry's last cut landed */
R.bash_multi = X => {
  X.tg.forEach(t => {
    [[-.16, -.12, .65], [.17, .08, .75], [0, 0, 1.1]].forEach(([ox, oy, m], i) => {
      const d = LOG_HITS[i];
      thud(t, t.x + ox * t.h, t.y + oy * t.h, d, m, i === 2);
      spr('fx-punch-shock', { x:t.x + ox * t.h, y:t.y + oy * t.h, w:t.h * 1.05 * m, h:t.h * 1.05 * m, flip:X.dir < 0, dur:190, delay:d, sx:[.45, 1.05, 'out'], sy:[.45, 1.05, 'out'], a:kf([[0, 0], [.1, 1], [1, 0]]) });
      at(d, () => cam.shake(2, 110));
    });
  });
  X.hit = 415; return 900;
};

const fireBlast = (t, size, d, o = {}) => {
  const e = t.h * size;
  spr('fx-fire-explosion', { x:t.x, y:t.y, w:e * 1.6, h:e * 1.6, dur:o.dur || 560, delay:d, sx:[.25, 1.05, 'out'], sy:[.25, 1.05, 'out'], rot:rnd(-.3, .3), a:kf([[0, 0], [.1, 1], [.55, .85], [1, 0]]) });
  spr('fx-common-flash-star-white', { x:t.x, y:t.y, w:e * 1.5, h:e * 1.5, dur:260, delay:d, a:kf([[0, 0], [.15, 1], [1, 0]]) });
  spr('fx-fire-ground-glow', { x:t.x, y:t.feet, w:e * 2.4, h:e * .75, dur:o.dur ? o.dur + 300 : 900, delay:d, a:kf([[0, 0], [.15, 1], [.7, .7], [1, 0]]) });
  const nF = o.flames ?? 3;
  for (let i = 0; i < nF; i++) spr(`fx-fire-flame-${'abc'[i % 3]}`, { x:t.x + (i - (nF - 1) / 2) * e * .38 + rnd(-1, 1) * e * .08, y:t.feet, w:e * .36, h:e * .72, ax:.5, ay:1, dur:o.dur ? o.dur + 200 : 700, delay:d + 40 + i * 35, sy:[.15, 1.15, 'out'], sx:[.7, 1, 'lin'], a:kf([[0, 0], [.15, 1], [.7, .85], [1, 0]]) });
  at(d, () => { sparks('fx-common-sparks-orange', t.x, t.y, o.sparks ?? 12, { v:[160, 460], s:[10, 24], g:300 }); sparks('fx-fire-embers', t.x, t.y, o.embers ?? 8, { v:[80, 300], s:[12, 26], g:-60, life:[600, 1100] });
    for (let i = 0; i < (o.smoke ?? 2); i++) spr('fx-common-smoke-dark', { x:t.x + rnd(-1, 1) * e * .3, y:t.y - e * .1, w:e * .9, h:e * .9, dur:900, delay:rnd(160, 340), sx:[.5, 1.5, 'out'], sy:[.5, 1.5, 'out'], a:kf([[0, 0], [.25, .4], [1, 0]]), rot:rnd(-1, 1) }); });
};
const fireFlight = (X, t, size, d, travel) => {
  const s = X.src, dx = t.x - s.x, dy = (t.y - s.y), ang = Math.atan2(dy, dx), dist = Math.hypot(dx, dy), orb = t.h * size;
  spr('fx-fire-orb', { x:(k => lerp(s.x, t.x, k)), y:(k => lerp(s.y, t.y, k)), w:orb, h:orb, rot:ang, dur:travel, delay:d, a:kf([[0, 0], [.1, 1], [1, 1]]), sx:[.5, 1.1, 'lin'], sy:[.5, 1.1, 'lin'], flip:false });
  const tl = Math.min(dist, orb * 3);
  spr('fx-fire-comet-trail', { x:(k => lerp(s.x, t.x, k) - Math.cos(ang) * tl * .5), y:(k => lerp(s.y, t.y, k) - Math.sin(ang) * tl * .5), w:tl, h:tl / 4 * (orb / (t.h * .8)), rot:ang, dur:travel, delay:d, a:kf([[0, 0], [.1, .95], [1, .95]]) });
  for (let i = 0; i < Math.round(travel / 45); i++) at(d + i * 45, () => { const k = i * 45 / travel; sparks('fx-fire-embers', lerp(s.x, t.x, k), lerp(s.y, t.y, k), 1, { v:[20, 90], s:[10, 18], g:60, spread:orb * .2, life:[300, 500] }); });
};
/** T2 (17 Dec 2569): the anime fireball (owner pick "style 2"): charge in the hand -> release flash -> fast comet with a flame tail -> impact frame (dark + flash) -> fire clouds that cool
 *  from yellow to red + sparks -> a little thin smoke.  Every shape is a soft sprite (fx-fire2-*), nothing thin or hard-edged is drawn at run time.
 *  Size is relative to the bodies on stage: the ball is about one target-height wide (old one: .6), the blast about two.  Same timeline for every tier; only size and weight change.
 *  fireFlight / fireBlast above are left as they were: the copperInferno ultimate and the Plerng flame charge still use them. */
const ballOf = (X, t, tier, d) => {
  const key = `fire_${tier}`, CH = FIRE_CHARGE_MS, FL = FIRE_FLIGHT_MS[key], IMP = CH + FL, M = tier === 'l' ? 1.7 : tier === 'm' ? 1.45 : 1.25;
  // T2b: with Yama's drawn cast (X.opts.palm, from the sheet's json: palm of frame 2 / frame 3 in body heights from the feet) the charge sits on the open palm and the ball leaves the pushed-out palm; without it the old estimate in front of the body
  const s = X.src, pc = X.opts.palm, at2 = p => ({ x:s.x + p.dx * s.h, y:s.feet + p.dy * s.h });   // s is already in canvas px (FXO1: body() gives the stage origin back for every effect)
  const rel = pc ? at2(pc.release) : null, chg = pc ? at2(pc.charge) : null;
  const hx = rel ? rel.x : s.x + X.dir * s.w * .4, hy = rel ? rel.y : s.y - s.h * .12, cx = chg ? chg.x : hx, cy = chg ? chg.y : hy, u = Math.max(t.h, s.h * .9) * M, q = u * .4 / 100;   // q: one "sample pixel" - the ball head is 250 q wide = u
  const lite = E.reduce ? .4 : E.res < .85 ? .6 : 1, N = n => Math.max(1, Math.round(n * lite));
  const ang = Math.atan2(t.y - hy, t.x - hx), arc = u * .1 / M * 1.2;
  const pos = k => { const e = clamp(k) ** 1.55; return { x:lerp(hx, t.x, e), y:lerp(hy, t.y, e) - Math.sin(Math.PI * clamp(k)) * arc }; };
  const dirx = X.dir, T = d + CH, hold = E.reduce ? 0 : 1;
  // ---- charge: three rings shrink onto the hand, a growing glow, sparks sucked in
  for (let i = 0; i < 3; i++) spr(i ? 'fx-fire2-ring-orange' : 'fx-fire2-ring-gold', { x:cx, y:cy, w:300 * q, h:300 * q, dur:CH * .72, delay:d + i * CH * .21, sx:[1, 56 / 300, 'in'], sy:[1, 56 / 300, 'in'], a:kf([[0, 0], [.5, .95], [1, 0]]) });
  for (const [tex, mul, a0, a1] of [['fx-fire2-glow-orange', 2.1, .1, .5], ['fx-fire2-glow-gold', 1.2, .1, .8], ['fx-fire2-glow-white', .5, 0, .75]])
    spr(tex, { x:cx, y:cy, w:112 * mul * q, h:112 * mul * q, dur:CH, delay:d, sx:k => (28 + 84 * ease.out(k)) / 112 * (1 + .08 * Math.sin(k * CH * .05)), sy:k => (28 + 84 * ease.out(k)) / 112 * (1 + .08 * Math.sin(k * CH * .05)), a:k => lerp(a0, a1, k) });
  at(d, () => {
    for (let i = 0; i < N(18); i++) {
      const a = rnd(0, TAU), r0 = rnd(110, 300) * q, life = rnd(110, 200);
      emit({ tex:'fx-common-sparks-gold', cell:i % 4, x:cx + Math.cos(a) * r0, y:cy + Math.sin(a) * r0, vx:-Math.cos(a) * r0 * 1000 / life, vy:-Math.sin(a) * r0 * 1000 / life, s0:9, s1:22, life, delay:rnd(0, CH - 110), env:'pop', rot:a, a:1 });
    }
  });
  // ---- release: a flash and a ring leave the hand
  spr('fx-fire2-glow-white', { x:hx, y:hy, w:370 * .55 * q, h:370 * .55 * q, dur:150, delay:T - 6, sx:[130 / 370, 1, 'out'], sy:[130 / 370, 1, 'out'], a:k => .8 * (1 - k) });
  spr('fx-fire2-glow-orange', { x:hx, y:hy, w:370 * 1.3 * q, h:370 * 1.3 * q, dur:150, delay:T - 6, sx:[130 / 370, 1, 'out'], sy:[130 / 370, 1, 'out'], a:k => .55 * (1 - k) });
  spr('fx-fire2-ring-gold', { x:hx, y:hy, w:370 * q, h:370 * q, dur:220, delay:T - 6, sx:[90 / 370, 1, 'out'], sy:[90 / 370, 1, 'out'], a:k => .9 * (1 - k) });
  // ---- flight: flame tail (3 frames swapped every 38 ms), ball head, a few cooling puffs
  const SL = 38, nS = Math.ceil(FL / SL), tr = ['fx-fire2-streak-a', 'fx-fire2-streak-b', 'fx-fire2-streak-c'];
  const tailLen = g => { const p = pos(g), trav = Math.hypot(p.x - hx, p.y - hy); return Math.min(620 * q * clamp(g * FL / 60), trav * 1.05 + 30 * q); };
  for (let f = 0; f < nS; f++) for (const [layer, a, wk, hk, ax] of [[0, .95, 1.04, 170, .96], [1, .5, .84, 129, .952]]) {
    const gk = k => (f * SL + k * SL) / FL, at0 = d + CH + f * SL;
    spr(tr[(f + layer) % 3], { x:k => pos(gk(k)).x + Math.cos(ang) * 30 * q, y:k => pos(gk(k)).y + Math.sin(ang) * 30 * q, w:k => Math.max(2, tailLen(gk(k)) * wk), h:hk * q, ax, ay:.5, rot:ang, dur:Math.min(SL, FL - f * SL) + 6, delay:at0, a });
  }
  const head = (tex, mul, a, extra = {}) => spr(tex, { x:k => pos(k).x, y:k => pos(k).y, w:100 * mul * q, h:100 * mul * q, dur:FL + 6, delay:d + CH, a, ...extra });
  head('fx-fire2-glow-red', 2.6, .55);
  const pulse = k => 1 + .07 * Math.sin(k * FL * .09);
  head('fx-fire2-puff-hot', 2.5, .95, { cell:0, rot:k => k * FL * .012, sx:pulse, sy:pulse });
  head('fx-fire2-puff-hot', 1.7, .8, { cell:1, rot:k => -k * FL * .016, sx:pulse, sy:pulse });
  head('fx-fire2-glow-gold', .95, .6); head('fx-fire2-glow-white', .4, .75);
  at(d, () => {
    for (let i = 0, n = N(Math.round(FL / 14)); i < n; i++) {
      const g = i / n, p0 = pos(g), life = rnd(230, 350), sz = (84 * .8 + 30) * q * rnd(.7, 1.3);
      emit({ tex:'fx-fire2-puff-warm', cell:i % 2, x:p0.x, y:p0.y, vx:-dirx * 46 * q * 1000 / life, vy:-rnd(46, 82) * q * 1000 / life, s0:sz, s1:sz * .35, life, delay:CH + g * FL, a:.32, rot:rnd(0, TAU), vr:rnd(-2, 2) });
    }
  });
  // ---- impact
  const X0 = t.x, Y0 = t.y, TI = d + IMP;
  // BL3: follow the actual tier and caster size, just beyond the 790q impact ring.
  if (E.stage?._battleLight) t.lightRadius = 430 * q;
  spr('fx-fire2-glow-white', { x:X0, y:Y0, w:540 * q, h:540 * q, dur:200, delay:TI, sx:[160 / 540, 1, 'out'], sy:[160 / 540, 1, 'out'], a:k => .75 * (1 - k) ** 1.4 });
  spr('fx-fire2-ring-gold', { x:X0, y:Y0, w:630 * q, h:630 * q, dur:380, delay:TI, sx:[110 / 630, 1, 'out'], sy:[110 / 630, 1, 'out'], a:k => .65 * (1 - k) ** 1.2 });
  spr('fx-fire2-ring-orange', { x:X0, y:Y0, w:790 * q, h:790 * q, dur:440, delay:TI + 30, sx:[90 / 790, 1, 'out'], sy:[90 / 790, 1, 'out'], a:k => .6 * (1 - k) ** 1.1 });
  const burst = (x0, y0, sz, t0, life, rot0, rv, cell, dx, dy) => {
    const frame = (tex, a) => spr(tex, { x:k => x0 + dx * ease.out(k), y:k => y0 + dy * ease.out(k) - 40 * q * k, w:k => sz * (.35 + .8 * ease.out(k)), h:k => sz * (.35 + .8 * ease.out(k)), rot:k => rot0 + rv * k, cell, dur:life, delay:t0, a });
    frame('fx-fire2-puff-cool', k => clamp((k - .35) * 1.7) * (1 - clamp((k - .7) / .3)) * .9);
    frame('fx-fire2-puff-warm', k => clamp(1 - Math.abs(k - .42) * 2.6) * .95);
    frame('fx-fire2-puff-hot', k => clamp(1 - k * 2.3));
  };
  burst(X0, Y0, 560 * q, TI, 480, rnd(0, TAU), .5, 0, 0, 0);
  for (let i = 0, n = N(7); i < n; i++) { const a = rnd(0, TAU), r = rnd(90, 250) * q; burst(X0, Y0, rnd(260, 410) * q, TI + rnd(10, 60), rnd(340, 510), rnd(0, TAU), rnd(-.8, .8), (i + 1) % 2, Math.cos(a) * r, Math.sin(a) * r * .75); }
  // the big fireball (bigFire / high damage) keeps the light rays the old one had, so its blast is never smaller than before
  if (tier === 'l') spr('fx-common-ray-burst-gold', { x:X0, y:Y0, w:X.U * 1.3, h:X.U * 1.3, dur:520, delay:TI, rot:rnd(0, 1), sx:[.3, 1, 'out'], sy:[.3, 1, 'out'], a:kf([[0, 0], [.1, .7], [1, 0]]) });
  spr('fx-fire2-glow-orange', { x:t.x, y:t.feet, w:600 * q, h:170 * q, dur:740, delay:TI, a:k => .8 * (1 - k) ** 1.2 });
  spr('fx-fire2-glow-gold', { x:t.x, y:t.feet, w:340 * q, h:90 * q, dur:740, delay:TI, a:k => .7 * (1 - k) ** 1.6 });
  at(d + IMP, () => {
    sparks('fx-common-sparks-gold', X0, Y0, N(30), { v:[420 * q * 1.3, 1320 * q * 1.3], s:[10, 22], g:420 * q * 2, drag:3.2, life:[300, 640] });
    sparks('fx-fire-embers', X0, Y0, N(8), { v:[60, 220], s:[12, 24], g:-60, life:[500, 900] });
  });
  // thin smoke: few, pale and high, so the body of the target is never hidden behind it
  for (let i = 0, n = N(3); i < n; i++) { const sz = rnd(200, 330) * q, sw = k => sz * (.55 + .7 * ease.out(k)); spr('fx-common-smoke-dark', { x:X0 + rnd(-1, 1) * 90 * q, y:k => Y0 - u * .25 - ease.out(k) * 190 * q, w:sw, h:sw, dur:rnd(380, 490), delay:TI + 90 + i * 40, rot:rnd(-1, 1), a:kf([[0, 0], [.35, .2], [1, 0]]) }); }
  // impact frame: the world darkens for ~4 frames while the hit flashes; a faint flash as the ball leaves the hand
  if (hold) {
    add({ kind:'rect', color:'#0c0610', blend:'source-over', dur:96, delay:TI, a:k => .36 * (1 - k * k) });
    add({ kind:'rect', color:'#fff1d4', dur:120, delay:TI, a:k => .2 * (1 - k) ** 1.5 });
    add({ kind:'rect', color:'#fff3d6', dur:78, delay:T - 8, a:k => .12 * (1 - k) });
  }
  return { IMP, end:IMP + 760 };
};
R.fire = (X, tier) => {
  const key = `fire_${tier}`, hitAt = FIRE_CHARGE_MS + FIRE_FLIGHT_MS[key];
  let end = hitAt;
  X.tg.forEach((t, i) => { end = Math.max(end, ballOf(X, t, tier, i * 40).end + i * 40); });
  if (tier === 'l') cam.flash('rgb(255,215,140)', .45, 380, hitAt - 10);
  X.hit = hitAt;
  at(hitAt, () => cam.shake(tier === 'l' ? 12 : tier === 'm' ? 7 : 3.5, tier === 'l' ? 560 : tier === 'm' ? 380 : 220));
  if (tier !== 's') cam.dim(tier === 'l' ? .55 : .3, hitAt + 700);
  return end;
};

// BA6 + FX2 (owner 2 Jan, "a much bigger explosion"). The dash has already made contact. The fireball itself is drawn BEHIND the foe by
// charge-fx.js (every figure stands in front of it); here, on top, go only the things that do not hide anyone: a short flash at the point of
// contact, two thin shock rings, sparks, embers and flames thrown outward. The number is drawn above all of it.
export const CHARGE_FLASH_MS = 130, CHARGE_BURST_MS = 620;
R.fire_charge = X => {
  const dir = X.dir || 1;
  for (const t of X.tg) {
    const S = clamp(t.h * 2.25, X.src.h * 2, Math.max(E.h, X.src.h * 2)), near = dir > 0 ? t.l : t.r;
    if (E.reduce) { spr('fx-common-ring-gold', { x:t.x, y:t.feet, w:S * 1.1, h:S * .34, dur:CHARGE_BURST_MS, a:kf([[0, 0], [.15, .6], [.8, .6], [1, 0]]) }); continue; }
    spr('fx-common-flash-star-white', { x:near, y:t.y, w:S * .55, h:S * .55, dur:CHARGE_FLASH_MS, a:k => 1 - k * k, sx:[.35, 1, 'out'], sy:[.35, 1, 'out'] });
    spr('fx-common-ring-gold', { x:t.x, y:t.feet, w:S * 1.45, h:S * .45, dur:440, a:kf([[0, 0], [.08, 1], [.5, .7], [1, 0]]), sx:[.15, 1, 'out'], sy:[.15, 1, 'out'] });
    spr('fx-common-ring-gold', { x:t.x, y:t.y, w:S, h:S, dur:330, delay:30, a:k => .8 * (1 - k) ** 1.4, sx:[.2, 1.18, 'out'], sy:[.2, 1.18, 'out'] });
    sparks('fx-common-sparks-gold', t.x, t.y, 24, { v:[S * 1.1, S * 3.2], s:[S * .05, S * .1], g:S * 1.2, drag:3, life:[280, 600] });
    sparks('fx-common-sparks-orange', t.x, t.y, 14, { v:[S * .6, S * 2], s:[S * .05, S * .09], g:S * .8, drag:2.4, life:[340, 620] });
    sparks('fx-fire-embers', t.x, t.y, 12, { v:[S * .25, S * .9], s:[S * .05, S * .1], g:-S * .15, life:[400, 620] });
    for (let i = 0; i < 12; i++) {   // tongues of flame flung outward, each pointing the way it goes
      const a = i / 12 * TAU + .15, v = S * rnd(.8, 1.5);
      emit({ tex:'fx-fire-flame-b', x:t.x + Math.cos(a) * S * .24, y:t.y + Math.sin(a) * S * .2, vx:Math.cos(a) * v, vy:Math.sin(a) * v * .7,
        drag:3, ay:-S * .2, s0:S * .3, s1:S * .08, life:rnd(240, 440), a:.8, rot:Math.atan2(Math.sin(a) * .7, Math.cos(a)) + Math.PI / 2, vr:0 });
    }
  }
  X.hit = 0;
  cam.shake(9, 320);
  return CHARGE_BURST_MS;
};

// Existing transparent textures supply the shard/spiral/blade; no generic fire fallback.
function elementalCast(X, action, travel = 220) {
  const visual = powerVisual(action), s = X.src;
  if (!visual?.hand) return;
  const x = s.x + X.dir * s.w * .4, y = s.y - s.h * .12;
  spr(visual.hand, { x, y, w:s.h * .85, h:s.h * .85, dur:180,
    a:kf([[0,0],[.25,.95],[1,0]]), sx:[.3,1,'out'], sy:[.3,1,'out'] });
  if (!['ice','hypno'].includes(action)) return; // These recipes already fly.
  X.tg.forEach((t,i) => {
    const angle = Math.atan2(t.y-y,t.x-x);
    spr(visual.projectile, { x:k=>lerp(x,t.x,k), y:k=>lerp(y,t.y,k),
      w:t.h * .65, h:t.h * (action === 'ice' ? 1.3 : .65),
      rot:action === 'ice' ? angle + Math.PI/2 : k=>k*6,
      dur:travel, delay:i*40, a:kf([[0,0],[.12,1],[1,1]]) });
  });
}

R.ice = X => {
  elementalCast(X, 'ice');
  X.tg.forEach((t, i) => {
    const d = 220 + i * 80, ch = t.h;
    // FX1: the TsubuNova crystal cluster grows from the foe's feet and shatters; it is the cluster (the procedural one stays only while the sheet is not loaded)
    const iceFlip = flipbook('fx-tn-icecrystal', { x:t.x, y:t.feet + ch * .12, w:ch * 2.4, h:ch * 2.4, ay:.76, dur:1100, delay:Math.max(0, d - 220), still:.55, a:kf([[0, 0], [.1, .9], [.85, .9], [1, 0]]) });
    if (!iceFlip) spr('fx-ice-crystal-cluster', { x:t.x, y:t.feet + ch * .05, w:ch * 2.0, h:ch * 2.0 * 0.7, ax:.5, ay:1, dur:860, delay:d + 40, sy:kf([[0, .05], [.22, 1.06], [.3, 1], [1, 1]]), a:kf([[0, 0], [.04, 1], [.78, 1], [1, 0]]) });
    spr('fx-ice-frost-ground', { x:t.x, y:t.feet, w:ch * 3.2, h:ch * 1, dur:900, delay:d, a:kf([[0, 0], [.12, 1], [.75, .8], [1, 0]]), sx:[.3, 1, 'out'], sy:[.3, 1, 'out'] });
    spr('fx-ice-glow-core', { x:t.x, y:t.y, w:ch * 2.4, h:ch * 2.4, dur:880, delay:d + 60, a:kf([[0, 0], [.2, iceFlip ? .3 : .9], [.7, iceFlip ? .25 : .7], [1, 0]]), sx:[.4, 1, 'out'], sy:[.4, 1, 'out'] });
    const kinds = ['a', 'b', 'c'];
    for (let n = 0; n < (iceFlip ? 0 : 5); n++) {   // the five tall procedural crystals only fill in while the TsubuNova cluster is not loaded
      const ox = (n - 2) * t.w * .38 + rnd(-1, 1) * t.w * .08, hh = ch * rnd(1.0, 1.7), ww = hh * .5;
      spr(`fx-ice-crystal-${kinds[n % 3]}`, { x:t.x + ox, y:t.feet + ch * .03 * (n % 2), w:ww, h:hh, ax:.5, ay:1, dur:820, delay:d + n * 35, sy:kf([[0, .05], [.2, 1.08], [.3, 1], [1, 1]]), sx:kf([[0, .6], [.3, 1], [1, 1]]), a:kf([[0, 0], [.05, 1], [.78, 1], [1, 0]]) });
    }
    at(d + 690, () => { for (let n = 0; n < 12; n++) emit({ tex:'fx-ice-shards', cell:n % 4, x:t.x + rnd(-1, 1) * t.w * .8, y:t.feet - rnd(.1, 1) * ch, vx:rnd(-1, 1) * ch * 2, vy:-rnd(.3, 1.3) * ch * 2, ay:1700, s0:rnd(.18, .36) * ch, s1:rnd(.1, .2) * ch, life:rnd(500, 800), vr:rnd(-8, 8) });
      sparks('fx-common-sparks-blue', t.x, t.y, 12, { v:[140, 380], s:[10, 24], g:120 }); });
    spr('fx-common-ring-blue', { x:t.x, y:t.feet, w:ch * 3.6, h:ch * 1.1, dur:520, delay:d + 40, a:kf([[0, 0], [.12, 1], [1, 0]]), sx:[.2, 1, 'out'], sy:[.2, 1, 'out'] });
    spr('fx-common-flash-star-white', { x:t.x, y:t.y, w:ch * 1.8, h:ch * 1.8, dur:280, delay:d + 120, a:kf([[0, 0], [.2, iceFlip ? .45 : .9], [1, 0]]) });
    at(d, () => { for (let n = 0; n < 8; n++) emit({ tex:'fx-common-sparks-blue', cell:1, x:t.x + rnd(-1.4, 1.4) * ch, y:t.y - ch * rnd(.8, 1.6), vx:rnd(-20, 20), vy:rnd(40, 110), s0:rnd(8, 16), s1:6, life:rnd(700, 1100), a:.9, env:'pop', delay:rnd(0, 400) }); });
  });
  cam.flash('rgb(170,215,255)', .45, 340, 30);
  X.hit = 250; at(60, () => cam.shake(5, 320)); cam.dim(.4, 1200);
  return 1300;
};

R.wind = X => {
  elementalCast(X, 'windFan');
  const s = X.src;
  X.tg.forEach((t, i) => {
    const d = i * 60;
    for (let b = 0; b < 3; b++) {
      const yy = lerp(s.y, t.y, .5) + (b - 1) * t.h * .35, dist = Math.abs(t.x - s.x), w = t.h * 1.8, rot = (X.dir > 0 ? 0 : Math.PI) + (b - 1) * .12;
      spr('fx-wind-blade', { x:k => lerp(s.x, t.x, k), y:k => lerp(lerp(s.y, t.y, .3), yy, k), w, h:w / 4, rot, dur:260 + b * 40, delay:d + b * 70, a:kf([[0, 0], [.12, 1], [.75, .9], [1, 0]]), flip:false });
      void dist;
    }
    spr('fx-wind-vortex', { x:t.x, y:t.y, w:t.h * 2.2, h:t.h * 2.2, rot:k => k * 7, dur:760, delay:d + 220, a:kf([[0, 0], [.18, .95], [.7, .8], [1, 0]]), sx:[.4, 1.1, 'out'], sy:[.4, 1.1, 'out'] });
    spr('fx-wind-column', { x:t.x, y:t.feet, w:t.h * 1.3, h:t.h * 2.6, ax:.5, ay:1, dur:760, delay:d + 240, sy:[.2, 1, 'out'], a:kf([[0, 0], [.2, .9], [.75, .7], [1, 0]]), rot:k => Math.sin(k * 12) * .06 });
    at(d + 220, () => {
      for (let n = 0; n < 12; n++) { const a = rnd(0, TAU); emit({ tex:'fx-wind-leaves', cell:n % 4, x:t.x + Math.cos(a) * t.h * .5, y:t.y + Math.sin(a) * t.h * .5, vx:Math.cos(a + 1.5) * t.h * 2.2, vy:Math.sin(a + 1.5) * t.h * 1.4 - t.h, ax:Math.cos(a) * -t.h * 1.5, ay:-t.h * .6, drag:.8, s0:t.h * rnd(.2, .34), s1:t.h * .15, life:rnd(600, 950), vr:rnd(-9, 9), a:1, delay:rnd(0, 200) }); }
      for (let n = 0; n < 10; n++) { const a = rnd(0, TAU); emit({ tex:'fx-wind-streaks', cell:n % 4, x:t.x + Math.cos(a) * t.h * .6, y:t.y + Math.sin(a) * t.h * .5, vx:Math.cos(a + 1.57) * t.h * 4, vy:Math.sin(a + 1.57) * t.h * 3, rot:a + 1.57, s0:t.h * .9, s1:t.h * .5, life:rnd(300, 520), a:.9 }); }
    });
    spr('fx-common-flash-star-white', { x:t.x, y:t.y, w:t.h * 1.1, h:t.h * 1.1, dur:220, delay:d + 230, a:kf([[0, 0], [.2, .8], [1, 0]]) });
  });
  X.hit = 300; cam.shake(2.5, 600); cam.dim(.25, 1000);
  return 1100;
};

R.hypno = X => {
  elementalCast(X, 'hypno');
  X.tg.forEach((t, i) => {
    const d = i * 90, ch = t.h;
    // HY1: TsubuNova #68 (pink-violet rings that turn round a glowing centre): one turning disc on the floor under the target + one ring ball hovering ABOVE the head. They replace the old floor circle, the tall ribbon column and the
    // spiral over the body (those washed the figure out for ~800 ms; the ring ball sits above the head, not on it). Sheet not loaded yet = the old look, as every flipbook does.
    const rings = flipbook('fx-tn-hypno', { x:t.x, y:t.feet - ch * .05, w:ch * 3.2, h:ch * 3.2, ay:.5, sq:.36, rot:k => k * 3, dur:1400, delay:d, still:.4, a:kf([[0, 0], [.12, .8], [.8, .8], [1, 0]]) });
    if (rings) flipbook('fx-tn-hypno', { x:t.x, y:t.top - ch * .32, w:ch * 1.4, h:ch * 1.4, ay:.5, dur:1400, delay:d, still:.4, a:kf([[0, 0], [.12, .95], [.8, .95], [1, 0]]) });
    if (!rings) {
      spr('fx-hypno-circle', { x:t.x, y:t.feet - ch * .02, w:ch * 3, h:ch * 3, rot:k => k * 5, dur:1250, delay:d, a:kf([[0, 0], [.14, 1], [.8, .9], [1, 0]]), sx:kf([[0, .3], [.25, 1], [1, 1.05]]), sy:kf([[0, .3], [.25, 1], [1, 1.05]]), sq:kf([[0, .2], [.25, .34], [1, .36]]) });
      spr('fx-common-ring-violet', { x:t.x, y:t.feet, w:ch * 3.4, h:ch * 3.4, dur:620, delay:d + 100, a:kf([[0, 0], [.12, 1], [1, 0]]), sx:[.2, 1, 'out'], sy:kf([[0, .06], [1, .32]]) });
      spr('fx-hypno-ribbons', { x:t.x, y:t.feet, w:ch * 1.5, h:ch * 3, ax:.5, ay:1, dur:1050, delay:d + 160, sy:[.1, 1, 'out'], a:kf([[0, 0], [.2, 1], [.75, .85], [1, 0]]) });
      spr('fx-hypno-spiral', { x:t.x, y:t.y, w:ch * 1.7, h:ch * 1.7, rot:k => -k * 9, dur:1000, delay:d + 220, a:kf([[0, 0], [.2, .85], [.75, .7], [1, 0]]), sx:[.4, 1, 'out'], sy:[.4, 1, 'out'] });
    }
    spr('fx-hypno-eye', { x:t.x, y:t.top - ch * .1, w:ch * 1.1, h:ch * 1.1, dur:520, delay:d + 330, a:kf([[0, 0], [.2, 1], [1, 0]]), sx:[.5, 1.1, 'out'], sy:[.5, 1.1, 'out'] });
    at(d + 200, () => { for (let n = 0; n < 16; n++) emit({ tex:'fx-common-sparks-violet', cell:n % 4, x:t.x + rnd(-1, 1) * ch * 1.1, y:t.feet - rnd(0, .3) * ch, vx:rnd(-30, 30), vy:-rnd(60, 200), s0:rnd(10, 22), s1:4, life:rnd(700, 1200), a:1, env:'pop', sway:rnd(6, 16), delay:rnd(0, 500) }); });
  });
  cam.flash('rgb(190,110,255)', .3, 420, 140);
  X.hit = 500; cam.dim(.5, 1500);
  return 1500;
};

R.spear = X => {
  elementalCast(X, 'valkyrieSpear');
  const s = X.src;
  for (let n = 0; n < 6; n++) emit({ tex:'fx-spear-feathers', cell:n % 4, x:s.x, y:s.y, vx:-X.dir * rnd(40, 160), vy:rnd(-120, 40), ay:140, drag:1, s0:s.h * .5, s1:s.h * .35, life:rnd(500, 800), vr:rnd(-3, 3), a:1, delay:rnd(0, 140) });
  spr('fx-common-flash-star-white', { x:s.x + X.dir * s.w * .4, y:s.y, w:s.h * 1.3, h:s.h * 1.3, dur:240, a:kf([[0, 0], [.4, 1], [1, 0]]) });
  X.tg.forEach((t, i) => {
    const d = 230 + i * 60, dx = t.x - s.x, dy = t.y - s.y, ang = Math.atan2(dy, dx), dist = Math.hypot(dx, dy), L = Math.max(dist * 1.15, t.h * 3);
    spr('fx-spear-lance', { x:k => lerp(s.x, t.x, k) - Math.cos(ang) * L * (.5 - k * .15), y:k => lerp(s.y, t.y, k) - Math.sin(ang) * L * (.5 - k * .15), w:L, h:L * 96 / 768 * 1.2, rot:ang, dur:170, delay:d, a:kf([[0, 0], [.1, 1], [1, 1]]) });
    spr('fx-spear-lance', { x:t.x - Math.cos(ang) * L * .36, y:t.y - Math.sin(ang) * L * .36, w:L, h:L * 96 / 768 * 1.1, rot:ang, dur:360, delay:d + 170, a:kf([[0, 1], [.35, .9], [1, 0]]), sy:kf([[0, 1], [1, .2]]) });
    spr('fx-spear-pierce-cone', { x:t.x + Math.cos(ang) * t.h * .5, y:t.y + Math.sin(ang) * t.h * .5, w:t.h * 2.2, h:t.h * 2.2, rot:ang, dur:420, delay:d + 160, ax:.3, a:kf([[0, 0], [.1, 1], [1, 0]]), sx:[.4, 1.1, 'out'], sy:[.5, 1, 'out'] });
    spr('fx-common-ring-gold', { x:t.x, y:t.y, w:t.h * 2.4, h:t.h * 2.4, dur:480, delay:d + 170, a:kf([[0, 0], [.1, 1], [1, 0]]), sx:[.1, .55, 'out'], sy:[.1, 1, 'out'], rot:ang });
    spr('fx-common-flash-star-white', { x:t.x, y:t.y, w:t.h * 2, h:t.h * 2, dur:300, delay:d + 165, a:kf([[0, 0], [.15, 1], [1, 0]]) });
    spr('fx-common-ray-burst-gold', { x:t.x, y:t.y, w:t.h * 3.2, h:t.h * 3.2, dur:520, delay:d + 170, a:kf([[0, 0], [.1, .9], [1, 0]]), sx:[.3, 1, 'out'], sy:[.3, 1, 'out'], rot:rnd(0, 1) });
    at(d + 165, () => { sparks('fx-common-sparks-gold', t.x, t.y, 16, { v:[160, 500], s:[12, 26], g:100 }); for (let n = 0; n < 6; n++) emit({ tex:'fx-spear-feathers', cell:n % 4, x:t.x, y:t.y, vx:Math.cos(ang) * rnd(100, 300) + rnd(-80, 80), vy:Math.sin(ang) * rnd(100, 300) + rnd(-120, 40), ay:260, drag:1.2, s0:t.h * .55, s1:t.h * .3, life:rnd(600, 900), vr:rnd(-4, 4) }); cam.shake(8, 360); });
  });
  X.hit = 400; cam.dim(.4, 1000);
  return 1000;
};

R.heal = X => {
  const mp = !!X.opts.mp, ring = mp ? 'fx-common-ring-blue' : 'fx-common-ring-green', aura = mp ? 'fx-heal-aura-blue' : 'fx-heal-aura-green', floor = mp ? 'fx-heal-ring-floor-blue' : 'fx-heal-ring-floor', sp = mp ? 'fx-common-sparks-blue' : 'fx-common-sparks-green';
  const all = X.tg;
  all.forEach((t, i) => {
    const d = i * 70, ch = t.h;
    // FX1: Boon's lotus (crew:boon / lotusSanctuary) blooms around the one who is healed - the TsubuNova lotus replaces the small flat flower; any other heal (tea, food ...) keeps it
    const lotus = X.opts.lotus && !mp && flipbook('fx-tn-lotus', { x:t.x, y:t.feet, w:ch * 3, h:ch * 3, ay:.7, dur:1250, delay:d, still:.4, a:kf([[0, 0], [.15, 1], [.75, 1], [1, 0]]) });
    if (!lotus) spr('fx-heal-flower', { x:t.x, y:t.top - ch * .15, w:ch * 1.1, h:ch * 1.1, rot:k => k * 2, dur:900, delay:d + 120, a:kf([[0, 0], [.2, 1], [.7, .9], [1, 0]]), sx:[.4, 1, 'out'], sy:[.4, 1, 'out'] });
    if (!lotus) spr(aura, { x:t.x, y:t.y, w:ch * 3, h:ch * 3, dur:1000, delay:d, a:kf([[0, 0], [.25, .95], [.7, .6], [1, 0]]), sx:[.5, 1.15, 'out'], sy:[.5, 1.15, 'out'] });
    spr(floor, { x:t.x, y:t.feet, w:ch * 3.8, h:ch * 1.2, dur:800, delay:d, a:kf([[0, 0], [.15, 1], [.8, .7], [1, 0]]), sx:[.3, 1.1, 'out'], sy:[.3, 1.1, 'out'] });
    spr(floor, { x:t.x, y:t.feet, w:ch * 3.8, h:ch * 1.2, dur:700, delay:d + 200, a:kf([[0, 0], [.15, .8], [1, 0]]), sx:[.2, 1.4, 'out'], sy:[.2, 1.4, 'out'] });
    at(d + 80, () => {
      for (let n = 0; n < 16; n++) emit({ tex:n % 3 ? sp : 'fx-heal-petals', cell:n % 4, x:t.x + rnd(-1, 1) * t.w * .8, y:t.feet - rnd(0, .4) * ch, vx:rnd(-15, 15), vy:-rnd(70, 200), s0:rnd(14, 28), s1:6, life:rnd(700, 1200), a:1, env:'pop', sway:rnd(5, 14), delay:rnd(0, 500) });
    });
  });
  if (all.length > 1) {   // a ring of light around the whole team
    const l = Math.min(...all.map(t => t.l)), r = Math.max(...all.map(t => t.r)), top = Math.min(...all.map(t => t.top)), fe = Math.max(...all.map(t => t.feet)), w = (r - l) * 1.15 + 40, cx = (l + r) / 2;
    spr(ring, { x:cx, y:(top + fe) / 2, w, h:w, dur:900, delay:60, a:kf([[0, 0], [.2, 1], [1, 0]]), sx:[.3, 1, 'out'], sy:[.2, Math.max(.35, (fe - top) / w * 1.2), 'out'] });
  } else {
    const t = all[0]; if (t) spr(ring, { x:t.x, y:t.y, w:t.h * 3.4, h:t.h * 3.4, dur:700, delay:40, a:kf([[0, 0], [.2, 1], [1, 0]]), sx:[.2, 1, 'out'], sy:[.2, 1, 'out'] });
  }
  cam.dim(.18, 1000);
  return 1300;
};

/** FX1: the general guard stance ('defend'): the same hexagon bubble closes round the one who guards. Nothing here changes what defend does. */
R.shield = X => {
  X.hit = 0;
  X.tg.forEach((t, i) => {
    // the guarding figure steps back into line while the stance plays: the bubble follows where it stands each frame (opts.follow = () => rect | null), size and place read in `w` first
    const cur = { x:t.x, y:t.y, h:t.h };
    let lastRead = -1e9;
    const read = () => { const tn = now(); if (tn - lastRead < 48) return; lastRead = tn; const f = X.opts.follow?.(), r = f && worldRect(f); if (r && r.r > r.l && r.b > r.t) { cur.x = (r.l + r.r) / 2; cur.y = (r.t + r.b) / 2; cur.h = r.b - r.t; } };
    flipbook('fx-tn-hexshield', { x:() => cur.x, y:() => cur.y, w:() => { read(); return cur.h * 1.9; }, h:() => cur.h * 1.9, ay:.52, dur:700, delay:i * 60, still:.3, a:kf([[0, 0], [.14, .85], [.75, .85], [1, 0]]) });
  });
  return 760;
};

R.rage = X => {
  const s = X.src;
  spr('fx-aura-rage', { x:s.x, y:s.feet, w:s.h * 1.7, h:s.h * 2.3, ax:.5, ay:1, dur:1000, a:kf([[0, 0], [.25, 1], [.7, .8], [1, 0]]), sy:[.4, 1.05, 'out'] });
  for (let i = 0; i < 5; i++) spr(`fx-fire-flame-${'abc'[i % 3]}`, { x:s.x + (i - 2) * s.w * .3, y:s.feet, w:s.h * .5, h:s.h * 1.1, ax:.5, ay:1, dur:780, delay:i * 55, sy:[.2, 1, 'out'], a:kf([[0, 0], [.2, 1], [.7, .8], [1, 0]]) });
  spr('fx-common-ring-gold', { x:s.x, y:s.feet, w:s.h * 3, h:s.h * 1.05, dur:620, a:kf([[0, 0], [.15, 1], [1, 0]]), sx:[.2, 1, 'out'], sy:[.2, 1, 'out'] });
  at(0, () => { sparks('fx-common-sparks-orange', s.x, s.y, 14, { v:[100, 300], s:[10, 22] }); sparks('fx-fire-embers', s.x, s.feet, 8, { v:[40, 160], arc:[-2.6, -.5], g:-120, life:[700, 1100] }); cam.shake(4, 420); });
  cam.dim(.25, 900);
  return 1100;
};

R.clock = X => {
  elementalCast(X, 'cooldownClock');
  const s = X.src;
  spr('fx-clock-ring', { x:s.x, y:s.y, w:s.h * 2.6, h:s.h * 2.6, rot:k => -k * 5.2, dur:1000, a:kf([[0, 0], [.15, 1], [.8, .9], [1, 0]]), sx:[.5, 1.1, 'out'], sy:[.5, 1.1, 'out'] });
  spr('fx-common-ring-gold', { x:s.x, y:s.y, w:s.h * 3.2, h:s.h * 3.2, dur:700, delay:200, a:kf([[0, 0], [.15, 1], [1, 0]]), sx:[1.1, .3, 'in'], sy:[1.1, .3, 'in'] });
  at(180, () => sparks('fx-common-sparks-gold', s.x, s.y, 14, { v:[60, 200], s:[10, 20], g:-40 }));
  cam.dim(.2, 900);
  return 1050;
};

R.mirror = X => {
  elementalCast(X, 'mirror');
  const s = X.src;
  spr('fx-mirror-glint', { x:k => lerp(s.x - s.h * 1.2, s.x + s.h * 1.2, k), y:s.y, w:s.h * 2.4, h:s.h * .6, dur:520, a:kf([[0, 0], [.2, 1], [.8, 1], [1, 0]]) });
  spr('fx-common-ring-blue', { x:s.x, y:s.y, w:s.h * 2.4, h:s.h * 2.4, dur:620, delay:120, a:kf([[0, 0], [.15, 1], [1, 0]]), sx:[.2, 1, 'out'], sy:[.2, 1, 'out'] });
  at(150, () => sparks('fx-common-sparks-blue', s.x, s.y, 12, { v:[80, 260], g:60 }));
  return 800;
};

R.foe_claw = (X, tier) => {
  const m = tier === 'l' ? 1.5 : tier === 'm' ? 1.15 : .85;
  // BATTLE-FX: weight by who is hitting (normal < lord < boss) and a zone colour for flash / sparks / ground rings
  const P = FOE_RANK_FX[X.opts.rank] || FOE_RANK_FX.normal, hue = ZONE_HIT_HUE[X.opts.zone] || ZONE_HIT_HUE.th, rank = X.opts.rank || 'normal';
  const sparkTex = `fx-common-sparks-${hue.spark}`, ringTex = `fx-common-ring-${hue.ring}`;
  X.tg.forEach((t, i) => {
    const d = 90 + i * 60;
    spr('fx-foe-claw-triple', { x:t.x, y:t.y, w:t.h * 1.5 * m, h:t.h * 1.5 * m, rot:X.dir > 0 ? .1 : -.1, dur:300, delay:d, sx:[.5, 1.1, 'out'], sy:[.5, 1.1, 'out'], a:kf([[0, 0], [.15, 1], [.65, .9], [1, 0]]) });
    spr('fx-foe-impact-red', { x:t.x, y:t.y, w:t.h * 1.2 * m, h:t.h * 1.2 * m, rot:rnd(-.5, .5), dur:260, delay:d + 80, sx:[.5, 1.1, 'out'], sy:[.5, 1.1, 'out'], a:kf([[0, 0], [.15, 1], [1, 0]]) });
    if (tier !== 's') spr('fx-foe-dark-orb', { x:t.x, y:t.y, w:t.h * 2 * m, h:t.h * 2 * m, dur:420, delay:d + 60, sx:[.3, 1, 'out'], sy:[.3, 1, 'out'], a:kf([[0, 0], [.15, .9], [1, 0]]) });
    at(d + 80, () => sparks('fx-common-sparks-orange', t.x, t.y, tier === 'l' ? 14 : 8, { v:[120, 360] }));
    // shock rings on the ground under the struck figure: 1 (ordinary) / 2 (lord) / 3 (boss), each a little later and wider
    for (let r = 0; r < P.rings; r++) spr(ringTex, { x:t.x, y:t.feet - t.h * .04, w:t.h * 2.4, h:t.h * 2.4, sq:.3, dur:420 + r * 90, delay:d + 70 + r * 80, sx:[.15, 1.1 + r * .3, 'out'], sy:[.15, 1.1 + r * .3, 'out'], a:kf([[0, 0], [.1, .95 - r * .15], [1, 0]]) });
    // extra spark burst in the zone colour (count scales with rank and hit size)
    at(d + 85, () => sparks(sparkTex, t.x, t.y, Math.round((tier === 'l' ? 10 : tier === 'm' ? 7 : 4) * P.sparks), { v:[160, 460], s:[10, 22] }));
    if (rank !== 'normal') {
      spr('fx-club-shockwave', { x:t.x, y:t.feet - t.h * .04, w:t.h * 3.2, h:t.h * 3.2 * .3125, dur:520, delay:d + 80, sx:[.2, 1.5, 'out'], sy:[.2, 1.5, 'out'], a:kf([[0, 0], [.1, 1], [1, 0]]) });
      spr('fx-club-crack', { x:t.x, y:t.feet - t.h * .04, w:t.h * 2.2, h:t.h * 2.2 * .3125, dur:700, delay:d + 80, sx:[.4, 1, 'out'], a:kf([[0, 0], [.08, 1], [.6, .8], [1, 0]]) });
      at(d + 80, () => rocks(t.x, t.feet - t.h * .04, P.rocks, t.h, t.h * 4.4));
    }
    if (rank === 'boss') spr('fx-common-ray-burst-gold', { x:t.x, y:t.y, w:t.h * 2.8, h:t.h * 2.8, rot:rnd(0, 1), dur:480, delay:d + 80, a:kf([[0, 0], [.1, .85], [1, 0]]), sx:[.3, 1, 'out'], sy:[.3, 1, 'out'] });
  });
  X.hit = 170;
  at(170, () => cam.shake((tier === 'l' ? 10 : tier === 'm' ? 6 : 3.5) + P.shake * 2, (tier === 'l' ? 420 : 260) + P.shake * 80));
  // zone-coloured flash: every hit gets a faint one, heavier tiers / ranks a stronger one
  cam.flash(hue.flash, Math.max(P.flash, tier === 'l' ? .24 : 0), 280, 150);
  if (tier === 'l' || rank === 'boss') cam.dim(.3, 800);
  return 800;
};
R.foe_ult = X => {
  const t = X.tg[0]; if (!t) return 0;
  // BATTLE-FX: the cutscene move lands on EVERYONE it hits — big burst on the first, rings / sparks / cracks on each, zone-coloured flash
  const hue = ZONE_HIT_HUE[X.opts.zone] || ZONE_HIT_HUE.th, P = FOE_RANK_FX.boss;
  cam.flash(hue.flash, .5, 520);
  cam.flash('rgb(255,255,255)', .35, 160, 80);
  spr('fx-foe-dark-orb', { x:t.x, y:t.y, w:X.U * 1.1, h:X.U * 1.1, dur:700, delay:60, sx:[.2, 1, 'out'], sy:[.2, 1, 'out'], a:kf([[0, 0], [.15, 1], [1, 0]]) });
  spr('fx-common-ray-burst-gold', { x:t.x, y:t.y, w:X.U * 1.3, h:X.U * 1.3, dur:700, delay:80, a:kf([[0, 0], [.12, .8], [1, 0]]), sx:[.3, 1, 'out'], sy:[.3, 1, 'out'] });
  X.tg.forEach((u, i) => {
    const d = 80 + i * 70;
    spr('fx-foe-claw-triple', { x:u.x, y:u.y, w:u.h * 1.9, h:u.h * 1.9, rot:X.dir > 0 ? .1 : -.1, dur:340, delay:d, sx:[.5, 1.1, 'out'], sy:[.5, 1.1, 'out'], a:kf([[0, 0], [.15, 1], [.65, .9], [1, 0]]) });
    for (let r = 0; r < 3; r++) spr(`fx-common-ring-${hue.ring}`, { x:u.x, y:u.feet - u.h * .04, w:u.h * 2.6, h:u.h * 2.6, sq:.3, dur:520 + r * 100, delay:d + 40 + r * 90, sx:[.15, 1.3 + r * .35, 'out'], sy:[.15, 1.3 + r * .35, 'out'], a:kf([[0, 0], [.1, 1 - r * .15], [1, 0]]) });
    spr('fx-club-crack', { x:u.x, y:u.feet - u.h * .04, w:u.h * 2.4, h:u.h * 2.4 * .3125, dur:760, delay:d + 40, sx:[.4, 1, 'out'], a:kf([[0, 0], [.08, 1], [.6, .8], [1, 0]]) });
    at(d + 40, () => { sparks(`fx-common-sparks-${hue.spark}`, u.x, u.y, i === 0 ? 24 : 12, { v:[200, 560] }); sparks('fx-common-sparks-orange', u.x, u.y, 8, { v:[160, 420] }); rocks(u.x, u.feet - u.h * .04, i === 0 ? P.rocks : 5, u.h, u.h * 4.6); });
  });
  at(80, () => cam.shake(14, 560)); cam.dim(.5, 1100);
  return 1100;
};
R.foe_wail = X => {
  // FA2: the small foes' howl / spite (wailSwarm, curseChorus). The drawn group pose is the breath in and the cry; this is only the sound leaving it - rings carried from the
  // foe's mouth over the whole team, a soft ring on each one who is hit. No full-screen card, so it stays light (reduced / low quality: fewer rings).
  const hue = ZONE_HIT_HUE[X.opts.zone] || ZONE_HIT_HUE.th, s = X.src, ringTex = `fx-common-ring-${hue.ring}`;
  const mouth = { x:s.x + X.dir * s.w * .28, y:s.top + s.h * .3 };
  const reach = X.tg.reduce((m, t) => X.dir > 0 ? Math.max(m, t.x) : Math.min(m, t.x), mouth.x);
  const rings = E.reduce ? 2 : 4;
  for (let i = 0; i < rings; i++) {
    spr(ringTex, { x:k => lerp(mouth.x, reach, k), y:mouth.y, w:s.h * 1.3, h:s.h * 1.3, sq:.9, dur:330 + i * 40, delay:i * 70, sx:[.35, 1, 'out'], sy:[.35, 1, 'out'], a:kf([[0, 0], [.12, .9 - i * .12], [1, 0]]) });
  }
  cam.flash(hue.flash, .2, 320, 120);
  X.tg.forEach((u, i) => {
    const d = 300 + i * 50;
    spr(ringTex, { x:u.x, y:u.y, w:u.h * 1.8, h:u.h * 1.8, sq:.5, dur:480, delay:d, sx:[.2, 1.1, 'out'], sy:[.2, 1.1, 'out'], a:kf([[0, 0], [.1, .85], [1, 0]]) });
    at(d + 30, () => sparks(`fx-common-sparks-${hue.spark}`, u.x, u.y, 6, { v:[120, 340] }));
  });
  at(300, () => cam.shake(5, 280));
  return 900;
};
R.burn = X => {
  X.hit = 0; X.tg.forEach(t => { for (let i = 0; i < 3; i++) spr(`fx-fire-flame-${'abc'[i]}`, { x:t.x + (i - 1) * t.w * .3, y:t.feet, w:t.h * .4, h:t.h * .8, ax:.5, ay:1, dur:600, delay:i * 60, sy:[.2, 1, 'out'], a:kf([[0, 0], [.2, 1], [.7, .7], [1, 0]]) }); at(0, () => sparks('fx-fire-embers', t.x, t.feet, 5, { v:[30, 120], arc:[-2.4, -.7], g:-80 })); });
  return 700;
};

const RUN = {
  slash:X => R.slash(X, false), slash_cross:X => R.slash(X, true), slash_multi:X => R.slash_multi(X),
  club:X => R.club(X, false), club_big:X => R.club(X, true),
  punch:X => R.punch(X), claw:X => R.claw(X), pierce:X => R.pierce(X), bash_s:X => R.bash(X, false), bash_m:X => R.bash(X, true), bash_multi:X => R.bash_multi(X),
  fire_s:X => R.fire(X, 's'), fire_m:X => R.fire(X, 'm'), fire_l:X => R.fire(X, 'l'), fire_charge:X => R.fire_charge(X),
  ice:X => R.ice(X), wind:X => R.wind(X), hypno:X => R.hypno(X), spear:X => R.spear(X),
  heal:X => R.heal(X), shield:X => R.shield(X), rage:X => R.rage(X), clock:X => R.clock(X), mirror:X => R.mirror(X),
  foe_claw_s:X => R.foe_claw(X, 's'), foe_claw_m:X => R.foe_claw(X, 'm'), foe_claw_l:X => R.foe_claw(X, 'l'), foe_ult:X => R.foe_ult(X), foe_wail:X => R.foe_wail(X), burn:X => R.burn(X),
};
export const IMPLEMENTED_RECIPES = Object.freeze(Object.keys(RUN));
/** textures each recipe uses, so they can be warmed before the first play */
const WARM = TEX_KEYS;

const FLIP_PLACE = {   // FX2b: where each sheet sits on a target (size = x the target's height; ay = the point of the sheet that is on the anchor; a = strength; lead = ms before the contact)
  'fx-tn-scan':       { size:2.2, ay:.5, a:.6, dur:1000, lead:300, still:.3 },
  'fx-tn-grid':       { size:2.0, ay:.5, a:.45, dur:1000, lead:300, still:.3 },
  'fx-tn-gridviolet': { size:2.0, ay:.5, a:.45, dur:1000, lead:300, still:.3 },
  'fx-tn-tide':       { size:2.2, ay:.5, a:.65, dur:1000, lead:300, still:.3 },
  'fx-tn-night':      { size:2.2, ay:.5, a:.8, dur:1000, lead:300, still:.3 },
  'fx-tn-holy':       { size:2.2, ay:.5, a:.6, dur:1000, lead:300, still:.3 },
};
/** FX2a: one flipbook on one target of a move in MOVE_FLIP. `d` = that target's contact time, `duration` = the whole move. Skips quietly while the sheet is not loaded. */
function moveFlip(tex, mv, t, d, duration) {
  const ch = t.h;
  if (tex === 'fx-tn-icecrystal') flipbook(tex, { x:t.x, y:t.feet + ch * .12, w:ch * 2.4, h:ch * 2.4, ay:.76, dur:1100, delay:Math.max(0, d - 240), still:.55, a:kf([[0, 0], [.1, .9], [.85, .9], [1, 0]]) });   // grows from the feet, as Yama's ice seal does
  else if (tex === 'fx-tn-sealcircle' || tex === 'fx-tn-sealgold') flipbook(tex, { x:t.x, y:t.feet, w:ch * 2.2, h:ch * 2.2, ay:.8, dur:1100, delay:Math.max(0, d - 300), still:.35, a:kf([[0, 0], [.12, .55], [.8, .55], [1, 0]]) });   // a glyph circle on the floor; .55 so the figure and the number stay readable through the ultimate's own rings
  else if (FLIP_PLACE[tex]) { const P = FLIP_PLACE[tex]; flipbook(tex, { x:t.x, y:t.y, w:ch * P.size, h:ch * P.size, ay:P.ay, dur:P.dur, delay:Math.max(0, d - P.lead), still:P.still, a:kf([[0, 0], [.12, P.a], [.8, P.a], [1, 0]]) }); }   // FX2b: a sphere / halo on the target a beat before the contact; it sits under the number and the ultimate's own flash
  else if (tex === 'fx-tn-stormorb') flipbook(tex, { x:t.x, y:t.y, w:ch * 2.2, h:ch * 2.2, ay:.5, dur:1000, delay:Math.max(0, d - 300), still:.4, a:kf([[0, 0], [.12, .65], [.8, .65], [1, 0]]) });   // the charge gathers on the target a beat before the bolt
}

// One impact per entry in the resolved hit list. The path, flash, particles and
// numbers share its time, including when a helper sweeps across several rows.
function playSpecial(key, {src:caster, tg, dir}, spec) {
  const summon = hasSummonMotion(key);
  const stationary = summon && isStationarySummon(key);
  const src = summon && !stationary ? summonFxSource(key, caster) : caster;
  if (key === 'hanuman') tg.sort((a,b)=>a.x-b.x);
  const style = ultimateStyles[spec.move || key];
  const boss = spec.side==='you', reduced=E.reduce;
  const hits = reduced ? tg.map(()=>0) : summon ? summonContacts(key,tg,spec.contact) : tg.map(()=>spec.contact ?? contactMs[key] ?? 390);
  // One impact per distinct contact, including staggered monkey strikes.
  for (const ms of new Set(hits)) spec.onImpact?.(ms);
  // PG1 guard has 660 ms of hold and recovery after the palms open.
  const duration = Math.max(...hits) + (key === 'kumanthong' && !reduced ? 660 : 600);
  let posed = false;
  const showPose = active => {
    if (posed === active) return;
    posed = active;
    spec.onPose?.(active);
  };
  const restorePose = () => showPose(false);
  const [,edge,spark] = style ? elements[style.theme] : ['#ffbd45','#fff9b1','gold'];
  const hue = spark==='orange' ? 'gold' : spark;
  // With reduced motion the entire combo resolves on one frame. Stack its
  // actual amounts over each target, sharing the first hit's soft flash.
  const combo = reduced && key==='teamJudgment';
  const stacking = combo && E.items.some(o=>o.combo);
  if (style && !stacking) {
    add({kind:'special', ultimate:true, combo, dur:duration, restorePose, draw:(c,ms)=>{
      // Paint the caster behind its charge on the very same frame. Keep the
      // standing image until the sheet loads and restore it after recovery.
      const pose = stationary && !reduced ? drawSummonPose(c,key,src,ms-hits[0]) : null;
      if (stationary) showPose(!!pose);
      drawUltimate(c,style,pose || src,tg,hits,ms,E.w,E.h,boss,reduced);
    }});
    if (summon && !reduced) at(duration,restorePose);
    if (!reduced) {
      const windup=Math.min(420,hits[0]), radius=clamp(src.h,60,150);
      for(let i=0;i<24;i++) {
        const a=i*TAU/24, r=radius*(1.1+.4*Math.sin(i*23));
        const x=Math.cos(a)*r,y=Math.sin(a)*r, life=windup*(.6+(i%5)*.1);
        emit({tex:`fx-common-sparks-${spark}`,cell:i%4,x:src.x+x,y:src.y+y,vx:-1000*x/life,vy:-1000*y/life,
          delay:hits[0]-life,life,s0:11,s1:29,env:'pop'});
      }
    }
    at(hits[0],()=>{
      if(!reduced) {
        E.camera?.hitStop?.(spec.support?65:boss?108:86);
        E.camera?.punch?.(spec.support ? .028 : boss ? .072 : .052,210);
        E.camera?.shake?.(spec.support?1:3,boss&&!spec.support?2:0);
      }
      // One short elemental flash per cast, even for simultaneous or staggered group hits.
      let frames=0;
      add({kind:'rect',color:edge,blend:'source-over',dur:reduced?85:30,
        a:k=>reduced ? .16*(1-k) : ++frames>2 ? 0 : (boss ? .43 : .34)*(1-k)});
    });
  }
  if (!reduced) {
    add({ kind:'special', dur:duration, draw:(c,ms)=>{
      if (summon && !stationary) {
        const drawn = drawSummon(c,key,caster,tg,hits,ms,src,{foe:boss,stage:{w:E.w,h:E.h}});
        if (key !== 'wukong') showPose(!!drawn); // the original stays behind his clones
      }
      drawSpecial(c,key,src,tg,hits,ms,style);
    }});
  }
  const hand = { ...src, x:src.x+dir*src.w*.4, y:src.y-src.h*.12 };
  tg.forEach((t,i) => {
    const d = hits[i], h = clamp(t.h,40,140);
    if (E.reduce && SKILL_FX[key] && !stacking) {
      const art = SKILL_FX[key];
      spr(art.shared ? art.impact : `fx-c1-${art.impact.toLowerCase()}`,{x:t.x,y:t.y,w:h,h,a:env(.12,.35),dur:330});
    }
    if (key==='copperInferno' && !E.reduce) {
      spr('fx-fire-orb',{ x:hand.x,y:hand.y,w:src.h,h:src.h,sx:[.2,1,'out'],sy:[.2,1,'out'],a:1,dur:170 });
      fireFlight({src:hand},t,Math.min(1,src.h*1.12/t.h),170,d-170);
      fireBlast(t,1.65,d,{dur:450,flames:4,sparks:22,embers:12,smoke:1});
    } else if (key==='karmaFracture' && !E.reduce) {
      for(const j of [-1,0,1]) spr('fx-c1-kan-mirror-shard-256',{
        x:k=>lerp(hand.x,t.x,k),y:k=>lerp(hand.y,t.y,k)+j*h*.53*Math.sin(k*Math.PI),
        w:h*.59,h:h*.59,rot:k=>j*k*2,dur:d-140,delay:140,a:1 });
      spr('fx-c1-kan-impact-512',{x:t.x,y:t.y,w:h*1.7,h:h*1.7,a:env(.09,.34),delay:d,dur:470});
    }
    // FX1: Kuman Thong's Golden Aegis - a hexagon-cell bubble (TsubuNova) closes round every teammate the shield is given to, a beat before the palms open
    if (key==='kumanthong') flipbook('fx-tn-hexshield',{x:t.x,y:t.y,w:t.h*2,h:t.h*2,ay:.52,dur:Math.max(500,duration-Math.max(0,d-110)),delay:Math.max(0,d-110),still:.3,a:kf([[0,0],[.12,.85],[.8,.85],[1,0]])});
    // FX2a: TsubuNova flipbooks on the moves of MOVE_FLIP (ice seal, floor seals, Thor's lightning)
    { const mv = spec.move || key, ft = MOVE_FLIP[mv]; if (ft) moveFlip(ft, mv, t, d, duration); }
    // fix 1: Yama's finishing cut is the soft crescent wave in drawSpecial; the old starburst sprite stays only for reduced motion
    if (key==='judgment' && reduced) spr('fx-c1-yama-impact-768',{x:t.x,y:t.y,w:h*2,h:h*2,delay:d,dur:410,a:env(.14,.25)});
    // One shared allowance for all targets, independent of party size.
    const count=Math.floor((reduced ? 14 : boss ? 98 : 76)/tg.length);
    at(d,()=>{
      if (i === 0) E.stage?._battleLight?.hit(spec.move || key, tg, !!style);
      sparks(`fx-common-sparks-${spark}`,t.x,t.y,count,{v:reduced?[28,84]:[180,760],g:reduced?0:320,s:[12,29],life:[300,590]});
      if (!reduced && ['earth','impact'].includes(style?.theme)) rocks(t.x,t.feet,Math.floor(16/tg.length),h,h*5);
    });
    if (!reduced) {
      const ground = ['earth','impact'].includes(style?.theme) ? 'fx-club-crack'
        : ['frost','water'].includes(style?.theme) ? 'fx-ice-frost-ground'
        : style?.theme==='fire' ? 'fx-fire-ground-glow' : null;
      if(ground) spr(ground,{x:t.x,y:t.feet,w:h*3.6,h:h*.96,delay:d,dur:590,a:env(.12,.44)});
      if(style?.motif==='rush') for(let j=0;j<style.count;j++){
        const k=j/style.count;
        spr('fx-club-dust',{x:lerp(src.x,t.x,k),y:lerp(src.feet,t.feet,k),w:h,h,delay:d-240*(1-k),
          dur:440,sx:[.45,1.42,'out'],sy:[.25,1,'out'],a:env(.2,.28)});
      }
      // fix 1: the dark smoke sprite behind the Wukong clones is gone: their smoke is the orange magic smoke drawn in summon-motion.js / battle-ultimate.js
      // TV6-V: the old flash star and thin rings are replaced by soft flare / noise rings inside drawUltimate
    }
    if (spec.numbers!==false && t.dmg>0) {
      // Fan apart labels over the close ally formation. Never move the hit itself.
      const size=clamp(t.h*.67,34,76);
      const near=tg.filter(b=>Math.abs(b.x-t.x)<size*2.3 && Math.abs(b.top-t.top)<size*2);
      const offset=near.reduce((x,b)=>x+Math.sign(t.x-b.x)*size*.39,0);
      const x=clamp(t.x+offset,size*1.3,E.w-size*1.3);
      const label=numberAt({...t,x},t.dmg,{delay:d,dur:860,ultimate:!!style,size,rise:t.h*.64,
        ...(boss?{c0:'#fff1d7',c1:'#ff6846',edge:'#b42a11'}:{})});
      if (combo) {
        const preceding=E.items.filter(o=>o.combo && o.kind==='num' && Math.abs(o.x-x)<size);
        label.combo=true;
        label.y-=preceding.length*size*1.18;
      }
    }
  });
  return duration;
}

/** Play one effect.
 *  spec: { recipe | action, src: rect, targets: [{ rect, dmg, label, hit }], opts:{ weapon, crit, mp, replay }, delay }
 *  rect = { l, t, r, b } in stage-local px. Returns estimated duration in ms (0 when nothing played). */
export function playBattleFx(spec) {
  if (!E.canvas || !E.stage) return 0;
  const art = SKILL_FX[spec.opts?.skill];
  const special = spec.special || (art && (art.projectile || E.reduce) && spec.opts.skill);
  const recipe = special || spec.recipe || recipeFor(spec.action, { dmg:spec.dmg, crit:spec.opts?.crit, replay:spec.opts?.replay });
  const run = RUN[recipe]; if (!special && !run) return 0;
  const tg = (spec.targets || []).map(t => ({ ...body(t.rect), dmg:t.dmg || 0, label:t.label || '', side:t.side })), src = body(spec.src || spec.targets?.[0]?.rect || { l:0, t:0, r:1, b:1 });
  if (!tg.length) return 0;
  const dir = (tg.reduce((a, t) => a + t.x, 0) / tg.length - src.x) >= 0 ? 1 : -1;
  const X = { src, tg, dir, U:Math.min(E.w, E.h * .9), opts:spec.opts || {} };
  // Camera sync: when the cue's impact time is known, start early enough that the recipe's own hit moment lands on it.
  if (E.camera && spec.impactAt != null) spec = { ...spec, delay:Math.max(0, spec.impactAt / (E.camera.timeScale || 1) - (RECIPE_META[recipe]?.hit || 0)) };
  const onFoes = spec.side === 'foe';   // PX3: a soul does not stir while our blow is still on its way or on screen (fxBlowRest)
  if (onFoes) blowUntil = Math.max(blowUntil, T0() + (spec.delay || 0) + 600);
  E.stats.plays++; (E.stats.log ||= []).push(recipe); if (E.stats.log.length > 60) E.stats.log.shift();
  const go = () => {
    // F6: re-read where the targets (and the attacker) stand NOW.  The rectangles in `spec` were measured when the move was scheduled, often one repaint before
    // the team was fitted into its places, so an enemy's slash used to land beside the ally it hit.  `live()` returns a fresh rect or null (keep the old one).
    try {
      (spec.targets || []).forEach((t, i) => { const r = t.live && t.live(); if (r && r.r > r.l && r.b > r.t) Object.assign(tg[i], body(r)); });
      const rs = spec.srcLive && spec.srcLive(); if (rs && rs.r > rs.l && rs.b > rs.t) Object.assign(src, body(rs));
      X.dir = (tg.reduce((a, t) => a + t.x, 0) / tg.length - src.x) >= 0 ? 1 : -1;
    } catch (e) { /* keep the measured rects */ }
    preloadTex(WARM.filter(k => k.startsWith('fx-common')));
    const blowFor = ms => { if (onFoes) blowUntil = Math.max(blowUntil, T0() + ms * .8); return ms; };
    if (special) return blowFor(playSpecial(special,X,spec));
    const dur = run(X);
    blowFor(dur);
    const contacts = recipeContacts(recipe, X.hit ?? RECIPE_META[recipe]?.hit ?? 0, X.opts, tg.length);
    for (const ms of contacts.slice(spec.firstHitBooked ? 1 : 0)) spec.onImpact?.(ms);
    if (E.stage._battleLight) at(X.hit ?? RECIPE_META[recipe]?.hit ?? 0,
      () => E.stage?._battleLight?.hit(X.opts.skill || recipe, tg));
    // HIT1: the team strike's burst is a fiery sword crescent - only a runner who cuts carries it, the others keep their own mark
    if (art && (X.opts.skill !== 'teamJudgment' || recipe.startsWith('slash'))) {
      if (X.opts.skill==='shadowCleaver') {
        add({kind:'special',dur:540,draw:(c,ms)=>drawSpecial(c,'shadowCleaver',src,tg,[160],ms)});
        at(160,()=>sparks('fx-common-sparks-violet',tg[0].x,tg[0].y,20,{v:[150,450]}));
      }
      const texture = `fx-c1-${art.impact.toLowerCase()}`;
      preloadTex([texture]);
      for (const t of tg) spr(texture, { x:t.x, y:t.y, w:t.h*1.4, h:t.h*1.4, dur:550, delay:X.hit || 110, a:env(.15,.56) });
    }
    const numScale = FOE_RANK_FX[X.opts.rank]?.num ?? 1;   // BATTLE-FX: bigger numbers for lords / bosses
    if (spec.numbers !== false) tg.forEach((t, i) => { if (t.dmg > 0) numberAt(t, t.dmg > 900 ? '∞' : t.dmg, spec.side === 'you' ? { size:Math.min(86, clamp(t.h * .5, 26, 66) * numScale), c0:'#ffe0d6', c1:'#ff7a62', edge:'#c42a2a', label:t.label, delay:(spec.numberAtTime ? Math.max(0, spec.numberAtTime - Date.now()) : (spec.numberDelay ?? X.hit ?? 200) + 120) + i * 60 } : { label:t.label, delay:(spec.numberDelay ?? X.hit ?? 170) + i * 60, ...(t.label ? { labelColor:'#ffd6ee' } : {}) }); });
    return dur;
  };
  if (spec.delay > 0) { at(spec.delay, go); return spec.delay + 1000; }
  return go();
}

/** PX3: ms until the blow being played on the foes is (all but) over; 0 = the stage is clear */
export const fxBlowRest = () => Math.max(0, blowUntil - T0());

/** PX3: the soul of a beaten border demon lifts out of the body and is gone (who gets one: soul-rise.js soulRises).  `rect` = where it stood · `ghost` = buildGhost() canvas or null ·
 *  `flip` = its picture is mirrored on the field · `climb` = how high it must get to show (above the result button), when that is more than its own rise.  Drawn on the fx canvas, so it lives through the arena repaints; damage numbers stay above it.  Reduced motion: nothing floats. */
export function playSoulRise({ rect, ghost, flip = false, climb = 0, delay = 0, ms = 1100 }) {
  if (!E.canvas || !E.stage || E.reduce || !rect) return 0;
  const go = () => {
    const t = body(rect), h = t.h, lift = Math.max(h * .72, climb), ease_ = climb > h * .72 ? 3 : 2, glow = Math.max(t.w, h * .8);
    spr('fx-fire2-glow-white', { x:t.x, y:t.feet - h * .2, w:glow * 1.25, h:h * .55, dur:ms * .7, a:kf([[0, 0], [.22, .5], [1, 0]]) });
    spr('fx-common-ring-blue', { x:t.x, y:t.feet - h * .05, w:glow * 1.2, h:glow * .36, dur:ms * .55, a:kf([[0, 0], [.2, .65], [1, 0]]), sx:[.4, 1, 'out'], sy:[.4, 1, 'out'] });
    if (ghost) {
      const behind = climb > h * .72;   // it has to come out from behind the result button, so it lasts longer
      const alpha = kf(behind ? [[0, 0], [.16, .8], [.72, .7], [1, 0]] : [[0, 0], [.16, .76], [.5, .54], [1, 0]]);
      const pad = ghost.pad || 0, dx = pad && t.w * pad / (ghost.width - pad * 2), dy = pad && h * pad / (ghost.height - pad * 2);
      const figure = c => c.drawImage(ghost, -t.w / 2 - dx, -h - dy, t.w + dx * 2, h + dy * 2);
      add({ kind:'special', dur:ms, draw:(c, at_) => {
        const k = Math.min(1, at_ / ms), a = alpha(k), up = lift * (1 - (1 - k) ** ease_), sway = Math.sin(k * TAU) * h * .03, s = 1 + .08 * k;
        c.translate(t.x + sway, t.feet - up); c.scale(flip ? -s : s, s);
        c.globalCompositeOperation = 'source-over'; c.globalAlpha = a; figure(c);
        c.globalCompositeOperation = 'lighter'; c.globalAlpha = a * .14; c.scale(1.06, 1.04); figure(c);
      } });
    }
    for (let n = 0; n < 9; n++) emit({ tex:'fx-common-sparks-blue', cell:n % 4, x:t.x + rnd(-.34, .34) * t.w, y:t.feet - rnd(.08, .5) * h, vx:rnd(-12, 12), vy:-rnd(h * .35, h * .8), s0:h * rnd(.06, .11), s1:2,
      life:rnd(520, 820), env:'pop', sway:rnd(3, 8), delay:rnd(0, ms * .35) });
    spr('fx-common-flash-star-white', { x:t.x, y:t.feet - lift - h * .55, w:h * .42, h:h * .42, dur:260, delay:ms * .66, a:kf([[0, 0], [.35, .75], [1, 0]]) });
  };
  if (delay > 0) at(delay, go); else go();
  return delay + ms;
}

/** PX3: the clash where an enemy's blow meets a guard - a bright curved edge on the side the enemy is on, a star at the point of contact and sparks thrown back at him, in the blue / gold of the
 *  guard dome.  The edge and the streaks are drawn with solid colour, so they still read on a bright floor and through a white hit flash.
 *  `from` = the attacker's rect · `live()` = where the guard stands at the moment of the hit.  Reduced motion: edge and star only, standing still. */
const GUARD_SPARK_MS = 520, STREAKS = [[-1.05, .9, '#ffd76a'], [-.72, 1.25, '#dff9ff'], [-.4, .95, '#ffc23d'], [-.14, 1.4, '#ffffff'], [.12, 1.05, '#6fe3ff'], [.38, 1.3, '#ffd76a'], [.66, .85, '#dff9ff'], [.98, 1.1, '#6fe3ff']];
export function playGuardSpark({ rect, from, live, delay = 0 }) {
  if (!E.canvas || !E.stage || !rect) return 0;
  const go = () => {
    const fresh = live?.(), at_ = fresh && fresh.r > fresh.l && fresh.b > fresh.t ? fresh : rect;
    if (!(at_.r > at_.l && at_.b > at_.t)) return;   // a figure that was rebuilt while it was measured: no spark rather than one in the corner
    const t = body(at_);
    const dir = from && body(from).x < t.x ? -1 : 1, h = t.h, x = t.x + dir * Math.min(t.w * .5, h * .4), y = t.top + h * .5, still = E.reduce;
    E.stats.guardSparks = (E.stats.guardSparks || 0) + 1;
    spr('fx-common-ring-blue', { x, y, w:h * 1.3, h:h * 1.3, dur:380, a:kf([[0, 0], [.08, 1], [.5, .8], [1, 0]]), sx:still ? .34 : [.14, .42, 'out'], sy:still ? .9 : [.35, 1.05, 'out'] });
    spr('fx-common-flash-star-white', { x, y, w:h * 1.1, h:h * 1.1, dur:300, a:kf([[0, 0], [.14, 1], [1, 0]]) });
    add({ kind:'special', dur:GUARD_SPARK_MS, draw:(c, ms) => {
      const k = Math.min(1, ms / GUARD_SPARK_MS), a = k < .55 ? 1 : (1 - k) / .45, open = still ? 1 : 1 - (1 - Math.min(1, k * 3.2)) ** 3;
      c.translate(x, y); c.scale(dir, 1); c.lineCap = 'round';
      // the edge that took the blow: a crescent round the guard, facing the enemy
      const r = h * (.34 + .22 * open), span = .55 + .5 * open;
      for (const [width, colour, alpha] of [[.17, '#123a7a', .55], [.11, '#35c8ff', 1], [.04, '#ffffff', 1]]) {
        c.strokeStyle = colour; c.globalAlpha = a * alpha; c.lineWidth = h * width * (1 - .45 * k);
        c.beginPath(); c.arc(-h * .3, 0, r, -span, span); c.stroke();
      }
      if (still) return;
      const go = 1 - (1 - k) ** 2;
      for (const [angle, reach, colour] of STREAKS) {
        const far = h * (.12 + .8 * reach * go), len = h * .26 * reach * (1 - k), cos = Math.cos(angle), sin = Math.sin(angle), drop = h * .3 * k * k;
        for (const [w, col] of [[.075, '#3a1d05'], [.042, colour]]) {
          c.strokeStyle = col; c.globalAlpha = a * (col === colour ? 1 : .5); c.lineWidth = h * w * (1 - .5 * k);
          c.beginPath(); c.moveTo(cos * far, sin * far + drop); c.lineTo(cos * (far + len), sin * (far + len) + drop); c.stroke();
        }
      }
    } });
    if (still) return;
    const fan = dir > 0 ? [-1.15, 1.15] : [Math.PI - 1.15, Math.PI + 1.15];
    sparks('fx-common-sparks-gold', x, y, 8, { arc:fan, v:[140, 380], s:[10, 20], g:320, life:[260, 480] });
  };
  if (delay > 0) at(delay, go); else go();
  return delay + GUARD_SPARK_MS;
}

/** attack-pose durations for a combat-sprites key ('crew:th:kan', 'boss:th:zone-boss'); [] when unknown */
export const poseDurations = (key, mode = 'attack') => { const r = loadPoseCatalog(); const rec = r && (r[key + ':' + mode] || r[key]); return rec?.modes?.[mode]?.durations || []; };

/** warm every texture (used by tests/tools; the game warms lazily) */
export const warmAllFx = () => preloadTex(TEX_KEYS);
export { RECIPE_IDS, recipeFor, RECIPE_META, loadPoseCatalog };
