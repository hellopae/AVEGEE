import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame } from '../src/game.js';
import { keepsakeIds } from '../src/keepsakes.js';
import { ITEMS } from '../src/data.js';

test('keepsakes stay with Yama while the merchant still trades frontier materials',()=>{
  const g=createGame();
  assert.equal(g.sellKeepsake,undefined);
  assert.equal(g.buyBackKeepsake,undefined);
  const before=g.coin;
  for(const id of keepsakeIds){
    assert.ok(!ITEMS[id]);
    assert.ok(g.grantKeepsake(id));
    assert.equal(g.sellMaterial(id,true),false);
  }
  assert.equal(g.coin,before);
  g.inventory.bladeShard=4;
  assert.ok(g.sellMaterial('bladeShard',true));
  assert.equal(g.coin,before+4*ITEMS.bladeShard.sell);
  assert.deepEqual(Object.values(g.keepsakes),Array(7).fill('bag'));
  assert.equal(g.journalNotes.length,7);
  assert.equal(g.notices.length,7);
});
