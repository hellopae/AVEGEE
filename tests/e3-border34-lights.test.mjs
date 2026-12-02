// E1b (owner 3 Dec): border 3-4 - every painted torch gets its flame glow, and the three new buildings (warm pavilion, merchant house, colosseum) have lit windows that breathe slowly.
import test from 'node:test';
import assert from 'node:assert/strict';
import { drawFrontierAmbient } from '../src/frontier-ambient.js';
import { ROUTE_GEOMETRY } from '../src/route-geometry.js';
import { FRONTIER_MIX } from '../src/frontier-fx-mix.js';
import { BORDER34_REDRAW_MASK } from '../src/frontier-walkmask-west-cyberhell-redraw.js';

function recorder() {
  const calls = [], values = { canvas:{ width:1672, height:941 }, getTransform:() => ({ a:1, d:1, e:0, f:0 }) };
  const ctx = new Proxy(values, { get:(o, k) => k in o ? o[k] : (...a) => calls.push([k, ...a, o.globalAlpha]), set:(o, k, v) => (o[k] = v, true) });
  return { ctx, calls };
}
const withDoc = fn => { const old = globalThis.document; globalThis.document = { createElement:() => ({ getContext:() => ({ createRadialGradient:() => ({ addColorStop(){} }), fillRect(){} }) }) }; try { return fn(); } finally { globalThis.document = old; } };
const mix = FRONTIER_MIX['west:cyberhell'];

test('border 3-4: every painted torch has a flame glow - the old 14 grew to the whole rim, all of the same size (height) and every one stands on the road\'s rim (or the painted compass terrace above it)', () => {
  assert.ok(mix.torches.length >= 60, 'torches: ' + mix.torches.length);
  assert.equal(new Set(mix.torches.map(t => t[2])).size, 1, 'one flame size for all (the glow sprite and its alpha are shared too)');
  for (const [x, y] of mix.torches) assert.ok(x > .01 && x < .99 && y > .05 && y < .99);
  const { cols, rows, runs } = BORDER34_REDRAW_MASK, walk = new Uint8Array(cols * rows); let i = 0, on = 0;
  for (const r of runs) { if (on) walk.fill(1, i, i + r); i += r; on ^= 1; }
  const wx = [], wy = []; for (let k = 0; k < walk.length; k++) if (walk[k]) { wx.push(k % cols); wy.push((k / cols) | 0); }
  let far = 0;
  for (const [x, y] of mix.torches) { const cx = x * cols, cy = y * rows; let best = 1e9; for (let k = 0; k < wx.length; k += 7) best = Math.min(best, Math.hypot(wx[k] - cx, wy[k] - cy)); if (best > 60) { const px = x * 3344, py = y * 1882; assert.ok(px > 1650 && px < 2150 && py > 250 && py < 500, `a torch off the road must stand on the compass terrace: ${Math.round(px)},${Math.round(py)}`); far++; } }
  assert.equal(far, 10, 'the ten torches of the upper compass terrace (painted, not walkable) are the only ones off the road');
  assert.equal(new Set(mix.torches.map(t => t.join())).size, mix.torches.length, 'no torch twice');
});

test('border 3-4: lit windows of the pavilion, the merchant house and the colosseum are authored and carried by the route\'s ambient row (and only this route)', () => {
  assert.ok(mix.windows.length >= 25 && mix.windows.length <= 60, 'windows: ' + mix.windows.length);
  for (const [x, y] of mix.windows) assert.ok(x > 0 && x < 1 && y > 0 && y < 1);
  assert.deepEqual(ROUTE_GEOMETRY['west:cyberhell'].ambient.windows, mix.windows);
  assert.equal(FRONTIER_MIX['th:asia'].windows, null); assert.equal(FRONTIER_MIX['asia:west'].windows, null);
  // the three buildings, where they stand on the 3344x1882 picture (pavilion left, merchant house top right, colosseum in the middle)
  const near = (cx, cy, r) => mix.windows.filter(([x, y]) => Math.hypot(x * 3344 - cx, y * 1882 - cy) < r).length;
  assert.ok(near(450, 540, 260) >= 4, 'pavilion'); assert.ok(near(2620, 580, 120) >= 5, 'merchant house'); assert.ok(near(1700, 1100, 360) >= 15, 'colosseum');
});

test('window glow: drawn on the lit spots, breathes slowly (a few percent), is the same warm sprite as the torches, and is still under reduced motion', () => withDoc(() => {
  const a = ROUTE_GEOMETRY['west:cyberhell'].ambient;
  const frame = (time, extra = {}) => { const r = recorder(); drawFrontierAmbient(r.ctx, { w:1672, h:941, time, ...a, mist:null, snowFog:false, snowAreas:null, rainAreas:null, torches:null, ...extra }); return r.calls.filter(c => c[0] === 'drawImage'); };
  const w0 = frame(1000), w1 = frame(1650);
  assert.equal(w0.length, mix.windows.length, 'one glow per window (the whole picture is in view)');
  const alphas0 = w0.map(c => c[c.length - 1]), alphas1 = w1.map(c => c[c.length - 1]);
  assert.notDeepEqual(alphas0, alphas1, 'the glow breathes');
  for (const al of [...alphas0, ...alphas1]) assert.ok(al > .2 && al < .36, 'gentle: ' + al);
  assert.ok(Math.max(...alphas0) - Math.min(...alphas0) < .1, 'soft spread between windows');
  assert.equal(frame(1000, { reduced:true }).length, 0, 'reduced motion: nothing is drawn');
  const t = frame(1000, { windows:null, torches:a.torches }); assert.equal(t.length, mix.torches.length, 'torch glows still one per torch');
  const both = frame(1000, { torches:a.torches }); assert.equal(both.length, mix.torches.length + mix.windows.length);
  // a window off screen is skipped
  const part = recorder(); part.ctx.getTransform = () => ({ a:1, d:1, e:-1000, f:0 }); part.ctx.canvas = { width:300, height:941 };
  drawFrontierAmbient(part.ctx, { w:1672, h:941, time:1000, ...a, mist:null, snowFog:false, snowAreas:null, rainAreas:null, torches:null });
  const n = part.calls.filter(c => c[0] === 'drawImage').length; assert.ok(n > 0 && n < mix.windows.length, 'only the windows in view: ' + n);
}));
