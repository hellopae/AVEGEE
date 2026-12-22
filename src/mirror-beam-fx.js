// R10b (owner 23 Dec): the light in the Mirror Tower as a real shaft of light instead of two flat strokes.
// Everything is a few small pictures made once in code and stamped with drawImage: a thin warm-white core inside
// soft gold halos that fade to nothing at the sides, slowly travelling glow, gold dust, glints on the glass and the
// treasure, and a faint spill on the floor below. No canvas filter and no CSS blur.
import { registerGpuLossReset } from './gpu-budget.js';

export const beamStats = { frames:0, total:0, max:0 };   // draw cost in ms (read by the evidence script)
let art = null;             // the small pictures, shared; dropped after a GPU loss and made again on the next frame
registerGpuLossReset('mirror-beam-fx', () => { art = null; });

const WIDEN = 1.3;          // each leg is this much wider at its far end
const SPRITE_W = 256, SPRITE_H = 128;
const smooth = v => { const c = Math.max(0, Math.min(1, v)); return c * c * (3 - 2 * c); };

/** RGBA of the light at distance d from the axis (0 = core, 1 = the outer limit, where it is exactly clear). */
export function beamProfile(d) {
  if (d >= 1) return [255, 190, 80, 0];
  const window = 1 - d * d;
  const layers = [[[255, 253, 240], .96 * Math.exp(-((d / .085) ** 2))], [[255, 226, 138], .62 * Math.exp(-((d / .23) ** 2))],
    [[240, 172, 54], .34 * Math.exp(-((d / .56) ** 2))]];
  let clear = 1; const rgb = [0, 0, 0]; let weight = 0;
  for (const [colour, a] of layers) { clear *= 1 - a; weight += a; colour.forEach((v, i) => { rgb[i] += v * a; }); }
  return [...rgb.map(v => Math.round(v / (weight || 1))), Math.round(255 * (1 - clear) * window)];
}

function picture(w, h, paint) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'), data = g.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) data.data.set(paint(x, y), (y * w + x) * 4);
  g.putImageData(data, 0, 0);
  return c;
}
// One leg of the beam: narrow at x=0, full width at the far end. `tail` fades out before the end (a ray that hits nothing).
const leg = tail => picture(SPRITE_W, SPRITE_H, (x, y) => {
  const t = x / (SPRITE_W - 1), half = (1 + (WIDEN - 1) * t) / WIDEN;
  const rgba = beamProfile(Math.abs(y + .5 - SPRITE_H / 2) / (SPRITE_H / 2) / half);
  if (tail) rgba[3] = Math.round(rgba[3] * smooth((1 - t) / .45));
  return rgba;
});
const dot = () => picture(64, 64, (x, y) => {
  const d = Math.hypot(x - 31.5, y - 31.5) / 31.5;
  return [255, 232, 160, d < 1 ? Math.round(255 * Math.exp(-((d / .42) ** 2)) * (1 - d * d)) : 0];
});
// Glint: soft heart, four long rays and four short ones.
const flare = () => picture(128, 128, (x, y) => {
  const dx = (x - 63.5) / 63.5, dy = (y - 63.5) / 63.5, d = Math.hypot(dx, dy);
  if (d >= 1) return [255, 225, 140, 0];
  const ray = (a, b, reach) => Math.exp(-((b / .022) ** 2)) * Math.max(0, 1 - Math.abs(a) / reach) ** 2;
  const u = (dx + dy) * Math.SQRT1_2, v = (dx - dy) * Math.SQRT1_2;
  const a = Math.min(1, .85 * Math.exp(-((d / .2) ** 2)) + .2 * Math.exp(-((d / .55) ** 2)) + .75 * (ray(dx, dy, 1) + ray(dy, dx, .8)) + .35 * (ray(u, v, .55) + ray(v, u, .55)));
  return [255, Math.round(230 + 25 * Math.exp(-((d / .15) ** 2))), Math.round(150 + 90 * Math.exp(-((d / .15) ** 2))), Math.round(255 * a * (1 - d * d))];
});

