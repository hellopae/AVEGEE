import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame } from '../src/game.js';
import { keepsakeIds } from '../src/keepsakes.js';
import { bindKeepsakeShop } from '../src/keepsake-ui.js';
import { ITEMS } from '../src/data.js';

test('all seven sale prices, double clicks, exact funds and persistent history',()=>{
  const g=createGame();
  const prices=[20,25,30,30,35,40,45];
  g.coin=0;
  for(const [i,id] of keepsakeIds.entries()){
    assert.ok(!g.sellKeepsake(id));
    assert.ok(!ITEMS[id]);
    g.grantKeepsake(id);
    assert.equal(g.sellMaterial(id,true),false);
    assert.ok(!g.buyBackKeepsake(id));
    const before=g.coin;
    assert.ok(g.sellKeepsake(id));
    assert.ok(!g.sellKeepsake(id));
    assert.equal(g.coin-before,prices[i]);
  }
  assert.equal(g.coin,225);
  g.inventory.bladeShard=4;
  assert.ok(g.sellMaterial('bladeShard',true));
  assert.deepEqual(Object.values(g.keepsakes),Array(7).fill('sold'));
  for(const [i,id] of keepsakeIds.entries()){
    g.coin=prices[i]+9;
    assert.ok(!g.buyBackKeepsake(id));
    assert.equal(g.keepsakes[id],'sold');
    assert.equal(g.coin,prices[i]+9);
    g.coin++;
    assert.ok(g.buyBackKeepsake(id));
    assert.ok(!g.buyBackKeepsake(id));
    assert.equal(g.coin,0);
    assert.equal(g.keepsakes[id],'bag');
  }
  assert.equal(g.journalNotes.length,7);
  assert.equal(g.notices.length,7);
});

test('both directions recheck merchant and captive gates at click time',()=>{
  const g=createGame();
  g.grantKeepsake('patchKey');
  g.coin=100;
  g.zone='asia';
  assert.ok(!g.sellKeepsake('patchKey'));
  g.zone='th';
  assert.ok(g.sellKeepsake('patchKey'));
  g.zone='cyberhell';
  assert.ok(!g.buyBackKeepsake('patchKey'));
  g.zoneEvents.cyberhell={cyberRescue:'cleared'};
  assert.ok(g.buyBackKeepsake('patchKey'));
  assert.ok(!g.sellKeepsake('__proto__'));
  assert.equal(g.coin,90);
});

test('shop cancel at either step, default Keep focus, explicit confirmation and evidence warning',()=>{
  const g=createGame();
  g.coin=0; g.grantKeepsake('patchKey');
  const trade={dataset:{trade:'patchKey'}}, keep={focus(){root.focused=this;}}, step={};
  const root={
    querySelectorAll:s=>s==='[data-trade]'?[trade]:[],
    querySelector:s=>s==='[data-keep]'?keep:s==='[data-sell-step]'?step:null,
  };
  bindKeepsakeShop(root,g,()=>{});
  trade.onclick();
  assert.match(root.innerHTML,/45.*55/);
  keep.onclick();
  assert.equal(g.coin,0);
  trade.onclick();root.focused=null;step.onclick();
  assert.equal(root.focused,keep);
  assert.match(root.innerHTML,/ไม่ลบเบาะแส/);
  keep.onclick();
  assert.equal(g.coin,0);
  assert.equal(g.keepsakes.patchKey,'bag');
  trade.onclick();step.onclick();step.onclick();step.onclick();
  assert.equal(g.coin,45);
});
