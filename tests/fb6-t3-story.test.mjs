// FB6-T3 (owner 23 Dec 2026): the story from meeting Tanthasura to entering Zone 2.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame } from '../src/game.js';
import { syncSceneZone, CHALLENGE_STORY_KEY, challengeKeyOf } from '../src/data.js';
import { queueBossJustice, bossJusticeCase, ARENA_STORIES } from '../src/boss-justice.js';
import { beginDungeon, dungeonStatus } from '../src/zone-travel.js';
import { routeMerchant } from '../src/route-merchant.js';

globalThis.Image ??= class {};
globalThis.document ??= { documentElement:{} };

const quiet = g => { g.save = () => true; g.onChange = () => {}; return g; };
function arena(zone = 'th') {
  const g = quiet(createGame()); g.zone = zone; syncSceneZone(zone); g.snapshot();
  g.zoneEvents[zone] = { [CHALLENGE_STORY_KEY[zone]]:'cleared' };
  return g;
}
const reload = g => { const h = quiet(createGame()); assert.equal(h.restore(JSON.parse(JSON.stringify(g.snapshot()))), true); return h; };
const courtScenes = g => g.storyQueue.filter(p => /boss-(to-dais|punished|released)$/.test(p.key));
/** A save made before 23 Dec while the court held the boss of the 10-wave trial: the same docket the old build wrote, under its own key. */
function heldByOldBuild(zone, phase) {
  const g = arena(zone); g.stations = [];
  g.zoneTravel = { ...(g.zoneTravel || {}), active:{ route:zone === 'th' ? 'th:asia' : 'asia:west', checkpoint:0, cleared:[], defeated:[], patrolDefeated:[], attempt:0, pending:null } };
  assert.equal(queueBossJustice(g, { kind:zone === 'th' ? 'frontierBreach' : 'zoneEvent', zone, eventKey:CHALLENGE_STORY_KEY[zone], over:'win',
    foes:[{ who:'หัวหน้า', sp:`boss-frontier-${zone}`, boss:true }] }), true);
  const [raidId] = Object.keys(g.bossJustice.ledger), id = `${zone}:${challengeKeyOf(zone)}`;
  const docket = { ...g.bossJustice.ledger[raidId], id, phase };
  g.bossJustice = { version:1, active:id, ledger:{ [id]:docket } };
  g.storyQueue = []; g.storySeen = {};
  const scenes = ARENA_STORIES[zone];
  if (phase === 'capture') g.queueStory(scenes.toDais);
  if (phase === 'aftermath') { g.queueStory(scenes.punished); g.queueStory(scenes.released); }
  return g;
}

for (const zone of ['th', 'asia']) for (const phase of ['capture', 'dais', 'trial', 'aftermath']) {
  test(`EV15 old save (${zone}, held in court at "${phase}"): the court closes by itself - no scene, no temporary chamber, the road comes back`, () => {
    const g = heldByOldBuild(zone, phase);
    assert.equal(g.stations.length, 1, 'the old build requisitioned a chamber');
    const h = reload(g);
    assert.equal(bossJusticeCase(h), null);
    assert.equal(h.bossJustice.active, null);
    assert.deepEqual(courtScenes(h), []);
    assert.equal(h.stations.some(st => st.bossCourtTemporary), false);
    assert.equal(beginDungeon(h, zone === 'th' ? 'asia' : 'west'), true, 'the road opens again');
    assert.ok(dungeonStatus(h));
    assert.equal(reload(h).bossJustice.active, null, 'and stays closed');
  });
}

test('EV15 the court after the raid is untouched', () => {
  const g = arena('th');
  assert.equal(queueBossJustice(g, { kind:'frontierBreach', zone:'th', eventKey:'frontierBreach', over:'win', foes:[{ who:'ทัณฑสูร', sp:'boss-frontier-th', boss:true }] }), true);
  const h = reload(g);
  assert.equal(bossJusticeCase(h)?.phase, 'capture');
  assert.equal(courtScenes(h).length, 1);
});

test('EV14b beaten once, Tanthasura is gone from the arena - also in a save that already won; the other borders keep their rematch', () => {
  const g = arena('th');
  assert.equal(g.challengeUnlocked(), true);
  g.challenge = { th:{ checkpoint:0, paidWave:10, wins:1 } };
  assert.equal(g.challengeUnlocked(), false);
  assert.equal(g.startChallenge(), null);
  assert.equal(reload(g).challengeUnlocked(), false);
  const lost = arena('th'); lost.challenge = { th:{ checkpoint:5, paidWave:5, wins:0 } };
  assert.equal(lost.challengeUnlocked(), true, 'the player who lost finds him still there');
  for (const zone of ['asia', 'west', 'cyberhell']) {
    const o = arena(zone); o.challenge = { [zone]:{ checkpoint:0, paidWave:10, wins:1 } };
    assert.equal(o.challengeUnlocked(), true, zone);
  }
});

test('EV9b the hell merchant of border 1-2 waits on the road just before the turn to the arena; the other borders are where they were', () => {
  assert.deepEqual(routeMerchant('th:asia'), [.551, .336]);
  assert.deepEqual(routeMerchant('asia:west'), [.48, .74]);
});
