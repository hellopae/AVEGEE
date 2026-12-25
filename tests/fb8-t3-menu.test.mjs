// FB8 MN1: the guard in the team line-up.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GUARD_LINEUP, guardLineupFit } from '../src/team-hud.js';

test('MN1: every zone guard stands as tall as a helper, feet on the same line, and only Guan Yu is turned round', () => {
  for (const [zone, f] of Object.entries(GUARD_LINEUP)) {
    const fit = guardLineupFit(zone);
    assert.ok(Math.abs(fit.size * (f.b - f.t) - .998 * 1.15) < 1e-6, zone + ' body height');
    assert.ok(Math.abs(fit.bottom + (1 - f.b) * fit.size - .092) < 1e-6, zone + ' feet');
    assert.equal(!!f.flip, zone === 'asia');
  }
  assert.ok(guardLineupFit('asia').reach > .15, 'the blade leaves the slot and the line-up keeps room for it');
  assert.equal(guardLineupFit('th').reach, 0);
});

test('MN1: the card of a guard who is turned round in the line-up is turned as well', () => {
  assert.match(readFileSync(new URL('../src/team-hud.js', import.meta.url), 'utf8'), /isGuard&&GUARD_LINEUP\[a\.homeZone\|\|g\.zone\]\?\.flip\?' is-turned'/);
  assert.match(readFileSync(new URL('../src/team-hud.css', import.meta.url), 'utf8'), /\.personnel-portrait\.is-turned > img \{ transform:scaleX\(-1\); \}/);
});