export function createMirrorBeamFx(canvas) {
  const ctx = canvas?.getContext?.('2d');
  let key = '';
  const stamp = (img, x, y, w, h, alpha, angle = 0) => {
    ctx.globalAlpha = Math.min(1, alpha);
    ctx.save(); ctx.translate(x, y); if (angle) ctx.rotate(angle); ctx.drawImage(img, -w / 2, -h / 2, w, h); ctx.restore();
  };
  const along = (img, [ax, ay], [bx, by], height, alpha) => {
    const length = Math.hypot(bx - ax, by - ay);
    if (length < 1) return;
    ctx.globalAlpha = Math.min(1, alpha);
    ctx.save(); ctx.translate(ax, ay); ctx.rotate(Math.atan2(by - ay, bx - ax)); ctx.drawImage(img, 0, -height / 2, length, height); ctx.restore();
  };
  /** points/floor = three [x,y] in percent of the room: lens, mirror pivot, end of the ray. */
  function draw({ width, height, points, floor, target, hit, time, reduced }) {
    if (!ctx || !width || !height) return;
    const started = performance.now();
    const ratio = Math.min(1.5, globalThis.devicePixelRatio || 1), W = Math.round(width * ratio), H = Math.round(height * ratio);
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; key = ''; }
    const clock = reduced ? 0 : time;
    if (!art) { art = { body:leg(false), tail:leg(true), dot:dot(), flare:flare() }; key = ''; }
    if (reduced) {   // nothing moves: repaint only when the aim changes
      const now = `${points.join()}|${hit}|${W}x${H}`;
      if (now === key) return;
      key = now;
    } else key = '';
    const px = p => [p[0] * W / 100, p[1] * H / 100];
    const [src, pivot, end] = points.map(px), spot = px(target), ground = floor.map(px);
    const unit = W / 1440;
    const breath = reduced ? 1 : 1 + (hit ? .17 : .07) * Math.sin(clock * 2 * Math.PI / (hit ? 1100 : 3400));
    const power = (hit ? 1 : .84) * breath;
    const half = (hit ? 27 : 22) * unit * (reduced ? 1 : .94 + .06 * breath);   // halo half-width at the mirror
    const last = hit ? art.body : art.tail;
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.clearRect(0, 0, W, H);
    // floor spill
    along(art.body, ground[0], ground[1], half * 3.4, .13 * power);
    along(art.tail, ground[1], ground[2], half * 4.2, .15 * power);
    ctx.globalCompositeOperation = 'lighter';
    along(art.body, src, pivot, half * 2, power);
    along(last, pivot, end, half * 2 * WIDEN, power);
    // travelling glow and dust, measured along the whole path
    const legs = [[src, pivot], [pivot, end]].map(([a, b]) => ({ a, dx:b[0] - a[0], dy:b[1] - a[1], length:Math.hypot(b[0] - a[0], b[1] - a[1]) }));
    const total = legs[0].length + legs[1].length;
    const at = s => {
      const second = s > legs[0].length, l = legs[second ? 1 : 0], t = l.length ? (second ? s - legs[0].length : s) / l.length : 0;
      const wide = half * (second ? 1 + (WIDEN - 1) * t : (1 + (WIDEN - 1) * t) / WIDEN);
      const fade = smooth(s / (30 * unit)) * (second && !hit ? smooth((1 - t) / .45) : 1);
      return { x:l.a[0] + l.dx * t, y:l.a[1] + l.dy * t, angle:Math.atan2(l.dy, l.dx), wide, fade };
    };
    const gap = 190 * unit;
    for (let s = (clock * .055 * unit) % gap; s < total; s += gap) {
      const p = at(s);
      stamp(art.dot, p.x, p.y, 150 * unit, p.wide * .95, .5 * power * p.fade, p.angle);
    }
    for (let i = 0; i < 34; i++) {
      const seed = (i * .61803398875) % 1, side = ((i * .7548776662) % 1) * 2 - 1;
      const p = at(((seed + clock * (.000011 + .000009 * ((i * .569840291) % 1))) % 1) * total);
      const sway = side * .62 + (reduced ? 0 : .12 * Math.sin(clock / 900 + i * 2.1));
      const size = (3.5 + 5 * ((i * .4301597) % 1)) * unit;
      const twinkle = reduced ? .75 : .45 + .55 * Math.abs(Math.sin(clock / 620 + i * 1.7));
      stamp(art.dot, p.x - Math.sin(p.angle) * sway * p.wide, p.y + Math.cos(p.angle) * sway * p.wide, size, size, twinkle * p.fade);
    }
    // glows where the light leaves the lens, turns on the glass and lands on the treasure
    const turn = reduced ? 0 : Math.sin(clock / 2600) * .12;
    stamp(art.dot, src[0], src[1], 46 * unit, 46 * unit, .55 * power);
    stamp(art.flare, pivot[0], pivot[1], 92 * unit * breath, 92 * unit * breath, .85 * power, turn);
    if (hit) {
      stamp(art.dot, spot[0], spot[1], 150 * unit * breath, 120 * unit * breath, .5 * power);
      stamp(art.flare, spot[0], spot[1], 170 * unit * breath, 170 * unit * breath, power, -turn);
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    const ms = performance.now() - started;
    beamStats.frames++; beamStats.total += ms; beamStats.max = Math.max(beamStats.max, ms);
  }
  return { draw };
}
