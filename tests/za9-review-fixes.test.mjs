// ZA9 review (Dale, 23 Dec 2026): what had to be right before the zone 1 work went to main.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const ui = readFileSync(new URL('../src/ui.js', import.meta.url), 'utf8');
const between = (a, b) => ui.slice(ui.indexOf(a), ui.indexOf(b, ui.indexOf(a)));

function road(state) {   // the page's own code, with its surroundings replaced
  const src = between('let resumeRoad = null;', 'function keepRoadBehind()'), ticks = [];
  const api = new Function('g', 'dlg', 'heroProfile', 'rewardOpen', 'storyPlaying', 'dungeonStatus', 'setInterval', 'clearInterval',
    src + ';return { standOnRoad, offRoad, onBorderRoad, roadBusy };')(state.g, state.dlg, { hidden:true }, false, false, () => state.route,
    fn => ticks.push(fn), id => { if (id) ticks[id - 1] = null; });
  return { ...api, tick:n => { for (let i = 0; i < n; i++) ticks.at(-1)?.(); } };
}
const fresh = () => ({ g:{ zoneTravel:{active:{}}, storyQueue:[], notices:[] }, dlg:{ open:true }, route:{} });

test('1: the border road does not stay behind windows of the town', () => {
  const s = fresh(), r = road(s);
  r.standOnRoad(); assert.equal(r.onBorderRoad(), true);
  r.tick(20); assert.equal(r.onBorderRoad(), true, 'as long as its window is open');
  s.dlg.open = false; s.g.battle = {}; r.tick(20); assert.equal(r.onBorderRoad(), true, 'a fight met on the road');
  s.g.battle = null; s.g.storyQueue = [1]; r.tick(20); assert.equal(r.onBorderRoad(), true, 'a story told on the road');
  s.g.storyQueue = []; r.tick(4); assert.equal(r.onBorderRoad(), false, 'back in the town');
  r.standOnRoad(); s.dlg.open = true; s.g.pendingRecovery = {}; r.tick(1); s.g.pendingRecovery = null;
  assert.equal(r.onBorderRoad(), false, 'beaten on the road, woken in the tea house');
  assert.match(between('function openDungeon()', "'dungeon-dialog'"), /if\(!roadBusy\(\)\)offRoad\(\);/, 'Esc on the road: at once');
});

test('2: a preloaded picture is read from its file, never from the blob address that was taken back', async () => {
  const keep = ['window', 'caches', 'Image', 'fetch'].map(k => [k, Object.getOwnPropertyDescriptor(globalThis, k)]);
  const create = URL.createObjectURL, revoke = URL.revokeObjectURL, asked = [];
  const file = () => ({ ok:true, headers:{}, blob:async () => 'bytes', clone:file });
  const put = (k, value) => Object.defineProperty(globalThis, k, { value, configurable:true, writable:true });
  put('window', globalThis);
  put('caches', { open:async () => ({ match:async u => { asked.push(u); return file(); }, put:async () => {} }) });
  put('Image', class { set src(v) { this._s = v; if (v) queueMicrotask(() => this.onload?.()); } get src() { return this._s; } });
  put('fetch', async u => { assert.ok(!String(u).startsWith('blob:'), 'fetched ' + u); return file(); });
  URL.createObjectURL = () => 'blob:one'; URL.revokeObjectURL = () => {};
  try {
    const { loadImage, imageBytes } = await import('../src/asset-preload.js');
    const image = await loadImage('img/x.webp');
    assert.equal(image.src, 'blob:one');
    asked.length = 0;
    assert.equal(await imageBytes(image), 'bytes');
    assert.match(asked[0], /^img\/x\.webp/);
    assert.equal(await imageBytes({ src:'blob:unknown' }), null, 'nothing to ask for');
  } finally {
    URL.createObjectURL = create; URL.revokeObjectURL = revoke;
    for (const [k, d] of keep) d ? Object.defineProperty(globalThis, k, d) : delete globalThis[k];
  }
});

test('4: a dash that is broken off while it prepares gives the commands back', () => {
  const start = between('const runDash = async (', '// Both measurements include the walk to centre');
  assert.equal((start.match(/if \(g\.battle !== b \|\| !dlg\.open\) return;/g) || []).length, 0);
  assert.equal((start.match(/if \(g\.battle !== b \|\| !dlg\.open\) \{ b\.commandBusy = false; dash = null; phase = null; return; \}/g) || []).length, 4);
});
