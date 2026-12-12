import {revisedImageUrl} from '../src/asset-preload.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { carryRow, drawWorker, workerCargoAssets, workerCarryAssets, workerRow } from '../src/workers.js';
import { zoneTiers } from '../src/asset-preload.js';
import { WORKER_RIGS } from '../src/worker-rig-assets.js';
import { assertModuleRelease } from './helpers/release-imports.mjs';

const zones = ['th', 'asia', 'west', 'cyberhell'];
const variants = [
  ['', { meal: true }, workerCarryAssets],
  ['-thorns', { cargo: 'ngiwWood' }, zone => workerCargoAssets(zone, 'ngiwWood')],
  ['-shards', { cargo: 'dabShards' }, zone => workerCargoAssets(zone, 'dabShards')],
];
const directions = [
  ['side', 1, 'side'],
  ['side', -1, 'side-left'],
  ['down', -1, 'down'],
  ['up', 1, 'up'],
];
const read = path => readFileSync(new URL('../' + path, import.meta.url));
const json = path => JSON.parse(read(path));

test('TW1: all 12 carry strips use the registered four-direction layout and background preload', () => {
  const catalog = json('img/preload-catalog.json');
  for (const zone of zones) {
    const { background } = zoneTiers(catalog, zone);
    for (const [suffix, , assets] of variants) {
      const stem = `img/workers/worker-${zone}-carry${suffix}-v1`;
      const { image, metadata } = assets(zone);
      assert.equal(image, stem + '.webp');
      assert.equal(metadata, stem + '.json');
      const meta = json(metadata);
      assert.equal(meta.image, image.split('/').at(-1));
      assert.equal(meta.enabled, true);
      assert.equal(meta.frames, 8);
      assert.equal(meta.cell, 320);
      assert.deepEqual(meta.foot, [160, 320]);
      assert.deepEqual(meta.rows.map(({ dir, row }) => [dir, row]), directions.map(([, , dir], row) => [dir, row]));
      for (const row of meta.rows) assert.equal(row.order.length, 8);
      const webp = read(image);
      assert.equal(webp.toString('ascii', 0, 4), 'RIFF');
      assert.equal(webp.toString('ascii', 8, 12), 'WEBP');
      if (webp.toString('ascii', 12, 16) === 'VP8L') {
        const header = webp.readUInt32LE(21);
        assert.equal((header & 0x3fff) + 1, 2560);
        assert.equal(((header >>> 14) & 0x3fff) + 1, 1280);
        assert.ok(header & (1 << 28), `${image} has alpha`);
      } else {
        assert.equal(webp.toString('ascii', 12, 16), 'VP8X');
        assert.equal(webp.readUIntLE(24, 3) + 1, 2560);
        assert.equal(webp.readUIntLE(27, 3) + 1, 1280);
        assert.ok(webp[20] & 0x10, `${image} has alpha`);
      }
      assert.ok(catalog.zones[zone].includes(image));
      assert.ok(background.includes(image));
    }
  }
  assert.equal(workerCarryAssets('unknown'), null);
  assert.equal(workerCargoAssets('th', 'unknown'), null);
});

function mockRenderer(t, { missingMetadata = false, missingImage = false } = {}) {
  t.mock.method(globalThis, 'fetch', async path => ({
    ok: !missingMetadata,
    json: async () => json(path),
  }));
  const originalImage = Object.getOwnPropertyDescriptor(globalThis, 'Image');
  globalThis.Image = class {
    set src(path) {
      this.path = path;
      const strip = path.includes('-carry');
      this.complete = true;
      this.naturalWidth = strip ? (missingImage ? 0 : 2560) : 1200;
      this.naturalHeight = strip ? 1280 : 1200;
    }
  };
  t.after(() => {
    if (originalImage) Object.defineProperty(globalThis, 'Image', originalImage);
    else delete globalThis.Image;
  });
  const calls = [];
  const ctx = {
    save() {}, restore() {}, beginPath() {}, ellipse() {}, fill() {}, translate() {}, scale() {},
    drawImage(...args) { calls.push(args); },
  };
  return { ctx, calls };
}

const settle = () => new Promise(resolve => setImmediate(resolve));

test('TW1: live renderer crops the requested facing and freezes a stopped worker on frame zero', async t => {
  const { drawWorker: draw } = await import('../src/workers.js?tw1-ready');
  const { ctx, calls } = mockRenderer(t);
  for (const homeZone of zones) for (const [, state, assets] of variants) {
    const w = { homeZone, x: 100, y: 180, ...state };
    const { image, metadata } = assets(homeZone);
    const { frameMs } = json(metadata);
    draw(ctx, w, 0);
    await settle();
    for (const [row, [heading, face]] of directions.entries()) {
      assert.equal(carryRow({ heading, face }), row);
      for (const moving of [true, false]) {
        calls.length = 0;
        draw(ctx, { ...w, heading, face, moving }, 3 * frameMs, 48);
        assert.equal(calls.length, 1);
        const [im, sx, sy, sw, sh, dx, dy, dw, dh] = calls[0];
        assert.equal(im.path, image);
        assert.deepEqual([sx, sy, sw, sh], [moving ? 3 * 320 : 0, row * 320, 320, 320]);
        assert.equal(dx + dw / 2, w.x);
        assert.equal(dy + dh, w.y);
      }
    }
  }
});

for (const missing of ['Metadata', 'Image']) {
  test(`TW1: unavailable cargo ${missing.toLowerCase()} falls back to the original row`, async t => {
    const { drawWorker: draw } = await import(`../src/workers.js?tw1-missing-${missing}`);
    const { ctx, calls } = mockRenderer(t, { [`missing${missing}`]: true });
    for (const homeZone of zones) for (const [cargo, row] of [['ngiwWood', 10], ['dabShards', 11]]) {
      const w = { homeZone, cargo, heading: 'up', face: 1, moving: true, x: 100, y: 180 };
      assert.equal(workerRow(w, true), row);
      draw(ctx, w, 320);
      await settle();
      calls.length = 0;
      draw(ctx, w, 320);
      const { walk, work } = WORKER_RIGS[homeZone];
      const page = walk.rows[row] ? walk : work;
      const parts = page.rows[row][2];
      assert.equal(calls.length, parts.length);
      for (const [i, [im, ...args]] of calls.entries()) {
        assert.equal(im.path, revisedImageUrl(page.src));
        assert.deepEqual(args.slice(0, 4), parts[i].slice(0, 4));
      }
    }
  });
}

test('TW1: release entry and import aliases agree on the cache versions', () => {
  assertModuleRelease('src/ui.js', undefined, null, { entry: true });
  assertModuleRelease('src/preload.js', undefined, 'src/ui.js', { entry: true });
  assertModuleRelease('src/scene.js', undefined, 'src/ui.js');
  assertModuleRelease('src/workers.js', undefined, 'src/scene.js');
});
