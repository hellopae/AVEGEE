import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame } from '../src/game.js';
import { keepsakeIds } from '../src/keepsakes.js';

function load(d) {
  const h=createGame();
  assert.ok(h.restore(JSON.parse(JSON.stringify(d))));
  return h;
}
test('legacy evidence combines seven receipts, persists amount, returns old sales without duplicating receipts',()=>{
  const d=createGame().snapshot();
  delete d.keepsakes;
  d.zoneEvents.asia={z2Ryujin:'cleared',z3Cerberus:'cleared'};
  d.zoneEvents.west={colS3:'cleared',colS5:'cleared'};
  d.zoneEvents.cyberhell={cyberSala:'cleared'};
  d.magic.unlocked.jormungandr=true;
  d.lupin={phase:'done'};
  let h=load(d);
  assert.deepEqual(Object.keys(h.keepsakes),keepsakeIds);
  h=load(h.snapshot());
  assert.deepEqual(h.notices,['keepsake-legacy-7']);
  h.ackNotice(h.notices[0]);
  const old=h.snapshot();
  old.keepsakes.patchKey='sold';
  h=load(old);
  assert.equal(h.keepsakes.patchKey,'bag');
  assert.equal(h.journalNotes.length,7);
  assert.deepEqual(h.notices,[]);
});
test('later zone, defeated serpent, pending, loss and active fights are insufficient',()=>{
  const d=createGame().snapshot();
  delete d.keepsakes;
  d.zone='cyberhell';
  d.zoneEvents.asia={z2Ryujin:'pending',z3Cerberus:'active'};
  d.zoneEvents.west={westJorm:'cleared',colS3:'pending',colS5:'active'};
  d.zoneEvents.cyberhell={z4Lupin:'cleared',cyberSala:'active'};
  d.storySeen['z2-ryujin-lose']=true;
  d.lupin={phase:'taken'};
  assert.deepEqual(load(d).keepsakes,{});
});
test('queued win or collateral takes precedence over other proof',()=>{
  const d=createGame().snapshot();
  const scenes=['z2-ryujin-win','z3gate-cerberus-win','z3-sev-collateral','z4-sala-win','z4-lupin-win'];
  d.storyQueue=scenes.map(key=>({key}));
  for(const key of scenes) d.storySeen[key]=true;
  const h=load(d);
  assert.deepEqual(h.keepsakes,{});
  while(h.storyQueue.length) h.completeStory();
  assert.equal(Object.keys(h.keepsakes).length,5);
  d.storyQueue=[];
  assert.deepEqual(load(d).notices,['keepsake-legacy-5']);
});
