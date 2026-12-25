import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { imageMeta } from './helpers/image-meta.mjs';
import { revisedImageUrl } from '../src/asset-preload.js';
import { yamaPoseSrc } from '../src/yama-animation.js';
import { castFireSrc } from '../src/yama-cast-fire.js';
import { weaponSheetFor } from '../src/yama-sword.js';

const PT3_TALK = 'img/talk/orochi-asia-normal.webp';   // drawn later (PT3): its own revision, checked below
test('31 WebPs have revisions and all outfits resolve to the event weapon', () => {
  globalThis.Image = class { complete = true; naturalWidth = 5120; };
  const paths = ['z2-events','soul-poses','talk','weapons','foe-combat-v1/boss-orochi-asia']
    .flatMap(dir => readdirSync('img/' + dir).map(file => 'img/' + dir + '/' + file))
    .filter(p => /orochi|susanoo|kusanagi/.test(p) && p !== PT3_TALK);
  for (const style of ['th','asia','west','cyberhell']) {
    const sheet = weaponSheetFor(style,'kusanagi');
    assert.equal(sheet.frames, 8);
    const slash = imageMeta(sheet.src);
    assert.deepEqual([slash.width,slash.height],[5120,640]);
    paths.push(sheet.src, yamaPoseSrc(style,'combat','kusanagi'), castFireSrc(style,'kusanagi'));
  }
  assert.equal(new Set(paths).size,31);
  assert.ok(imageMeta(PT3_TALK).hasAlpha); assert.match(revisedImageUrl(PT3_TALK), /\?v=\w+/);
  for (const path of paths) {
    const meta = imageMeta(path);
    assert.equal(meta.format,'webp');
    if (!path.includes('/cut-')) assert.ok(meta.hasAlpha,path);
    const redrawn = path.includes('/cut-') && !path.includes('deluge');
    assert.match(revisedImageUrl(path), redrawn ? /fb6d4/ : /fb5k1/, path);
  }
});
