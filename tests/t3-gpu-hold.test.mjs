// T3/13: the last picture stays over the canvas while the ground is baked again after a GPU loss (no black screen)
// P2: the copy is no longer a full read-back every 2.5 s: the timer only looks at the clock; the first copy comes after HOLD_FIRST_MS, then one per HOLD_MAX_AGE_MS (+ one when the tab is hidden)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createFrameHold, HOLD_EVERY_MS, HOLD_FADE_MS, HOLD_MAX_AGE_MS, HOLD_FIRST_MS } from '../src/gpu-hold.js';
import { watchGraphicsLoss } from '../src/gpu-recovery.js';
const fakeDoc = () => {
  const made = [];
  const el = tag => { const e = { tag, style: {}, hidden: false, width: 0, height: 0, setAttribute() {}, remove() { this.removed = true; }, getContext: () => ({ drawImage() { draws++; } }), toBlob(cb) { cb({ size: 1 }); }, insertAdjacentElement(_, n) { this.after = n; } }; made.push(e); return e; };
  let draws = 0;
  return { doc: { createElement: el, hidden: false }, made, draws: () => draws };
};
test('T3/13 + P2: nothing to show before the first snapshot; the timer takes it after HOLD_FIRST_MS and then at most once per HOLD_MAX_AGE_MS', () => {
  globalThis.URL ??= {}; URL.createObjectURL = () => 'blob:x'; URL.revokeObjectURL = () => {};
  globalThis.Image = class { decode() { return Promise.resolve(); } };
  const savedBitmap = globalThis.createImageBitmap; delete globalThis.createImageBitmap;   // the synchronous fallback is what node has; the async path is measured in the browser
  const { doc, draws } = fakeDoc(); const timers = []; let every, clock = 0;
  const cv = { width: 390, height: 844, offsetLeft: 8, offsetTop: 8, clientWidth: 374, clientHeight: 828, insertAdjacentElement() {} };
  const hold = createFrameHold(cv, { doc, setTimer: (f, ms) => timers.push([f, ms]), setEvery: f => { every = f; return 1; }, clearEvery() {}, now: () => clock });
  assert.equal(hold.show(), false, 'no picture yet: shows nothing (and nothing breaks)');
  every();   // a 2.5 s tick right after start: only the clock is looked at
  assert.equal(draws(), 0, 'no pixel work before HOLD_FIRST_MS');
  clock = HOLD_FIRST_MS; every();
  assert.equal(draws(), 1, 'the first small copy');
  return Promise.resolve().then(() => Promise.resolve()).then(() => {
    assert.equal(hold.state.snapshots, 1);
    clock += HOLD_EVERY_MS; every(); every();
    assert.equal(draws(), 1, 'a 2.5 s tick does not copy again');
    clock += HOLD_MAX_AGE_MS; every();
    assert.equal(draws(), 2, 'one fresh copy per HOLD_MAX_AGE_MS');
    if (savedBitmap) globalThis.createImageBitmap = savedBitmap;
  });
});
test('T3/13: the frame hold is wired: shown on context loss, faded out when the ground is painted, no read-back on the 2.5 s timer (P2)', () => {
  assert.equal(HOLD_EVERY_MS, 2500); assert.equal(HOLD_FADE_MS, 200); assert.ok(HOLD_MAX_AGE_MS >= 15000, 'a whole-canvas copy at most every 15 s or so');
  const ui = readFileSync(new URL('../src/ui.js', import.meta.url), 'utf8');
  assert.match(ui, /createFrameHold\(cv, \{ canSnap: \(\) => started && groundPainted\(\) \}\)/);
  assert.match(ui, /onLost: \(\) => gpuHold\.show\(\), onRebuilt: \(\) => \{\s*gpuHold\.hideWhen\(groundPainted\)/);
  assert.match(ui, /m === 'detail' \|\| \(m === 'overview' && !!townTerrainImage\(\)\)/);
  const hold = readFileSync(new URL('../src/gpu-hold.js', import.meta.url), 'utf8');
  assert.doesNotMatch(hold, /requestAnimationFrame/, 'no per-frame work');
  assert.doesNotMatch(hold, /getImageData/, 'no pixel read');
});
test('P2: a worker encode error takes a synchronous snapshot and retires that worker', async t => {
  let terminations = 0;
  const overrides = {
    Image: class { decode() { return Promise.resolve(); } },
    OffscreenCanvas: class {},
    createImageBitmap: async () => ({ close() {} }),
    Worker: class {
      postMessage({ id }) {
        queueMicrotask(() => this.onmessage({ data: { id, error: 'No worker 2D context' } }));
      }
      terminate() { terminations++; }
    }
  };
  const entries = Object.entries(overrides);
  const originals = entries.map(([key]) => [key, Object.getOwnPropertyDescriptor(globalThis, key)]);
  for (const [key, value] of entries) Object.defineProperty(globalThis, key, { configurable:true, writable:true, value });
  t.mock.method(URL, 'createObjectURL', () => 'blob:fallback');
  t.mock.method(URL, 'revokeObjectURL', () => {});
  const { doc } = fakeDoc();
  const cv = { width: 800, height: 600, insertAdjacentElement() {} };
  const hold = createFrameHold(cv, { doc, setEvery: () => 0, clearEvery() {} });
  try {
    hold.snapshotNow();
    await new Promise(resolve => setImmediate(resolve));
    assert.deepEqual([hold.state.async, hold.state.sync, hold.state.hasPicture], [1, 1, true]);
    assert.equal(terminations, 1);
    hold.snapshotNow();
    assert.deepEqual([hold.state.async, hold.state.sync], [1, 2]);
  } finally {
    hold.destroy();
    for (const [key, descriptor] of originals) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    }
  }
});
test('T3/13: gpu-recovery calls the hooks (lost, rebuilt) around the rebuild', () => {
  const calls = []; const handlers = {};
  const canvas = { addEventListener: (k, f) => { handlers[k] = f; }, removeEventListener() {} };
  watchGraphicsLoss(canvas, { onLost: () => calls.push('lost'), rebuild: () => ({ failed: [] }), onRebuilt: () => calls.push('rebuilt'), recover: () => calls.push('reload'), storage: { getItem: () => null, setItem() {} }, setTimer: () => {} });
  handlers.contextlost(); handlers.contextrestored();
  assert.deepEqual(calls, ['lost', 'rebuilt']);
});
