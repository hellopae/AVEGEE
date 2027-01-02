// FX2 (owner 2 Jan): Yama's fire rocket (จรวดเพลิง) - the fire round him as he flies, and the fireball behind the foe he hits.
// Two small canvases of their own inside the camera's world, so the figures stay between them and stay readable; no blend mode, no filter,
// no full-screen canvas. One canvas pixel = PIXEL page px, shown without smoothing, like the pixel-art card of the move. Pictures: img/fx/fx-fire-*.
import { texCell, preloadTex } from './battle-fx-tex.js?v=m2';
import { moveWhenShown } from './battle-hold.js';

export const CHARGE_FX_KEYS = Object.freeze(['fx-fire-comet-trail', 'fx-fire-orb', 'fx-fire-flame-a', 'fx-fire-flame-b', 'fx-fire-flame-c',
  'fx-fire-ground-glow', 'fx-fire-embers', 'fx-fire-explosion', 'fx-common-smoke-dark', 'fx-common-ray-burst-gold']);
export const warmChargeFx = () => preloadTex(CHARGE_FX_KEYS);

const PIXEL = 2;
/** the explosion is this many times the height of the foe it hits */
export const BURST_FOE_HEIGHTS = 2.25;
export const BURST_MS = 620, BURST_STILL_MS = 450;
/** how long the fire takes to die round Yama once he has hit */
export const FLAME_OUT_MS = 180, FLAME_IN_MS = 120;

const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const out = k => 1 - (1 - clamp(k)) ** 3;
const TAU = Math.PI * 2;

const live = new Set();
/** a repaint builds a new world: what is still burning moves over to it, with its pixels */
export function attachChargeFx(world) {
  if (!world) return;
  for (const fx of live) for (const canvas of fx.canvases) if (canvas.parentNode !== world) moveWhenShown(canvas, () => world.appendChild(canvas));
}

function canvasIn(world, name, x, y, w, h, originX, originY, z) {
  const canvas = document.createElement('canvas');
  canvas.className = name;
  canvas.setAttribute('aria-hidden', 'true');
  canvas.width = Math.max(1, Math.round(w / PIXEL));
  canvas.height = Math.max(1, Math.round(h / PIXEL));
  Object.assign(canvas.style, { position:'absolute', left:x + 'px', top:y + 'px', width:w + 'px', height:h + 'px', pointerEvents:'none',
    imageRendering:'pixelated', transformOrigin:originX + 'px ' + originY + 'px', zIndex:String(z), maxWidth:'none', maxHeight:'none', borderRadius:'0' });
  world.appendChild(canvas);
  return canvas;
}

/** draw one picture (or a cell of it) centred on (x, y), in the context's own units */
function put(c, key, x, y, w, h, { a = 1, rot = 0, cell = 0, ax = .5, ay = .5 } = {}) {
  if (a <= .01) return;
  const t = texCell(key, cell);
  if (!t) return;
  c.save();
  c.globalAlpha = clamp(a);
  c.translate(x, y);
  if (rot) c.rotate(rot);
  c.drawImage(t.src, t.sx, t.sy, t.sw, t.sh, -w * ax, -h * ay, w, h);
  c.restore();
}

/** The fire round the runner. x, y = the middle of his body where he starts (world px), h = his height, angle = the way he flies.
 *  draw(t, {dx, dy, fade, run, depth}): t = ms since he caught fire, dx/dy = how far he has moved, run 0..1 = how much of the flight is done. */
