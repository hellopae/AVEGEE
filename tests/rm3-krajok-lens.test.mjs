import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { drawTowerLens, towerLensImage, LENS_FOOT, MIRROR_ROOM_LAYOUT } from '../src/mirror-charge.js';
import { assertModuleRelease } from './helpers/release-imports.mjs';

test('RM3 loads the engraved lens only for the Thai tower', t => {
  const original = globalThis.Image;
  globalThis.Image = class {};
  t.after(() => { if (original) globalThis.Image = original; else delete globalThis.Image; });
  const art = towerLensImage('th');
  for (const zone of ['asia', 'west', 'cyberhell']) assert.equal(towerLensImage(zone), null);
  assert.equal(towerLensImage('th'), art);
  const file = readFileSync(new URL('../' + art.src, import.meta.url));
  assert.equal(file.toString('ascii', 8, 16), 'WEBPVP8L');
  const dimensions = file.readUInt32LE(21);
  assert.equal((dimensions & 0x3fff) + 1, 288);
  assert.equal(((dimensions >>> 14) & 0x3fff) + 1, 672);
  assert.ok(dimensions & (1 << 28), 'transparent sprite');
});

test('RM3 keeps glass round and registers the foot independently on room and drill canvases', () => {
  const { source } = MIRROR_ROOM_LAYOUT;
  const roomHeight = (LENS_FOOT[1] - source[1]) * 916 / (.022 * 1717);
  for (const h of [roomHeight, .14 / (.022 * 1.875), .14 / (.022 * 2.8)]) {
    for (const lit of [false, true]) {
      const draws = [], gradient = () => ({ addColorStop() {} });
      const ctx = new Proxy({
        createLinearGradient:gradient, createRadialGradient:gradient,
        drawImage:(_, sx, sy, sw, sh, x, y, w, height) => {
          draws.push({ x:u => x + (u-sx)*w/sw, y:v => y + (v-sy)*height/sh, scale:[w/sw, height/sh] });
        },
      }, { get:(obj, key) => obj[key] ?? (() => {}) });
      drawTowerLens(ctx, [1,-4], [0,0], h, 1, lit, {naturalWidth:288});
      const [post, rim] = draws;
      assert.deepEqual(rim.scale, [1/120, 1/120]);
      assert.ok(Math.hypot(rim.x(144), rim.y(156)) < 1e-9);
      assert.ok(Math.hypot(post.x(144), post.y(636)-h) < 1e-9);
      assert.ok(post.y(336) <= rim.y(348), 'shaft meets collar');
    }
  }
});

test('RM3 room, drill and entry use the same release for each changed module', () => {
  for (const file of ['ui', 'room', 'minigames/training/mirror', 'mirror-charge']) {
    assert.match(assertModuleRelease('src/'+file+'.js', undefined, null, {entry:file==='ui'}), /-rm3(?:-|$)/);
  }
});
