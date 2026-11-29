import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { drawWatsonScan, startWatsonScan, stopWatsonScan } from '../src/watson-scan.js';
import { imageMeta } from './helpers/image-meta.mjs';

test('WATSON-03 plays one scan at his standing foot anchor and then falls back to idle', testContext => {
  const source = 'img/z4-events/guard-watson03-scan-v1.webp';
  assert.deepEqual(imageMeta(readFileSync(source)), { format:'webp', width:960, height:768, hasAlpha:true });
  const calls = [];
  const guard = { x:40, y:60 };
  let image;
  globalThis.Image = class { constructor() { image = this; } };
  testContext.after(() => { delete globalThis.Image; });
  const ctx = {
    save(){},
    translate(x,y){ calls.push([x,y]); },
    scale(x,y){ calls.push([x,y]); },
    drawImage(...args){ calls.push(args); },
    restore(){}
  };

  startWatsonScan(guard);
  assert.equal(image.src, source);
  assert.equal(drawWatsonScan(ctx, guard, 168, -1, performance.now()), false, 'standing pose while decoding');
  image.naturalWidth = 960;
  assert.ok(drawWatsonScan(ctx, guard, 168, -1, 3000));
  assert.deepEqual(calls, [[40,60], [-1,1], [image,0,0,192,192,-96,-185,192,192]]);
  startWatsonScan(guard);
  assert.ok(drawWatsonScan(ctx, guard, 168, -1, 4599));
  assert.deepEqual(calls.at(-1).slice(1, 5), [768,576,192,192]);
  assert.equal(drawWatsonScan(ctx, guard, 168, -1, 4600), false);

  startWatsonScan(guard);
  stopWatsonScan(guard);
  assert.equal(drawWatsonScan(ctx, guard, 168, 1, 4700), false, 'return to idle when interrupted');
});
