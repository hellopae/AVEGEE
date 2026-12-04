// N2 (owner 3 Dec, m4): "Yama can still walk over the fence of the bridge" - the strip of the two big arch bridges of zone 2 lay on the BACK rail (feet at the top bars of the near rail),
// and the near rail was only cut out below the lattice, so she looked as if she stood on the rails.  Now the strip is the deck behind the near rail and the near rail is drawn over her.
import test from 'node:test';
import assert from 'node:assert/strict';
import { BRIDGE_RAILS, bridgeSurface, onBridgeRail } from '../src/town-bridge-rails.js';
import { railBandSlices, railSpan, deckY, addBridgeRailFrontLayers } from '../src/town-bridge-rail-front.js';

const A = BRIDGE_RAILS.asia[0], D = BRIDGE_RAILS.asia[3];

test('N2: asia A (m4) - the old back rail line is not floor any more, the deck behind the near rail is', () => {
  // x = 2980: the crest of the arch.  Before N2 the strip was y 395..413 (centre 404); now y 402..416, the near rail's top bar stands at y ~392-396.
  for (const y of [390, 396, 400, 401]) assert.equal(onBridgeRail('asia', 2980, y), true, `y ${y} is the back rail / the rail top bars`);
  for (const y of [404, 409, 414]) assert.equal(bridgeSurface('asia', 2980, y), 1, `y ${y} is deck`);
  for (const y of [418, 422, 428]) assert.equal(onBridgeRail('asia', 2980, y), true, `y ${y} is the near rail's lattice / beam`);
  // and at both ends of the span the strip still follows the arch
  assert.equal(bridgeSurface('asia', 2870, deckY(A, 2870)), 1);
  assert.equal(bridgeSurface('asia', 3090, deckY(A, 3090)), 1);
});

test('N2: asia D (second big arch) - the old back rail line is not floor any more', () => {
  for (const y of [972, 978, 981]) assert.equal(onBridgeRail('asia', 2446, y), true, `y ${y} is the back rail / the rail top bars`);
  for (const y of [984, 989, 994]) assert.equal(bridgeSurface('asia', 2446, y), 1, `y ${y} is deck`);
  for (const y of [997, 1002]) assert.equal(onBridgeRail('asia', 2446, y), true, `y ${y} is the near rail`);
});

test('N2: where a bridge states its near rail (`rail`), the band starts above the back limit of the strip - she is always behind the top bar - and ends below the front limit', () => {
  let n = 0;
  for (const [z, list] of Object.entries(BRIDGE_RAILS)) for (const b of list) if (b.rail) {
    n++;
    const [top, bottom] = railSpan(b);
    assert.deepEqual([top, bottom], b.rail);
    assert.ok(top < -b.hw + 6 && top > -b.hw - 14, `${z}: the cut lies within a few units of the strip's back limit (${top} vs ${-b.hw})`);
    assert.ok(bottom > b.hw, `${z}: the band covers the front limit`);
    for (const s of railBandSlices(b)) {
      const xs = s.poly.map(p => p[0]);
      for (let x = Math.min(...xs); x <= Math.max(...xs); x += 4) {
        const feetMax = deckY(b, x) + b.hw;
        assert.ok(s.depth > feetMax, `${z}: whoever stands on the strip (feet <= ${feetMax}) is drawn before the rail band (depth ${s.depth})`);
        const ys = s.poly.map(p => p[1]);
        assert.ok(Math.min(...ys) < deckY(b, Math.max(Math.min(...xs), x)) - b.hw + 8, `${z}: band top is above the strip's back limit`);
      }
    }
  }
  assert.ok(n >= 2, 'at least the two arches of zone 2 state their near rail');
});

test('N2: the near-rail layers of a stated bridge are queued at the depth of the near edge of the strip, in front of every body on the deck', () => {
  const calls = [];
  const ctx = { canvas: { width: 4000, height: 2600 }, getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }) };
  addBridgeRailFrontLayers((y, fn) => calls.push(y), ctx, 'asia', 0);
  assert.equal(calls.length, 5 * 3);
  const worstFeet = Math.max(...A.path.map(p => p[1] + A.hw));
  assert.ok(Math.max(...calls) >= worstFeet, 'a slice of the arch is drawn after the feet of the lowest strip point');
});