export function createChargeFlame(world, { x, y, h, angle = 0, still = false }) {
  // the back canvas reaches 5.2 heights behind him (the tail), the front one only just round him
  const back = canvasIn(world, 'charge-flame charge-flame-back', x - h * 5.2, y - h * 1.9, h * 7.2, h * 3.6, h * 5.2, h * 1.9, 4);
  const front = canvasIn(world, 'charge-flame charge-flame-front', x - h * 1.4, y - h * 1.3, h * 3.6, h * 2.4, h * 1.4, h * 1.3, 30);
  const k = h / PIXEL;
  const fx = { canvases:[back, front] };
  live.add(fx);
  const start = (canvas, ox, oy) => {
    const c = canvas.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, canvas.width, canvas.height);
    c.setTransform(k, 0, 0, k, ox * k, oy * k);   // 1 unit = the runner's height, (0,0) = the middle of his body
    return c;
  };
  fx.draw = (t, { dx = 0, dy = 0, fade = 0, run = 0, depth = 10 } = {}) => {
    const build = still ? 1 : clamp(t / FLAME_IN_MS), a = (1 - clamp(fade)) * (.35 + .65 * build), T = still ? 0 : t;
    const wob = (rate, phase) => still ? 1 : 1 + .13 * Math.sin(T / rate + phase) + .08 * Math.sin(T / (rate * .43) + phase * 2.7);
    const move = `translate(${dx}px, ${dy}px) rotate(${angle}rad)`;
    back.style.transform = front.style.transform = move;
    back.style.zIndex = String(depth - 1);   // the runner is between his two canvases
    front.style.zIndex = String(depth + 1);
    let c = start(back, 5.2, 1.9);
    // light thrown on the floor (drawn level whatever way he flies)
    c.save(); c.translate(0, .52); c.rotate(-angle);
    put(c, 'fx-fire-ground-glow', -.3, 0, 3.6 * wob(90, 1), 1.0, { a:a * .95 });
    c.restore();
    // the long tail
    const tail = 1.5 + 3.4 * clamp(run);
    put(c, 'fx-fire-comet-trail', .45, -.02, tail, 1.55 * wob(47, 0), { a, ax:1 });
    put(c, 'fx-fire-comet-trail', .15, .24, tail * .78 * wob(63, 2), .75, { a:a * .85, ax:1, rot:.05 });
    put(c, 'fx-fire-comet-trail', .1, -.3, tail * .66 * wob(54, 4), .7, { a:a * .85, ax:1, rot:-.06 });
    // tongues licking back from his edges
    c.globalCompositeOperation = 'lighter';
    [['a', -.05, -.34, 1.55, -.22], ['b', -.15, .3, 1.35, .18], ['c', -.35, -.02, 1.9, 0], ['b', .1, -.46, 1.05, -.42]].forEach(([tex, px, py, len, tilt], i) =>
      put(c, `fx-fire-flame-${tex}`, px, py, .62 * build, len * build * wob(38 + i * 11, i * 2), { a:a * .9, ay:1, rot:-Math.PI / 2 + tilt }));
    // the ball of fire he rides in (its round head is 68% across the picture)
    put(c, 'fx-fire-orb', 0, -.04, 2.1 * build * wob(70, 3), 1.75 * build * wob(41, 1), { a:a * .8, ax:.66, ay:.52 });
    // sparks left behind
    if (!still) for (let i = 0; i < 16; i++) {
      const p = ((T + i * 41) % 400) / 400;
      put(c, 'fx-fire-embers', .1 - p * (2.4 + (i % 5) * .45), ((i * 53) % 17 / 17 - .5) * 1.25 + p * p * (i % 2 ? -.5 : .35),
        .72 * (1 - p * .5), .72 * (1 - p * .5), { a:a * (1 - p), cell:i % 4, rot:i });
    }
    c = start(front, 1.4, 1.3);
    c.globalCompositeOperation = 'source-over';
    // the head of the fire runs AHEAD of him (his lunge carries his head well forward of the standing picture) and two thin tongues cross
    // his feet: his face stays clear
    put(c, 'fx-fire-orb', .76, .08, 1.15 * build * wob(52, 2), .95 * build * wob(35, 0), { a:a * .66, ax:.68, ay:.52 });
    c.globalCompositeOperation = 'lighter';
    put(c, 'fx-fire-flame-a', .45, .46, .26, 1.15 * build * wob(44, 5), { a:a * .55, ay:1, rot:-Math.PI / 2 + .1 });
    put(c, 'fx-fire-flame-c', -.1, -.56, .24, .9 * build * wob(33, 1), { a:a * .45, ay:1, rot:-Math.PI / 2 - .2 });
  };
  fx.connected = () => back.isConnected && front.isConnected;
  fx.remove = () => { live.delete(fx); back.remove(); front.remove(); };
  return fx;
}

/** The size of the explosion: BURST_FOE_HEIGHTS times the foe, never smaller than twice the runner, never taller than the arena allows */
export const burstSize = (foeHeight, runnerHeight, worldHeight) =>
  Math.min(Math.max(BURST_FOE_HEIGHTS * foeHeight, 2 * runnerHeight), Math.max(worldHeight, 2 * runnerHeight));

