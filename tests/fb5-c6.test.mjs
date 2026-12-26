import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { revisedImageUrl } from '../src/asset-preload.js';
import { storyOf } from '../src/story.js';
import { imageMeta } from './helpers/image-meta.mjs';
import { assertModuleRelease } from './helpers/release-imports.mjs';

test('EV2 and EV16 keep the original WebP dimensions and byte counts on the live story pages', () => {
  // story-th-04 was repainted on 26 Dec (Yama rams the big brother, both in SD proportions)
  for (const [key, index, path, bytes, tag] of [
    ['sita-phantom', 0, 'img/z1-events/cut-sita-phantom-ledger-th.webp', 666346, 'fb5c6'],
    ['th', 3, 'img/story-th-04.webp', 495694, 'sth26'],
  ]) {
    assert.equal(storyOf(key).pages[index].image, path);
    const file = readFileSync(path);
    assert.equal(file.length, bytes, path);
    assert.deepEqual(imageMeta(file), { format:'webp', width:1672, height:941, hasAlpha:false });
    assert.equal(revisedImageUrl(path), path + '?v=' + tag);
  }
});

test('FB5-C6 updates both preloader aliases and leaves adjacent panels alone', () => {
  assert.match(assertModuleRelease('src/asset-preload.js'), /-fb5c6\b/);
  for (const { image } of storyOf('th').pages.filter((_, i) => i !== 3)) {
    assert.doesNotMatch(revisedImageUrl(image), /fb5c6/);
  }
});
