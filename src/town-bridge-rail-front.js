// Draw only the painted near rail at its own depth, using the same lit
// terrain as the ground pass. The open ice deck needs no foreground pass.
import { BRIDGE_RAILS, deckY } from './town-bridge-rails.js';
import { drawTownGroundRectIfReady } from './town-terrain.js?v=k1d';

/** where the rail band starts / ends relative to the deck centre line: from the post tops (a fraction of the deck half-width below the centre line) to just below the near edge (world units) */
export const RAIL_BAND = Object.freeze({ topK: .45, below: 8, slices: 3 });
export const RAIL_FRONT = { on: true };        // false = draw nothing (before / after evidence, one switch if the owner wants the old look back)
export const setBridgeRailFront = on => { RAIL_FRONT.on = !!on; };

export { deckY };
/** N2 (owner 3 Dec, m4): a bridge entry may carry `rail:[top, bottom]` = where its near rail stands relative to the deck centre line (world units, negative = above it): from the top bar of the near rail
 *  down to just below its foot.  Without it the old band applies (the rail starts a little below the centre line).  The band is the near rail only - the back rail stays behind everybody. */
export const railSpan = (b, band = RAIL_BAND) => b.rail ? [b.rail[0], b.rail[1]] : [b.hw * band.topK, b.hw + band.below];
/** the slices of the rail band of bridge `b`: [{ poly:[[x,y]...], depth, rect:[x,y,w,h] }] (world units) */
export function railBandSlices(b, band = RAIL_BAND) {
  if(b.open)return [];
  const [x0, , x1] = b.rect, out = [], n = band.slices, step = (x1 - x0) / n, N = 6, [rt, rb] = railSpan(b, band);
  for (let s = 0; s < n; s++) {
    const a = x0 + s * step, e = a + step, top = [], bottom = [];
    let depth = -Infinity;
    for (let i = 0; i <= N; i++) {
      const x = a + (e - a) * i / N, yc = deckY(b, x);
      top.push([x, yc + rt]); bottom.push([x, yc + rb]);
      depth = Math.max(depth, yc + b.hw);
    }
    if(b.cap){
      const cap={path:b.cap};
      top.length=0;
      top.push([a,deckY(cap,a)],...b.cap.filter(([x])=>x>a&&x<e),[e,deckY(cap,e)]);
    }
    const poly = [...top, ...bottom.reverse()];
    const ys = poly.map(p => p[1]);
    out.push({ poly, depth: depth + 1, rect: [a, Math.min(...ys), e - a, Math.max(...ys) - Math.min(...ys)] });
  }
  return out;
}
// FB8 MP2: a bridge with `front` parts is redrawn part by part (gaps stay open), and while those parts hide more than half of Yama the
// rail thins to FADE_ALPHA.  Two thresholds: no flicker at the edge.
export const RAIL_FADE = Object.freeze({ alpha: .55, on: .5, off: .42, ms: 260 });
const ccw = (cx, cy, r) => Array.from({ length: 8 }, (_, i) => { const a = (i + .5) * Math.PI / 4; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
const solidCache = new WeakMap();
/** the solid polygons of a `front` record, all wound the same way so one clip path unions them */
export function railSolids(front) {
  let polys = solidCache.get(front);
  if (!polys) solidCache.set(front, polys = [
    ...front.bars.map(run => [...run.map(([x, top]) => [x, top]), ...run.map(([x, , bottom]) => [x, bottom]).reverse()]),
    ...front.posts.map(([a, b, c, d]) => [[a, b], [c, b], [c, d], [a, d]]),
    ...front.balls.map(([cx, cy, r]) => ccw(cx, cy, r)),
  ]);
  return polys;
}
const inside = (poly, x, y) => {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i], b = poly[j];
    if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit;
  }
  return hit;
};
/** share (0..1) of the figure standing at (x,y), h tall, that the parts hide */
export function railCover(polys, x, y, h) {
  const w = h * .4, tall = h * .91;
  let hit = 0;
  for (let r = 0; r < 18; r++) for (let c = 0; c < 8; c++) {
    const u = x - w / 2 + w * (c + .5) / 8, v = y - tall + tall * (r + .5) / 18;
    if (polys.some(p => inside(p, u, v))) hit++;
  }
  return hit / 144;
}
const partSlices = new WeakMap();
/** like railBandSlices, for a `front` bridge: thirds of the span, the outer two reaching over the end posts */
export function railPartSlices(b, n = RAIL_BAND.slices) {
  let out = partSlices.get(b);
  if (out) return out;
  const pts = railSolids(b.front).flat(), xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const [x0, , x1] = b.rect, step = (x1 - x0) / n, top = Math.min(...ys), height = Math.max(...ys) - top;
  out = [];
  for (let s = 0; s < n; s++) {
    const a = s ? x0 + s * step : Math.min(x0, ...xs), e = s < n - 1 ? x0 + (s + 1) * step : Math.max(x1, ...xs);
    const cap = Math.max(x0, a), end = Math.min(x1, e);
    let depth = -Infinity;
    for (let i = 0; i <= 6; i++) depth = Math.max(depth, deckY(b, cap + (end - cap) * i / 6) + b.hw);
    out.push({ depth: depth + 1, rect: [a, top, e - a, height] });
  }
  partSlices.set(b, out);
  return out;
}
const fades = new WeakMap();
let railHero = null;
/** where Yama stands this frame ({x,y,h} or null); the scene sets it before the layers are queued */
export const setRailHero = hero => { railHero = hero; };
/** eased opacity of one bridge's near rail for this frame; `hero` = {x,y,h} or null */
export function railAlpha(b, hero, time) {
  let state = fades.get(b);
  if (!state) fades.set(b, state = { alpha: 1, covered: false, last: time });
  const near = hero && hero.x > b.rect[0] - 20 && hero.x < b.rect[2] + 20
    && hero.y < deckY(b, hero.x) + b.hw + 1 && hero.y > deckY(b, hero.x) - b.hw - 20;
  const share = near ? railCover(railSolids(b.front), hero.x, hero.y, hero.h) : 0;
  state.covered = share > (state.covered ? RAIL_FADE.off : RAIL_FADE.on);
  const step = Math.min(50, Math.max(0, time - state.last)) / RAIL_FADE.ms;
  state.last = time;
  state.alpha = state.covered ? Math.max(RAIL_FADE.alpha, state.alpha - step) : Math.min(1, state.alpha + step);
  return state.alpha;
}
function queueParts(at, ctx, b, time) {
  const polys = railSolids(b.front), alpha = railAlpha(b, railHero, time);
  for (const s of railPartSlices(b)) at(s.depth, () => {
    ctx.save();
    ctx.beginPath(); ctx.rect(...s.rect); ctx.clip();
    ctx.beginPath();
    for (const poly of polys) {
      poly.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
      ctx.closePath();
    }
    ctx.clip();
    if (alpha < 1) ctx.globalAlpha *= alpha;
    drawTownGroundRectIfReady(ctx, s.rect, time);
    ctx.restore();
  });
  return RAIL_BAND.slices;
}
/** queue the rail bands of the bridges of `zone` that touch the camera view into the scene's depth-sorted layer list `at(y, fn)` */
export function addBridgeRailFrontLayers(at, ctx, zone, time = 0, table = BRIDGE_RAILS) {
  const list = RAIL_FRONT.on && table[zone];
  if (!list) return 0;
  const m = ctx.getTransform?.();
  const view = m && !m.b && !m.c && m.a > 0 && m.d > 0 ? [-m.e / m.a, -m.f / m.d, ctx.canvas.width / m.a, ctx.canvas.height / m.d] : null;
  let queued = 0;
  for (const b of list) {
    const r = b.rect;
    if (view && (r[2] < view[0] - 60 || r[0] > view[0] + view[2] + 60 || r[3] + 40 < view[1] - 60 || r[1] > view[1] + view[3] + 60)) continue;
    if (b.front) { queued += queueParts(at, ctx, b, time); continue; }
    for (const s of railBandSlices(b)) {
      queued++;
      at(s.depth, () => {
        ctx.save(); ctx.beginPath();
        s.poly.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
        ctx.closePath(); ctx.clip();
        drawTownGroundRectIfReady(ctx, s.rect, time);
        ctx.restore();
      });
    }
  }
  return queued;
}
