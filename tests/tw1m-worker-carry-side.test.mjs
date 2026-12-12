import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { zoneTiers } from '../src/asset-preload.js';

const zones = ['th', 'asia', 'west', 'cyberhell'];
const variants = {
  carry: { meal: true },
  thorns: { cargo: 'ngiwWood' },
  shards: { cargo: 'dabShards' },
};
const stem = zone => `img/workers/worker-${zone}-carry-side-${zone === 'th' ? 'v2' : 'v1'}`;
const read = path => readFileSync(new URL('../' + path, import.meta.url));
const json = path => JSON.parse(read(path));
const settle = () => new Promise(resolve => setImmediate(resolve));

test('TW1n: returning browsers load the updated worker module and only the v2 Thai side atlas', () => {
  const html = read('index.html').toString();
  const { imports } = JSON.parse(html.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
  assert.match(imports['./src/workers.js'], /[=-]tw1n(?:-|$)/);
  const catalog = json('img/preload-catalog.json');
  assert.deepEqual(catalog.zones.th.filter(path => path.includes('worker-th-carry-side-')),
    ['img/workers/worker-th-carry-side-v2.webp']);
});

test('TW1m: four zone-local lossless atlases with 24 padded right-facing frames each fit 5 MB', () => {
  const catalog = json('img/preload-catalog.json');
  let bytes = 0;
  for (const zone of zones) {
    const path = stem(zone) + '.webp';
    const webp = read(path);
    const metadata = stem(zone) + '.json';
    const meta = json(metadata);
    bytes += webp.length + read(metadata).length;
    assert.equal(meta.image, path.split('/').at(-1));
    assert.equal(webp.toString('ascii', 8, 16), 'WEBPVP8L');
    const header = webp.readUInt32LE(21);
    assert.equal(meta.width, (header & 0x3fff) + 1);
    assert.equal(meta.height, ((header >>> 14) & 0x3fff) + 1);
    assert.equal(meta.cell, 320);
    assert.deepEqual(meta.foot, [160, 320]);
    assert.deepEqual(Object.keys(meta.sets).sort(), Object.keys(variants).sort());
    assert.deepEqual(zones.filter(z => catalog.zones[z].includes(path)), [zone]);
    assert.ok(zoneTiers(catalog, zone).background.includes(path));
    const rects = [], p = meta.padding;
    assert.ok(p >= 2);
    for (const [kind, set] of Object.entries(meta.sets)) {
      assert.equal(set.frames.length, 8);
      assert.equal(set.scale, zone === 'th' && kind === 'carry' ? 1.041 : 1);
      for (const frame of set.frames) {
        assert.equal(frame.length, 6);
        assert.ok(frame.every(Number.isInteger));
        const [x, y, w, h, dx, dy] = frame;
        assert.ok(w > 0 && h > 0 && dx >= 0 && dx + w <= 320 && dy >= 0);
        assert.equal(dy + h, 320);
        assert.ok(x >= p && y >= p && x + w + p <= meta.width && y + h + p <= meta.height);
        for (const [a, b, c, d] of rects) {
          assert.ok(x + w + 2*p <= a || a + c + 2*p <= x || y + h + 2*p <= b || b + d + 2*p <= y);
        }
        rects.push(frame);
      }
    }
  }
  assert.ok(bytes <= 5_000_000, `${bytes} bytes`);
});

async function renderer(t, mode) {
  const { drawWorker } = await import('../src/workers.js?tw1m-' + mode);
  const images = new Map(), calls = [], flips = [], translations = [];
  const fetch = t.mock.method(globalThis, 'fetch', async path => {
    if (mode === 'offline' && path.includes('-carry-side-')) throw Error('unavailable');
    return { ok: true, json: async () => json(path) };
  });
  const original = globalThis.Image;
  globalThis.Image = class {
    set src(path) {
      this.path = path;
      this.complete = true;
      this.naturalWidth = 2560;
      this.naturalHeight = 1280;
      if (path.includes('-carry-side-')) {
        const { width, height } = json(path.replace('.webp', '.json'));
        this.naturalWidth = width;
        this.naturalHeight = height;
        this.complete = mode !== 'pending';
      }
      images.set(path, this);
    }
  };
  t.after(() => {
    if (original) globalThis.Image = original;
    else delete globalThis.Image;
  });
  const ctx = {
    save() {}, restore() {}, beginPath() {}, ellipse() {}, fill() {},
    translate(...args) { translations.push(args); },
    scale(...args) { flips.push(args); },
    drawImage(im, ...args) { calls.push([im.path, ...args]); },
  };
  function draw(w, height = 48, time = 1234) {
    calls.length = flips.length = translations.length = 0;
    drawWorker(ctx, { x: 93, y: 127, heading: 'side', moving: true, ...w }, time, height);
    return calls[0];
  }
  return { draw, calls, flips, translations, images, fetch };
}

test('TW1m: distance, render scale, wrap, stop, mirror and side to vertical transitions', async t => {
  const { draw, calls, flips, translations, fetch } = await renderer(t, 'ready');
  for (const homeZone of zones) {
    for (const [kind, state] of Object.entries(variants)) {
      const worker = { homeZone, ...state };
      const { frames, scale } = json(stem(homeZone) + '.json').sets[kind];
      draw(worker);
      await settle();
      for (const height of [48, 320]) {
        const k = height * scale / 320;
        for (const distance of [0, 23.99, 24.01, 72.1, 191.99, 192.01]) {
          const walkDistance = distance * k;
          const [x, y, w, h, dx, dy] = frames[Math.floor(distance / 24) % 8];
          for (const face of [1, -1]) {
            const [path, ...args] = draw({ ...worker, walkDistance, face }, height, face === 1 ? 0 : 9999);
            assert.equal(calls.length, 1);
            assert.equal(path, stem(homeZone) + '.webp');
            assert.deepEqual(args, [x, y, w, h, -160*k + dx*k, -320*k + dy*k, w*k, h*k]);
            assert.deepEqual(flips, face < 0 ? [[-1, 1]] : []);
            assert.deepEqual(translations, [[93, 127]]);
          }
        }
        assert.deepEqual(draw({ ...worker, moving: false, walkDistance: 76*k }, height).slice(1, 5), frames[0].slice(0, 4));
      }
      const base = `img/workers/worker-${homeZone}-carry${kind === 'carry' ? '' : '-' + kind}-v1`;
      const { frameMs, rows } = json(base + '.json');
      for (const [heading, row] of [['down', 2], ['up', 3]]) {
        const dh = 48 * rows[row].scale, dw = dh * 320 / 320;
        assert.deepEqual(draw({ ...worker, heading, face: -1, walkDistance: 0 }, 48, frameMs * 3),
          [base + '.webp', 960, row * 320, 320, 320, 93 - dw/2, 127 - dh, dw, dh]);
        assert.deepEqual(flips, []);
      }
    }
    assert.equal(fetch.mock.calls.filter(c => c.arguments[0] === stem(homeZone) + '.json').length, 1);
  }
});

for (const mode of ['pending', 'offline']) {
  test(`TW1m: ${mode} atlas uses original side rows and leaves unrelated cargo alone`, async t => {
    const { draw, images, fetch } = await renderer(t, mode);
    const w = { homeZone: 'th', cargo: 'ngiwWood', walkDistance: 14 };
    draw({ ...w, cargo: 'unknown' });
    assert.equal(fetch.mock.callCount(), 0);
    draw(w);
    await settle();
    const base = 'img/workers/worker-th-carry-thorns-v1';
    const { frameMs } = json(base + '.json');
    for (const face of [1, -1]) {
      assert.deepEqual(draw({ ...w, face }, 48, 2 * frameMs).slice(0, 5),
        [base + '.webp', 640, face === 1 ? 0 : 320, 320, 320]);
    }
    if (mode === 'pending') {
      const im = images.get(stem('th') + '.webp');
      im.complete = true;
      assert.equal(draw(w)[0], im.path);
      im.naturalWidth = 0;
      assert.equal(draw(w)[0], base + '.webp');
    }
  });
}
