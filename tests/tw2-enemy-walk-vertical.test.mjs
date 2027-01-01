import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {ENEMY_VERTICAL_ART, ENEMY_WALK_ART} from '../src/enemy-walk-assets.js';
import {assetTier} from '../src/asset-preload.js';
import {drawDungeonEnemyWalk} from '../src/dungeon-view.js';
import {decodeRGBA} from './helpers/decode-rgba.mjs';
import {imageMeta} from './helpers/image-meta.mjs';
import {assertModuleRelease} from './helpers/release-imports.mjs';

const pathFor = key => `img/enemy-walk-vertical/${key}.webp`;

test('all 17 monsters have transparent 4×2 sheets with distinct poses and a grounded pivot', () => {
  assert.equal(ENEMY_VERTICAL_ART.size, 17);
  assert.deepEqual(ENEMY_VERTICAL_ART, ENEMY_WALK_ART);
  for (const key of ENEMY_VERTICAL_ART) {
    const path = pathFor(key);
    assert.ok(imageMeta(readFileSync(path)).hasAlpha, path);
    const {w, h, out} = decodeRGBA(path);
    assert.deepEqual([w, h], [896, 400], path);
    for (const row of [0, 1]) {
      const poses = new Set();
      for (let col = 0; col < 4; col++) {
        const hash = createHash('sha256');
        let bottom = -1, visible = 0;
        for (let y = 0; y < 200; y++) {
          const start = ((row * 200 + y) * w + col * 224) * 4;
          const line = out.subarray(start, start + 224 * 4);
          hash.update(line);
          assert.equal(line[3] | line.at(-1), 0, `${key} cell has transparent sides`);
          for (let x = 3; x < line.length; x += 4) {
            if (line[x] > 40) {
              visible++;
              bottom = y;
            }
          }
        }
        assert.ok(visible > 200 && visible < 224 * 200 * .85, key);
        assert.ok(bottom >= 195 && bottom <= 199, `${key} aligns to its cell baseline`);
        poses.add(hash.digest('hex'));
      }
      assert.equal(poses.size, 4, `${key} row ${row} has four distinct poses`);
    }
  }
});

test('frontier walk chooses down/up rows at the shared gait phase and keeps the side fallback', t => {
  const requests = new Map();
  const previousImage = globalThis.Image;
  globalThis.Image = class {
    set src(url) { this.url = url; requests.set(url, this); }
    finish(w, h) { this.naturalWidth = w; this.naturalHeight = h; this.onload(); }
  };
  t.after(() => {
    if (previousImage === undefined) delete globalThis.Image;
    else globalThis.Image = previousImage;
  });
  const draws = [], scales = [];
  const noop = () => {};
  const ctx = {
    drawImage: (image, ...rect) => draws.push([image.url, ...rect]),
    scale: (x, y) => scales.push([x, y]),
    save: noop, restore: noop, translate: noop, beginPath: noop, ellipse: noop, fill: noop,
  };
  const key = 'mob-pret', vertical = pathFor(key), side = `img/${key}-walk.webp`;
  const draw = (dx, dy, reduced = false, mob = key) => {
    draws.length = scales.length = 0;
    return drawDungeonEnemyWalk(ctx, mob, 100, 200, 50, 840, dx, dy, reduced);
  };

  assert.equal(draw(1, 2, true), false);
  assert.equal(requests.size, 0, 'reduced motion skips both walk sheets');
  assert.equal(draw(1, 2, false, 'mob-test-missing'), false);
  assert.equal(requests.size, 0, 'an unknown key starts no requests');
  assert.equal(draw(5, 6), false, 'the threshold itself is side-on');
  assert.ok(!requests.has(vertical));
  requests.get(side).finish(2048, 512);
  assert.equal(draw(1, 2), true, 'an unloaded vertical sheet falls back to the side sheet');
  assert.deepEqual(draws, [[side, 1536, 0, 512, 512, -25, -50, 50, 50]]);
  requests.get(vertical).finish(896, 400);

  assert.equal(draw(1, 2), true);
  assert.deepEqual(draws, [[vertical, 672, 0, 224, 200, 72, 150, 56, 50]]);
  assert.equal(draw(1, -2), true);
  assert.deepEqual(draws, [[vertical, 672, 200, 224, 200, 72, 150, 56, 50]]);
  assert.equal(draw(-5, 6), true);
  assert.deepEqual(draws, [[side, 1536, 0, 512, 512, -25, -50, 50, 50]]);
  assert.deepEqual(scales, [[-1, 1]]);
  ENEMY_VERTICAL_ART.delete(key);
  try {
    assert.equal(draw(1, -2), true, 'a missing vertical sheet keeps the side gait');
    assert.deepEqual(draws, [[side, 1536, 0, 512, 512, -25, -50, 50, 50]]);
  } finally {
    ENEMY_VERTICAL_ART.add(key);
  }
  assert.equal(draw(1, 2, true), false);
  assert.deepEqual(draws, []);
});

test('all enemy vertical sheets preload in the background and modules use their release URLs', () => {
  const catalog = JSON.parse(readFileSync('img/preload-catalog.json', 'utf8'));
  for (const key of ENEMY_VERTICAL_ART) {
    const path = pathFor(key);
    assert.ok(catalog.shared.includes(path), path);
    assert.equal(assetTier(path).tier, 1, path);
  }
  for (const [module, importer] of [
    ['enemy-walk-assets', 'art'], ['art', 'dungeon-view'], ['dungeon-view', 'ui'], ['preload', 'ui'],
  ]) {
    const version = module === 'art' ? /-20261211-tw2-sr2-dr1b1-sd5(?:-[a-z0-9]+)*$/ : /-20261211-tw2(?:-tj2)?(?:-dr1b1(?:-[a-z]+)?)*(?:-dr1b2)?(?:-av4dec14)?(?:-sd5(?:-sd7)?)?(?:-[a-z0-9]+)*$/;
    const url = assertModuleRelease(`src/${module}.js`, undefined, `src/${importer}.js`);
    assert.match(url, version);
    if (module === 'preload') assert.match(url, /-dr1b2-sd5-sd7(?:-[a-z0-9]+)*$/);
  }
  assert.match(assertModuleRelease('src/ui.js', undefined, null, {entry:true}), /-20261211-tw2(?:-tj2)?(?:-dr1b1(?:-[a-z]+)?)*-dr1b2-tw3c-tw3d-tw3e(?:-fa2b?)?(?:-fa2c)?(?:-fa2d)?(?:-fa2e)?(?:-fa2f)?-av4dec14-tv5r1a-tv5r1b-tv5r1c-tv6p-tv6p1b(?:-tv6v(?:-tv6w(?:-tv6p2-tv6r3-sd5-sd7)?)?)?(?:-fb5b1)?(?:-sf1)?(?:-cb1)?(?:-[a-z0-9]+)*$/);
});
