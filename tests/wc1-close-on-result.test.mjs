// WC1 (2 Jan 2027): a boss fight won, then the game closed on the result screen. The next start must hold exactly what leaving the
// screen with its button gives: the border boss goes to the court, the zone boss waits for Yama.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame } from '../src/game.js';
import { syncSceneZone } from '../src/data.js';
import { SEV } from '../src/z3f-severin.js';

const copy = x => JSON.parse(JSON.stringify(x));
const load = save => { const g = createGame(); g.onChange = () => {}; g.save = () => true; assert.equal(g.restore(copy(save)), true); return g; };
const fresh = zone => { const g = createGame(); g.onChange = () => {}; g.save = () => true; g.zone = zone; syncSceneZone(zone); return load(g.snapshot()); };
const outcome = g => copy({ active:g.bossJustice.active, phase:g.bossJustice.ledger[g.bossJustice.active]?.phase, guides:g.bossGuides.zones,
  stories:g.storyQueue.map(s => s.key), waiting:g.bossGuideWaiting(), player:[g.player.x, g.player.y], coin:g.coin, bag:g.inventory });
/** Play `start` to its win; give back the save written at that moment and the save after the button. */
function win(zone, start) {
  const g = fresh(zone); let closed = null;
  g.paused = false; g.hp = g.hpMax;
  g.save = function () { if (this.battle?.over === 'win') closed ||= copy(this.snapshot()); return true; };
  start(g); assert.ok(g.battle, 'the fight starts');
  for (let n = 0; n < 400 && !g.battle.over; n++) {
    const b = g.battle;
    if (b.pendingWave) { assert.ok(b.kind === 'frontierBreach' ? g.advanceFrontierBreachWave() : g.advanceZoneEventWave()); continue; }
    b.youHp = b.youMax; b.commandBusy = false; delete b.turnAction;
    for (const f of b.foes) f.hp = Math.min(f.hp, 1);
    b.selectedFoeId = b.foes.find(f => f.hp > 0)?.id; g.battleAct('atk');
  }
  assert.equal(g.battle.over, 'win'); assert.ok(closed, 'the win is saved at once');
  g.endBattle();
  return { closed, left:g.snapshot() };
}
const event = key => g => { (g.zoneEvents[g.zone] ??= {})[key] = 'pending'; g.startZoneEvent(key); };
const boss = g => { g.bossCanChallenge = () => true; if (g.zone === 'west') (g.zoneEvents.west ??= {})[SEV.jormKey] = 'cleared'; g.startZoneBoss(true); };
const CASES = [['th', event('frontierBreach'), 'th:frontierBreach'], ['asia', event('asiaRageBreach'), 'asia:asiaRageBreach'], ['cyberhell', event('cyberBreach'), 'cyberhell:cyberBreach'],
  ['th', event('thBorderBoss'), null], ['th', boss, null], ['asia', boss, null], ['west', boss, null]];

for (const [zone, start, docket] of CASES) test(`closing on the result screen changes nothing: ${zone} ${docket || 'zone boss'}`, () => {
  const { closed, left } = win(zone, start), after = load(closed);
  assert.deepEqual(outcome(after), outcome(load(left)));
  assert.equal(after.bossJustice.active, docket);
  if (!docket) assert.equal(after.bossGuides.zones[zone].won, true);
  // the steps are done once: the next save no longer carries the fight
  const again = after.snapshot();
  assert.equal(again.wonBattle, null);
  assert.deepEqual(outcome(load(again)), outcome(after));
});

test('the fourth border boss (Valdric, Zone 3) goes to the court from the same record', () => {
  const save = { ...copy(fresh('west').snapshot()), wonBattle:{ kind:'zoneEvent', zone:'west', eventKey:'westVampireBreach', who:'Valdric', over:'win', foes:[] } };
  assert.equal(load(save).bossJustice.active, 'west:westVampireBreach');
});

test('only a won boss-type fight is written down', () => {
  const g = fresh('th');
  assert.equal(g.snapshot().wonBattle, null);
  event('frontierBreach')(g); assert.equal(g.snapshot().wonBattle, null, 'a running fight');
  g.battle.over = 'lose'; assert.equal(g.snapshot().wonBattle, null, 'a lost fight');
});

test('a save already broken by this gets its boss back, without replaying scenes', () => {
  for (const zone of ['th', 'asia', 'west']) {
    const save = copy(win(zone, boss).closed); delete save.wonBattle;
    const g = load(save);
    assert.equal(g.bossGuides.zones[zone].won, true, zone);
    assert.equal(g.bossGuideWaiting(), zone !== 'west', zone);
    assert.ok(!g.storyQueue.some(s => s.key.startsWith('boss-guide-')), zone);
  }
  const g = fresh('asia'); g.bossCleared.th = true; g.zoneTravel.visited.asia = true;
  const coin = g.coin, later = load(g.snapshot());
  assert.equal(later.bossGuides.zones.th.farewell, true, 'already in the next land: he has gone home'); assert.equal(later.coin, coin);
});
