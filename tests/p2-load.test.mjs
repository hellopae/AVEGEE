// P2 (4 Dec 2026): the load fixes.  Q4 chunk loader (spawn chunks prefetched + adopted, no 15 s kill, preview survives a GPU loss), Q2 gpu-hold, Q3 30 Hz, Q5 gate, room painting.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const flush = async () => { for (let i = 0; i < 20; i++) await Promise.resolve(); };

test('Q4: the first view of a town is six chunks around the dais (1791 x 981 window), nearest first, for every zone', async () => {
  const t = await import('../src/town-terrain.js?p2-spawn');
  for (const zone of ['th', 'asia', 'west', 'cyberhell']) {
    const list = t.townSpawnChunks(zone, 1);
    assert.equal(list.length, 6, zone);
    assert.ok(list.every(c => c.url === t.townChunkUrl(c.row, c.col, zone)));
    assert.deepEqual([...new Set(list.map(c => c.row))].sort(), [3, 4]);
    assert.equal(list[0].url, t.townChunkUrl(list[0].row, list[0].col, zone));
  }
  assert.ok(t.townSpawnChunks('th', 1.43).length > 6, 'a bigger window asks for more');
});

test('Q4: a prefetched chunk is adopted by the camera - one request for the file, not two - and the long download budget (60 s) replaces the 15 s kill', async () => {
  const src = read('src/town-terrain.js');
  assert.match(src, /CHUNK_TIMEOUT_MS = 60000/);
  assert.doesNotMatch(src, /CHUNK_TIMEOUT_MS = 15000/);
  const urls = []; let n = 0;
  const original = { Image: globalThis.Image, document: globalThis.document, HTMLImageElement: globalThis.HTMLImageElement };
  class FakeImage { naturalWidth = 4; naturalHeight = 4; set src(v) { urls.push(v); this._src = v; queueMicrotask(() => this.onload?.()); } get src() { return this._src; } decode() { return Promise.resolve(); } }
  globalThis.Image = FakeImage; delete globalThis.HTMLImageElement; globalThis.document = undefined;   // no document: prepareTownLighting returns at once
  try {
    const t = await import('../src/town-terrain.js?p2-adopt');
    const got = await t.prefetchTownGround('th', { w: 1791, h: 981 }); await flush();
    assert.equal(got, 6); assert.equal(urls.length, 6);
    const ctx = { canvas: { width: 700, height: 500 }, save() {}, restore() {}, drawImage() {}, getTransform: () => ({ a: 1, d: 1, b: 0, c: 0, e: -1600, f: -800 }) };
    const before = urls.length; t.drawTownTerrain(ctx, null, 0, true); await flush();
    const asked = urls.slice(before).filter(u => /\/r\d+-c\d+\.webp/.test(u));
    const dup = asked.filter(u => urls.slice(0, before).includes(u));
    assert.ok(t.townTerrainStats().loading + t.townTerrainStats().ready > 0, 'the camera did ask for chunks');
    assert.equal(dup.length, 0, 'a chunk that the loading page fetched is not requested again: ' + dup.join(','));
  } finally { Object.assign(globalThis, original); for (const k of Object.keys(original)) if (original[k] === undefined) delete globalThis[k]; }
});

test('Q4: townGroundWaiting is true only while the camera shows the preview for missing sharp chunks (the background load pauses then)', async () => {
  const t = await import('../src/town-terrain.js?p2-wait');
  assert.equal(t.townGroundWaiting(), false);
  const pre = read('src/preload.js');
  assert.match(pre, /townGroundWaiting\(\) \|\| introVideoNeedsBandwidth\(\)/);
  assert.match(pre, /prefetchTownGround\(zone\)/);
});

