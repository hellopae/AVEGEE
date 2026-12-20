import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame } from '../src/game.js';
import { FRONTIER } from '../src/data.js';
import { recordBossGuideWin } from '../src/boss-guides.js';

globalThis.Image = class {};
globalThis.document = { documentElement:{} };
for (const [id,scene,prior] of [
  ['ryujinDew','z2-ryujin-win',['lamp-helper-ryujin']],
  ['cerberusSeal','z3gate-cerberus-win',['z3gate-cerberus-won']],
  ['jormCoil','z3-sev-collateral',['lamp-helper-jormungandr','z3-home67-wait']],
  ['immutableRecord','z4-sala-win',[]],
  ['patchKey','z4-lupin-win',['lamp-helper-lupin']],
]) test(id+' waits for the exact scene and saves all grants together', () => {
  const g = createGame();
  if (id==='patchKey') g.lupin={phase:'taken'};
  g.queueStory(id==='jormCoil'?'z3-jorm-yields':scene.replace('-win','-lose'));
  g.completeStory();
  g.queueStory(scene);
  assert.deepEqual(g.keepsakes,{});
  const writes=[];
  g.save = () => writes.push(g.snapshot());
  g.completeStory();
  assert.equal(writes.length,1);
  assert.equal(writes[0].keepsakes[id],'bag');
  assert.deepEqual(writes[0].notices,[...prior,'keepsake-'+id+'-received']);
  if (id==='patchKey') assert.equal(g.lupin.phase,'done');
  if (id==='jormCoil') assert.equal(g.home67.phase,'waiting');
  const h=createGame();
  assert.ok(h.restore(writes[0]));
  assert.equal(h.grantKeepsake(id),false);
  assert.deepEqual(h.notices,g.notices);
});

function win(g,b) {
  b.youHp=99999;
  for (let turn=0; turn<30 && !b.over; turn++) {
    for (const f of b.foes) if (f.hp>0) { f.hp=1; f.atk=[0,0]; }
    g.selectFoe(b.foes.find(f=>f.hp>0).id);
    g.battleAct('atk');
  }
  assert.equal(b.over,'win');
  g.endBattle();
}
for (const [round,id] of [[3,'colPrajiad'],[5,'medusaMirror']]) test(id+' first victory, loss and replay', () => {
  const g=createGame();
  g.zone='west'; g.bossCleared.asia=true; g.bossCleared.west=true; g.coin=5000;
  recordBossGuideWin(g,{over:'win',zone:'west',kind:'zoneBoss'});
  g.home67={phase:'waiting'}; g.player.x=FRONTIER.x; g.player.y=FRONTIER.y;
  assert.ok(g.joinHome67());
  while(g.storyQueue.length) g.completeStory();
  g.pendingReward=null;
  assert.ok(g.beginBorderDungeon('cyberhell'));
  const states=g.zoneEvents.west ||= {};
  for(let n=1;n<round;n++) states['colS'+n]='cleared';
  const b=g.startColosseumBout();
  assert.equal(b.eventKey,'colS'+round);
  assert.ok(!g.keepsakes[id]);
  win(g,b);
  assert.equal(g.keepsakes[id],'bag');
  assert.ok(g.notices.includes('keepsake-'+id+'-received'));
  for(let n=round;n<=10;n++) states['colS'+n]='cleared';
  g.pendingReward=null;
  states.westHypnotized='cleared';
  assert.ok(g.sellKeepsake(id));
  const before=g.coin;
  win(g,g.startColosseumReplay(round));
  assert.equal(g.coin,before);
  assert.equal(g.keepsakes[id],'sold');
  assert.equal(g.journalNotes.filter(note=>note==='keepsake.'+id+'.journal').length,1);
  const loser=createGame();
  loser.zone='west'; loser.zoneEvents.west={['colS'+round]:'pending'};
  const loss=loser.startZoneEvent('colS'+round);
  loss.youHp=1;
  loss.foes[0].atk=[9999,9999];
  loss.team=[];
  loss.absentActors=loser.battleActors().filter(a=>a.id!=='you').map(a=>a.id);
  const random=Math.random;
  Math.random=()=>.5;
  try { loser.battleAct('atk'); } finally { Math.random=random; }
  assert.equal(loss.over,'lose');
  assert.deepEqual(loser.keepsakes,{});
});
