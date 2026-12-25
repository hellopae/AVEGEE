// FB8 MP2: the near rail of a zone-2 bridge is drawn from its painted parts, gaps open, and thins while it hides over half of Yama.
import test from 'node:test';
import assert from 'node:assert/strict';
import { BRIDGE_RAILS, isNearRailStrip, deckY } from '../src/town-bridge-rails.js';
import { railSolids, railCover, railPartSlices, railAlpha, RAIL_FADE, addBridgeRailFrontLayers } from '../src/town-bridge-rail-front.js';
import { cuts } from '../src/route-blockout/town-asia-baked.js';

const [A, B, C, D, E] = BRIDGE_RAILS.asia, H = 39.36;
const solid = (b, x, y) => railCover(railSolids(b.front), x, y + .91 * .01 / 2, .01) > 0;   // a tiny figure = one point

test('every zone-2 bridge has painted parts, all inside sane bounds', () => {
  for (const b of BRIDGE_RAILS.asia) {
    assert.ok(b.front, 'front parts');
    for (const [x, y] of railSolids(b.front).flat()) {
      assert.ok(x > b.rect[0] - 30 && x < b.rect[2] + 30, 'x ' + x);
      assert.ok(y > b.rect[1] - 10 && y < b.rect[3] + 120, 'y ' + y);
    }
    for (const run of b.front.bars) for (const [, top, bottom] of run) assert.ok(bottom > top);
  }
});
test('the slot between the two upper bars of the red arch is open, the bars are not', () => {
  assert.equal(solid(D, 2464, 972.5), true, 'top bar');
  assert.equal(solid(D, 2464, 977.5), false, 'open slot');
  assert.equal(solid(D, 2464, 990), true, 'lattice screen');
  assert.equal(solid(B, 905, 633), true, 'handrail');
  assert.equal(solid(B, 905, 639), false, 'between the balusters');
  assert.equal(solid(E, 3250, 1575), true);
  assert.equal(solid(E, 3250, 1582), false);
});
test('the rail thins to 0.55 while it hides over half of Yama, and comes back when it does not', () => {
  const at = (b, hero, frames = 12) => { let a, t = 1000; for (let i = 0; i < frames; i++) a = railAlpha(b, hero, t += 40); return a; };
  assert.ok(railCover(railSolids(D.front), 2462, 993, H) > RAIL_FADE.on);
  assert.equal(at(D, { x: 2462, y: 993, h: H }), RAIL_FADE.alpha);
  assert.equal(at(D, { x: 2300, y: 993, h: H }), 1, 'away from the bridge');
  assert.equal(at(A, { x: 2960, y: 410, h: H }), RAIL_FADE.alpha);
  assert.equal(at(B, { x: 925, y: deckY(B, 925), h: H }), 1, 'a low rail never fades');
  assert.equal(at(C, null), 1);
});
test('the parts are queued at the depth of the near deck edge, behind nothing that stands on the deck', () => {
  for (const b of BRIDGE_RAILS.asia) for (const s of railPartSlices(b)) {
    const x = Math.max(b.rect[0], Math.min(b.rect[2], s.rect[0] + s.rect[2] / 2));
    assert.ok(s.depth > deckY(b, x) + b.hw, 'in front of the near edge');
  }
  const seen = [], ctx = { canvas: { width: 1, height: 1 }, getTransform: () => null };
  assert.equal(addBridgeRailFrontLayers((depth) => seen.push(depth), ctx, 'asia', 0, BRIDGE_RAILS), 15);
  assert.equal(seen.length, 15);
});
test('blockout: only the near-rail strips of the bridges leave the baked occluders', () => {
  const gone = cuts.filter(c => isNearRailStrip('asia', c));
  assert.ok(gone.length > 40 && gone.length < 90, String(gone.length));
  for (const [depth, points] of gone) {
    assert.equal(points.length, 4);
    const [[x, y]] = depth, b = BRIDGE_RAILS.asia.find(b => x >= b.rect[0] - 24 && x <= b.rect[2] + 24 && y >= b.rect[1] - 40 && y <= b.rect[3] + 40);
    assert.ok(b && y >= deckY(b, x) - 1, 'near side of a bridge');
  }
  assert.equal(cuts.filter(c => !Array.isArray(c[0])).some(c => isNearRailStrip('asia', c)), false, 'post pins stay');
  assert.equal(cuts.some(c => isNearRailStrip('west', c)), false);
});
