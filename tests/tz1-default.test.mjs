import test from 'node:test';
import assert from 'node:assert/strict';
import { townPreview } from '../src/route-blockout/town-floor.js';
import { createGame } from '../src/game.js';
import { syncSceneZone } from '../src/data.js';
import { BRIDGE_RAILS } from '../src/town-bridge-rails.js';
import { resetWalk, setBlocks, setNpcDiscs, canWalk, clearLine, findPath, nearestWalk, stepTo } from '../src/walk.js';

const g = createGame(); g.zone = 'th'; syncSceneZone('th'); resetWalk(); setBlocks([], []); setNpcDiscs([]);
const length = (a, path) => path.reduce(([d, q], p) => [d + Math.hypot(p[0] - q[0], p[1] - q[1]), p], [0, a])[0];

test('TZ1: the blockout town is the default town', () => { assert.equal(townPreview, true); });

test('TZ1: a click across the ice bridge from beside its post never goes round the map', () => {
  for (const [a, b] of [[[3094, 417], [2880, 422]], [[2880, 422], [3094, 417]], [[3094, 417], [2992, 405]]]) {
    assert.ok(canWalk(...a) && canWalk(...b));
    const path = findPath(...a, ...b);
    assert.ok(length(a, path) < 1.3 * Math.hypot(a[0] - b[0], a[1] - b[1]), `${a} -> ${b}: ${length(a, path)}`);
    let q = a; for (const p of path) { assert.ok(clearLine(q, p)); q = p; }
  }
});

test('TZ1: near neighbours in plain sight never need a long way round', () => {
  let checked = 0;
  for (let y = 300; y < 2500; y += 56) for (let x = 100; x < 3800; x += 68) {
    const a = [x, y], b = [x + 60, y];
    if (!canWalk(...a) || !canWalk(...b) || !clearLine(a, b)) continue;
    const path = findPath(...a, ...b); checked++;
    assert.ok(path && length(a, path) < 240, `${a} -> ${b}`);
  }
  assert.ok(checked > 300, 'checked ' + checked);
});

const DECKS = [...BRIDGE_RAILS.th, ...BRIDGE_RAILS.asia.slice(1)];
const KEYS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]].map(([x, y]) => [x / Math.hypot(x, y), y / Math.hypot(x, y)]);

test('TZ1: from the very brink of every bridge a click finds a way to both landings', () => {
  let brink = 0;
  for (const [i, deck] of DECKS.entries()) {
    const ends = [deck.path[0], deck.path.at(-1)].map(p => nearestWalk(...p)), [x0, y0, x1, y1] = deck.rect;
    for (let y = y0 - 10; y <= y1 + 10; y += 3) for (let x = x0 - 10; x <= x1 + 10; x += 5) {
      const a = [x + .3, y + .2];
      if (!canWalk(...a) || [[3, 0], [-3, 0], [0, 3], [0, -3]].every(([dx, dy]) => canWalk(x + dx, y + dy))) continue;
      brink++;
      for (const b of ends.filter(e => Math.hypot(a[0] - e[0], a[1] - e[1]) >= 20)) {
        const path = findPath(...a, ...b), end = path?.at(-1);
        assert.ok(path && Math.hypot(end[0] - b[0], end[1] - b[1]) < 20, `deck ${i}: ${a} -> ${b}`);
      }
    }
  }
  assert.ok(brink > 300, 'brink ' + brink);
});

test('TZ1: the arrow keys cross every bridge in both directions', () => {
  for (const [i, deck] of DECKS.entries()) for (const way of [deck.path, [...deck.path].reverse()]) {
    const from = nearestWalk(...way[0]), to = nearestWalk(...way.at(-1)), route = findPath(...from, ...to), p = { x:from[0], y:from[1] };
    let k = 0, steps = 0;
    while (k < route.length && steps++ < 900) {
      const dx = route[k][0] - p.x, dy = route[k][1] - p.y;
      if (Math.hypot(dx, dy) < 8) { k++; continue; }
      const key = KEYS.reduce((best, c) => c[0] * dx + c[1] * dy > best[0] * dx + best[1] * dy ? c : best);
      stepTo(p, key[0] * 5.12, key[1] * 5.12, true);
    }
    assert.ok(k === route.length, `deck ${i}: keys stuck at ${p.x.toFixed()},${p.y.toFixed()} before ${route[k]}`);
  }
});
