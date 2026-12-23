import {bossJusticeCase,interrogateBoss,mirrorBoss,bossJusticeAnswer,sentenceBoss,advanceBossJustice} from '../src/boss-justice.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame } from '../src/game.js';
import { ZONE_EVENTS, MOB } from '../src/data.js';

function winBattle(g) {
  let guard = 0;
  while (g.battle && !g.battle.over && guard++ < 30) {
    if (g.battle.storyInterlude === 'west-hypnosis') { g.completeBattleInterlude(); continue; }
    if (g.battle.pendingWave) {
      assert.equal(g.advanceZoneEventWave(), true);
      continue;
    }
    for (const f of g.battle.foes) f.atk = [0, 0];   // G4: state transitions only — enemy attack strength is balance28b's job
    const foe = g.battle.foes.find(f => f.hp > 0);
    foe.hp = 1;
    g.battle.selectedFoeId = foe.id;
    g.battleAct('atk');
  }
  assert.equal(g.battle?.over, 'win');
  g.endBattle();
}

test('Zone 1 case 15 boss with two demons awards flame charge and opens Zone 2', () => {
  const g = createGame();
  g.zoneCases.th = 15;   // Z1-EVENTS: the elder brother is the case-15 beat, after Sita / Hanuman
  g.zoneEvents.th = { prisonBreak:'cleared', devaTest:'cleared', frontierBreach:'cleared', sitaHanuman:'cleared', khunPhaen:'cleared' };   // T5'/1
  g.refreshZoneEvents();
  assert.equal(g.zoneEventStatus('thBorderBoss'), 'pending');
  assert.equal(g.startZoneEvent('thBorderBoss').foes.length, 3);
  winBattle(g);
  assert.equal(g.abilities.flameCharge, true);
  assert.equal(g.bossCleared.th, true);
});

test('Zone 2 fire, deva, and three waves unlock wind fan and reserve Rage for the zone boss', () => {
  const g = createGame();
  g.zone = 'asia'; g.zoneCases.asia = 3;
  g.refreshZoneEvents();
  assert.equal(g.zoneEventStatus('asiaPrisonFire'), 'pending');
  assert.equal(g.stations.some(s => s.fire === MOB.burnMax), true);
  assert.equal(g.startZoneEvent('asiaPrisonFire').foes.length, 3);
  assert.equal(!!g.battle.devaArrived, false);
  g.battle.foes[0].hp = 1;
  g.battleAct('atk');          // Z2-EVENTS: the deva comes down after ONE spirit fell
  assert.equal(g.battle.devaStrike, true);   // FB8-T3: held on screen for Kuroha's arrival
  assert.equal(g.devaVisits.asia.phase, 'descending');
  assert.equal(g.finishDevaDescent(), true);
  g.completeStory();
  assert.equal(g.zoneEventStatus('asiaPrisonFire'), 'cleared');
  assert.equal(g.zoneEventStatus('asiaDevaTest'), 'pending');
  g.startZoneEvent('asiaDevaTest'); winBattle(g);
  assert.equal(g.abilities.windFan, true);
  g.zoneEvents.asia.asiaWukong = 'cleared'; g.zoneCases.asia = 11; g.refreshZoneEvents();
  const breach = g.startZoneEvent('asiaRageBreach');
  assert.equal(breach.foes.length, 2);
  winBattle(g);
  assert.equal(!!g.abilities.rage, false);
});

test('Zone 3 blocks building until hypnotized spirits are freed, then awards hypnosis and spear', () => {
  const g = createGame();
  g.zone = 'west'; g.zoneCases.west = 0; g.refreshZoneEvents();
  assert.equal(g.zoneEventStatus('westHypnotized'), 'pending');
  assert.equal(g.build('tea'), false);
  g.startZoneEvent('westHypnotized'); winBattle(g);
  g.zoneCases.west = 5; g.refreshZoneEvents();
  g.startZoneEvent('westVampireBreach'); winBattle(g);
  assert.equal(g.abilities.hypno, true);
  assert.ok(bossJusticeCase(g));g.paused=false;
  while(g.storyQueue.length)g.completeStory();
  interrogateBoss(g);mirrorBoss(g);assert.equal(sentenceBoss(g,bossJusticeAnswer(g)),true);   // T7/2: Valdric is tried in the arena (mirror-locked answer, cutscenes)
  while(g.storyQueue.length)g.completeStory();
  for(let i=0;i<2000&&bossJusticeCase(g);i++)advanceBossJustice(g,100);
  assert.equal(g.bossJustice.active,null);
  g.zoneCases.west = 10; g.refreshZoneEvents();
  g.startZoneEvent('westDevaTest'); winBattle(g);
  assert.equal(g.abilities.valkyrieSpear, true);
});

test('Zone 4 rescue releases Taan, clock, and four-wave heart reward; loss retries from wave one', () => {
  const g = createGame();
  g.zone = 'cyberhell'; g.zoneCases.cyberhell = 0;
  g.crew = g.crew.filter(c => c.k !== 'taan');
  g.refreshZoneEvents();
  assert.equal(g.zoneCaptivesFree(), false);
  assert.equal(g.build('tea'), false);
  g.coin = 500;
  assert.equal(g.buyMerchant('tea'), false);
  g.startZoneEvent('cyberRescue'); winBattle(g);
  assert.equal(g.zoneCaptivesFree(), true);
  assert.equal(g.buyMerchant('tea'), true);
  assert.equal(g.crew.some(c => c.k === 'taan'), true);
  assert.equal(g.abilities.cooldownClock, true);
  g.zoneCases.cyberhell = 7; g.refreshZoneEvents();   // T8b/2: case 5 -> 7
  g.startZoneEvent('cyberBreach');
  g.battle.youHp = 1; g.enemyTarget=()=>({id:'you'});
  g.battleAct('atk');
  assert.equal(g.battle.over, 'lose');
  assert.equal(g.hp, 1);
  g.endBattle();
  assert.equal(g.zoneEventStatus('cyberBreach'), 'pending');
  g.startZoneEvent('cyberBreach'); winBattle(g);
  assert.equal(g.inventory.spareHeart, 1);
  assert.equal(ZONE_EVENTS.cyberhell.find(e => e.k === 'cyberBreach').waves.length, 5);   // T8b/2: four waves of demons + the boss row
});
