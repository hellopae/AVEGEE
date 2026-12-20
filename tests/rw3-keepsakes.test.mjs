import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame } from '../src/game.js';
import { keepsakeIds } from '../src/keepsakes.js';

test('one persistent non-equipment entry and journal key per keepsake, no power or inventory change', () => {
  const g = createGame();
  const stats = () => structuredClone([g.abilities,g.inventory,g.weapons,g.hpMax,g.mpMax,g.coin,g.exp]);
  const before = stats();
  assert.equal(g.grantKeepsake('constructor'),false);
  for (const id of keepsakeIds) {
    assert.ok(g.grantKeepsake(id));
    assert.equal(g.grantKeepsake(id),false);
    assert.equal(g.keepsakes[id],'bag');
    assert.ok(g.journalNotes.includes('keepsake.'+id+'.journal'));
  }
  assert.deepEqual(stats(),before);
  const saved = g.snapshot();
  saved.keepsakes.fake = 'bag';
  saved.keepsakes.ryujinDew = 'broken';
  const h = createGame();
  assert.ok(h.restore(saved));
  assert.equal(h.keepsakes.fake,undefined);
  assert.equal(h.keepsakes.ryujinDew,undefined);
  assert.equal(h.keepsakes.jormCoil,'bag');
  assert.equal(h.journalNotes.length,7);
});
