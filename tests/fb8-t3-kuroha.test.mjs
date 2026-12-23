// FB8-T3 EV1 (owner 23 Dec): Kuroha comes down INSIDE the fight after the first spirit falls, throws the ones left with her fan, then the old chain runs
// (arrival page -> the win -> she waits at the court). Same reward, same next step, once - for one, two and three spirits felled by the first blow,
// after a skip (the same finishDevaDescent the scene ends with) and after a save / reload in the middle of the scene.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame } from '../src/game.js';
import { ZONE_EVENTS } from '../src/data.js';
import { strikeTimeline, strikeSpot, knockBack, STRIKE } from '../src/deva-strike.js';
globalThis.document = { documentElement:{} };
globalThis.Image = class { set src(value) {} };

const reload = g => { const l = createGame(); l.restore(JSON.parse(JSON.stringify(g.snapshot()))); return l; };
function fight() {
  const g = createGame(); g.zone = 'asia'; g.zoneCases.asia = 3; g.refreshZoneEvents();
  assert.ok(g.startZoneEvent('asiaPrisonFire'));
  for (const f of g.battle.foes) f.atk = [0, 0];
  return g;
}
/** the first blow fells `n` of the three */
function fell(g, n) {
  if (n === 1) { const f = g.battle.foes[0]; f.hp = 1; g.battle.selectedFoeId = f.id; assert.equal(g.battleAct('atk'), true); return; }
  g.abilities.windFan = true; g.mp = 999;
  g.battle.foes.forEach((f, i) => { if (i < n) f.hp = 1; else f.hp = f.maxHp = 9999; });
  assert.equal(g.battleAct('windFan'), true);
}
function finishStories(g) {
  const seen = [];
  for (let i = 0; i < 20 && g.storyQueue.length; i++) { seen.push(g.storyQueue[0].key); g.completeStory(); }
  return seen;
}
const rewarded = (g, coin) => {
  assert.equal(g.zoneEventStatus('asiaPrisonFire'), 'cleared');
  assert.equal(g.coin - coin, ZONE_EVENTS.asia.find(e => e.k === 'asiaPrisonFire').reward.coin);
  assert.equal(g.coin - coin, 90);
  assert.equal(g.zoneEventStatus('asiaDevaTest'), 'pending', 'the test of skill is the next step');
  assert.ok(g.notices.includes('z2-kuroha-wait'));
  assert.equal(g.battle, null); assert.equal(g.devaVisits.asia.phase, 'waiting'); assert.equal(g.devaVisits.asia.battle, undefined);
};

for (const n of [1, 2, 3]) test(`EV1: ${n} felled by the first blow -> the fight is held for Kuroha, commands and foe turns refused, then the reward once`, () => {
  const g = fight(), coin = g.coin;
  fell(g, n);
  assert.equal(g.battle.devaStrike, true); assert.equal(g.devaVisits.asia.phase, 'descending'); assert.equal(g.devaVisits.asia.battle, g.battle);
  assert.ok(g.battle.foes.some(f => f.hp > 0), 'at least one is left for her fan');
  assert.equal(g.battle.foes.filter(f => f.hp > 0).length, n === 1 ? 2 : 1);
  const hp = g.battle.foes.map(f => f.hp), you = g.battle.youHp;
  assert.equal(g.battleAct('atk'), false); assert.equal(g.confirmBattleCommand('atk'), false); assert.equal(g.runEnemyTurn(), false);
  g.finishBattleCommand(); assert.equal(g.runEnemyTurn(), false);
  assert.deepEqual(g.battle.foes.map(f => f.hp), hp); assert.equal(g.battle.youHp, you); assert.equal(g.coin, coin);
  assert.equal(g.finishDevaDescent(), true);                                     // the end of the scene, and also its skip button
  assert.equal(g.battle, null); assert.equal(g.storyQueue[0].key, 'deva-asia');
  assert.equal(g.finishDevaDescent(), false); assert.equal(g.resumeDevaStrike(), false);
  assert.deepEqual(finishStories(g), ['deva-asia', 'z2-kuroha-wait']);
  rewarded(g, coin);
  assert.equal(g.completeDevaArrival(), false); assert.equal(g.coin - coin, 90);
});

test('EV1: saved and closed in the middle of the scene -> the fight comes back with the scene, once, and pays once', () => {
  let g = fight(); const coin = g.coin;
  fell(g, 1);
  g = reload(g);
  assert.equal(g.battle, null, 'battles are not saved'); assert.equal(g.zoneEventStatus('asiaPrisonFire'), 'active'); assert.equal(g.coin, coin);
  assert.equal(g.resumeDevaStrike(), true); assert.equal(g.battle.devaStrike, true); assert.equal(g.resumeDevaStrike(), false);
  assert.equal(g.battle.foes.filter(f => f.hp > 0).length, 2); assert.equal(g.battleAct('atk'), false);
  g = reload(g); assert.equal(g.resumeDevaStrike(), true);                        // closed again during the second playing
  g.finishDevaDescent(); finishStories(g); rewarded(g, coin);
  g = reload(g); assert.equal(g.resumeDevaStrike(), false); assert.equal(g.coin - coin, 90); assert.equal(g.zoneEventStatus('asiaPrisonFire'), 'cleared');
});

test('EV1: saved on the arrival page -> no second scene, the page finishes the fight', () => {
  let g = fight(); const coin = g.coin;
  fell(g, 1); g.finishDevaDescent(); g = reload(g);
  assert.equal(g.resumeDevaStrike(), false); assert.equal(g.storyQueue[0].key, 'deva-asia');
  finishStories(g); rewarded(g, coin);
});

test('EV1 scene: clock, standing spot and throw stay sensible', () => {
  const t = strikeTimeline({ castMs:960, contactMs:470 });
  assert.ok(t.fly === STRIKE.lead && t.fly < t.land && t.land < t.cast && t.cast < t.blow && t.blow < t.castEnd && t.castEnd < t.end);
  assert.ok(t.end < 6000, 'a short scene');
  const still = strikeTimeline({ reduced:true });
  assert.deepEqual([still.fly, still.land, still.cast, still.blow], [0, 0, 0, 0]); assert.ok(still.end <= 2000);
  for (const [width, height, yama, foes] of [
    [380, 808, { l:120, r:150, t:470, b:512 }, [{ l:70, r:140, t:240, b:300 }, { l:180, r:250, t:240, b:300 }, { l:290, r:360, t:240, b:300 }]],   // phone
    [1380, 844, { l:520, r:573, t:470, b:555 }, [{ l:732, r:880, t:420, b:545 }, { l:953, r:1100, t:420, b:545 }, { l:1174, r:1320, t:420, b:545 }]],   // wide
  ]) {
    const s = strikeSpot({ width, height, yama, foes });
    assert.ok(s.x > yama.r, 'she stands on the far side of Yama, on his floor'); assert.ok(s.x + s.h / 2 < width); assert.ok(s.h > yama.b - yama.t, 'taller than Yama');
    for (const foe of foes) {
      const k = knockBack({ width, height, spot:s, foe });
      assert.ok(foe.l + k.dx >= 0 && foe.r + k.dx <= width, 'a thrown spirit stays in the frame');
      assert.ok(k.dx !== 0 || k.dy !== 0);
    }
  }
});
