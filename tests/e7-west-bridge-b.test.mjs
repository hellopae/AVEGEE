// E7 (owner 3 Dec): the east end of bridge B of Zone 3 joins its landing - a click across the bridge walks across it (it used to go round the whole map, 9.8 times as far).
import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame} from '../src/game.js';
import {syncSceneZone} from '../src/data.js';
import {canWalk,findPath,clearLine,resetWalk,setBlocks} from '../src/walk.js?v=k1d';
globalThis.Image ??= class {};
const length = (a, pts) => { let n = 0, p = a; for (const q of pts) { n += Math.hypot(q[0] - p[0], q[1] - p[1]); p = q; } return n; };

test('zone 3, bridge B: the deck end is floor and the way across is (nearly) the straight line, both directions', () => {
  createGame(); syncSceneZone('west'); resetWalk(); setBlocks([], []);
  assert.equal(canWalk(1028, 644), true, 'the deck end the rail table names is floor now');
  assert.equal(canWalk(1100, 600), false, 'the water / cliff beside the landing is still not floor');
  assert.equal(canWalk(1040, 620), false, 'nothing is opened over the water above the deck');
  const A = [785, 614], B = [1086, 659];
  for (const [from, to, name] of [[A, B, 'forth'], [B, A, 'back']]) {
    const path = findPath(...from, ...to); assert.ok(path, name + ' has a path');
    const ratio = length(from, path) / Math.hypot(to[0] - from[0], to[1] - from[1]);
    assert.ok(ratio <= 1.15, `${name}: ratio ${ratio.toFixed(2)} (was 9.8)`);
    let ok = true, p = from; for (const q of path) { ok &&= clearLine(p, q); p = q; } assert.ok(ok, name + ': every leg is a clear line on the floor');
  }
});