// GB1: the burst canvas extends .75 sizes to either side of the impact
// and 55% of its 1.3-size height above it. Keep the impact on the beast.
export function chargeBurstSpot(x, y, floor, runnerHeight, height, width = Infinity) {
  const size = burstSize(2 * (floor - y), runnerHeight, height);
  const room = Number.isFinite(width) ? Math.min(x/.75, (width-x)/.75, y/.715, (height-y)/.585) : Infinity;
  return { x, y, floor, size:Math.max(1, Math.min(size, room)) };
}

/** One picture of the explosion at `t` ms; (0,0) = the middle of the foe, 1 unit = the size of the burst, floor = how far below the feet are. */
export function drawBurst(c, t, floor) {
  const grow = out(t / 170), fade = 1 - clamp((t - 260) / (BURST_MS - 260));
  c.globalCompositeOperation = 'source-over';
  put(c, 'fx-fire-ground-glow', 0, floor, 1.35 * (.5 + .5 * grow), .42, { a:fade });
  const rays = clamp(t / 190);
  put(c, 'fx-common-ray-burst-gold', 0, -.04, 1.35 * (.35 + .65 * out(rays)), 1.35 * (.35 + .65 * out(rays)), { a:1 - rays * rays, rot:.3 });
  // smoke: thin and late, above the fire
  if (t > 190) for (let i = 0; i < 4; i++) {
    const p = clamp((t - 190 - i * 30) / 420);
    put(c, 'fx-common-smoke-dark', (i - 1.5) * .22, -.18 - p * .22 - (i % 2) * .1, .34 + p * .2, .34 + p * .2, { a:.42 * Math.sin(Math.PI * p), rot:i });
  }
  // the fireball itself, and a second turned one a beat later so it boils
  const ball = .42 + .54 * grow + .06 * clamp((t - 170) / 400);
  put(c, 'fx-fire-explosion', 0, 0, ball, ball, { a:fade });
  if (t > 70) { const s = .35 + .45 * out((t - 70) / 220); put(c, 'fx-fire-explosion', .12, -.08, s, s, { a:fade * .9, rot:1.9 }); }
  // flames thrown up from the floor on both sides
  c.globalCompositeOperation = 'lighter';
  [['a', -.4, .46], ['c', -.22, .62], ['b', .24, .66], ['a', .42, .44], ['b', 0, .5]].forEach(([tex, x, tall], i) => {
    const p = clamp((t - 40 - i * 18) / (BURST_MS - 140));
    if (p <= 0 || p >= 1) return;
    put(c, `fx-fire-flame-${tex}`, x, floor + .02, tall * .46, tall * out(p * 3.4) * (1 + .1 * Math.sin(t / 34 + i * 2)), { a:1 - p * p, ay:1, rot:x * .5 });
  });
  // embers flying out
  for (let i = 0; i < 18; i++) {
    const p = clamp((t - (i % 3) * 25) / (BURST_MS - 80)), a = i / 18 * TAU + .2, r = (.28 + (i % 4) * .07) * out(p);
    if (p > 0 && p < 1) put(c, 'fx-fire-embers', Math.cos(a) * r * 1.25, Math.sin(a) * r + p * p * .16, .2, .2, { a:1 - p, cell:i % 4, rot:a });
  }
}

/** The explosion BEHIND the foe (every figure stands in front of it). x = the middle of the foe, y = half way up it, floor = its feet (world px). */
export function createChargeBurst(world, { x, y, floor, size, still = false }) {
  const w = size * 1.5, h = size * 1.3;
  const canvas = canvasIn(world, 'charge-burst', x - w / 2, y - h * .55, w, h, w / 2, h * .55, 1);
  const k = size / PIXEL, fx = { canvases:[canvas] };
  live.add(fx);
  const paint = t => {
    const c = canvas.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, canvas.width, canvas.height);
    c.setTransform(k, 0, 0, k, canvas.width / 2, canvas.height * .55);
    drawBurst(c, t, (floor - y) / size);
  };
  fx.remove = () => { live.delete(fx); canvas.remove(); };
  if (still) {   // reduced motion: one picture, no flashing
    paint(200); canvas.style.opacity = '.85';
    setTimeout(fx.remove, BURST_STILL_MS);
    return fx;
  }
  const from = performance.now();
  const step = now => {
    if (!canvas.isConnected || now - from >= BURST_MS) { fx.remove(); return; }
    paint(Math.max(0, now - from));
    requestAnimationFrame(step);
  };
  paint(0);
  requestAnimationFrame(step);
  return fx;
}
