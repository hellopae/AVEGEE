import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../src/dungeon-view.js', import.meta.url), 'utf8');
// The two road views: a slow frame walks its whole time, in slices.
const body = src.match(/const advance=ms=>\{(.*)\};\n/)[1];
const advance = (ms, update = () => {}, destroyed = false) => Function('ms', 'update', 'destroyed', body)(ms, update, destroyed);

test('FPS54: a road frame of any length walks its real time in slices of 50 ms', () => {
  for (const ms of [0, 16, 50, 120, 250]) {
    const seen = [];
    advance(ms, s => seen.push(s));
    assert.equal(seen.reduce((a, b) => a + b, 0), ms);
    assert.ok(seen.every(s => s <= 50));
  }
});
test('FPS54: both road frame loops use the shared catch-up limit, not a 50 ms cut', () => {
  assert.doesNotMatch(src, /Math\.min\(50,t-last\)/);
  assert.equal(src.match(/Math\.min\(WALK_MAX_CATCHUP_MS,t-last\)/g).length, 2);
  assert.equal(src.match(/advance\(dt\);if\(destroyed\)return;/g).length, 2);
});