test('S3: the preview is not thrown away on a GPU loss, and the loss is logged once', () => {
  const src = read('src/town-terrain.js');
  const reset = src.slice(src.indexOf("registerGpuLossReset('town-terrain'"), src.indexOf('export const lossLog'));
  assert.doesNotMatch(reset, /st\.preview\s*=\s*null/);
  assert.match(reset, /console\.warn\('\[avegee\] ground reset after a GPU loss/);
  const rec = read('src/gpu-recovery.js');
  assert.match(rec, /map canvas context LOST/); assert.match(rec, /map canvas context restored/);
  assert.match(read('src/fluid-shader.js'), /fluid-shader WebGL context LOST/);
});

test('Q2: gpu-hold takes no whole-canvas read-back on the main thread: createImageBitmap + a worker, one copy per 20 s, only when the map is on show', () => {
  const hold = read('src/gpu-hold.js');
  assert.match(hold, /createImageBitmap\(cv, \{ resizeWidth/);
  assert.match(hold, /gpu-hold-worker\.js/);
  assert.match(read('src/gpu-hold-worker.js'), /convertToBlob/);
  assert.match(read('src/ui.js'), /canSnap: \(\) => started && groundPainted\(\)/);
});

test('Q3: the fluid shader and the painted fluid layers run 30 Hz at most in High graphics in every zone (real time, not frames), resolution untouched', async () => {
  const fx = read('src/town-fluid-fx.js'), sh = read('src/fluid-shader.js');
  assert.match(fx, /baseMs: SHADER_BASE_MS \}/); assert.doesNotMatch(fx, /baseMs: cfg\.shaderOnly/);
  assert.match(fx, /fluidMs = Math\.max\(graphicsProfile\(\)\.fluidIntervalMs, SHADER_BASE_MS\)/);
  assert.match(sh, /fluidMs = Math\.max\(fluidMs, h\.baseMs \|\| 0\);/);
  assert.match(sh, /profMs \? SHADER_MAX_SCALE_PERFORMANCE : SHADER_MAX_SCALE/, 'the resolution rule is the old one');
  const g = await import('../src/graphics-setting.js');
  assert.equal(g.GRAPHICS_PROFILES.high.mapDprCap, 2, 'P2 does not touch the map resolution');
});

test('Q5: the first-generation stations that zone 1 never draws leave the blocking tier; every renderer exterior stays', async () => {
  const { zoneTiers, moveUnusedStationsToLate } = await import('../src/asset-preload.js');
  const { withTownStartupAssets, townStartupAssets } = await import('../src/town-startup.js');
  const catalog = JSON.parse(read('img/preload-catalog.json'));
  const base = withTownStartupAssets(zoneTiers(catalog, 'th', 'th', { firstRun: true }), 'th');
  const out = moveUnusedStationsToLate(base, townStartupAssets('th'));
  for (const gone of ['img/map-v5/st-sala-th.webp', 'img/map-v5/st-sawan-th.webp', 'img/map-v5/st-krajok-th.webp'])
    { assert.ok(base.critical.includes(gone), gone + ' was in the gate'); assert.ok(!out.critical.includes(gone)); assert.ok(out.late.includes(gone), 'still downloaded, last'); }
  for (const url of townStartupAssets('th')) assert.ok(out.critical.includes(url), 'renderer exterior stays: ' + url);
  assert.ok(out.critical.includes('img/map-v5/st-dab-th.webp') && out.critical.includes('img/map-v5/st-sala-th-v2.webp'));
  assert.equal(out.critical.length + out.late.length, base.critical.length + base.late.length, 'nothing is dropped');
  assert.match(read('index.html'), /<video id="splash-video"[^>]*preload="none"/);
});

test('Q5: the pictures of the blocking tier are kept decoded and the renderer asks for them before it makes its own request', () => {
  assert.match(read('src/preload.js'), /for \(const url of startup\.critical\) if \(\/\^img\\\/\/\.test\(url\)\) startupUrls\.add\(url\)/);
  assert.match(read('src/yama-animation.js'), /const kept=startupImage\(src\)/);
  assert.match(read('src/art.js'), /const ready = startupImage\(src\)/);
});

test('room: a painting is requested and decoded once, when Yama walks up to the door', async () => {
  const made = [];
  class FakeImage { complete = false; naturalWidth = 0; constructor() { made.push(this); } set src(v) { this._src = v; } get src() { return this._src; } decode() { this.decoded = (this.decoded || 0) + 1; return Promise.resolve(); } addEventListener(k, f) { this.l = f; } }
  const saved = globalThis.Image; globalThis.Image = FakeImage;
  try {
    const { warmRoomArt } = await import('../src/room.js?p2-room');
    warmRoomArt('img/rooms-wide/th-sala.webp'); warmRoomArt('img/rooms-wide/th-sala.webp');
    assert.equal(made.length, 1, 'one request');
    made[0].complete = true; made[0].naturalWidth = 10; made[0].l?.(); await flush();
    assert.equal(made[0].decoded, 1, 'one decode');
  } finally { globalThis.Image = saved; }
  assert.match(read('src/ui.js'), /warmNearRooms\(now\);/);
});
