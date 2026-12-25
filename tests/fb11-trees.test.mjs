// FB11 MP1-MP3 (owner 24 Dec): four trees of the zone 2 city are taken out, two pines beside the red bridge move left.
import './helpers/old-town.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { setup, walk } from './helpers/m2-map.mjs';
import * as L from '../src/town-layout.js?v=k1d';

const trees = () => L.TOWN_PROP_SITES.filter(p => p.kind === 'tree');
const zone2 = () => setup('asia');
const gone = [['asia-tree-18', 530, 1530], ['asia-n3-tree-15', 3184, 1135], ['asia-n3-tree-33', 3232, 1295], ['asia-n3-tree-36', 3438, 1258]];
const moved = [['asia-n3-tree-44', [2343, 954], [2311, 954]], ['asia-n3-tree-8', [2764, 1063], [2715, 1063]]];

test('MP1 / MP2: the marked maple and the three crossed pines are gone, with nothing else standing on their spot', () => {
  zone2();
  for (const [id, x, y] of gone) {
    assert.ok(!trees().some(p => p.id === id), id);
    assert.ok(!trees().some(p => Math.hypot(p.x - x, p.y - y) < 30), `${id}: spot is empty`);
  }
});

test('MP1: the ground the maple stood on can be walked', () => {
  zone2();
  assert.equal(walk.canWalk(530, 1530), true);
});

test('MP3: the two pines stand on the owner\'s line, block there and no longer block where they were', () => {
  zone2();
  for (const [id, was, now] of moved) {
    const p = trees().find(t => t.id === id);
    assert.ok(p, id);
    assert.deepEqual([p.x, p.y], now, id);
  }
  assert.equal(walk.canWalk(2715, 1063), false, 'the right pine is solid at its trunk');
  // the left pine stands in the neck of the road: only the roots behind it are solid
  assert.equal(walk.canWalk(2300, 945), false, 'the left pine is solid behind its trunk');
  assert.equal(walk.canWalk(2314, 958), true, 'the road beside the left pine stays open');
});

test('MP3: the road past the left pine stays open, so the way to the east does not go the long way round', () => {
  zone2();
  const path = walk.findPath(2250, 930, 2390, 1000);
  assert.ok(path?.length, 'a route exists');
  let len = 0, from = [2250, 930];
  for (const p of path) { const to = Array.isArray(p) ? p : [p.x, p.y]; len += Math.hypot(to[0] - from[0], to[1] - from[1]); from = to; }
  assert.ok(len < 220, `straight past the trunk (${Math.round(len)})`);
});
