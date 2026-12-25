// FB11 OR1 (owner 24 Dec, e38): a case that ends in a fight keeps the zone head's comment / stars / reward page until that fight is won.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, loadSave } from '../src/game.js';
import { STATIONS, ZONE_EVENTS, ZONE_BOSS_AT, GUARD, SPOTS } from '../src/data.js';
import { bossJusticeCase, bossJusticeAnswer, interrogateBoss, mirrorBoss, sentenceBoss, ARENA_STORIES } from '../src/boss-justice.js';
import { NOTICES, Z1_STORIES, storyCaseRows } from '../src/z1-events.js';
import { Z2_KIN, Z2_STORY_CASES, Z2_STORIES, Z2_TEXT, Z2_ART, AKURA_TRIAL, DEVA_ASIA_ARRIVAL, Z2_KIN_REPEAT_LINE } from '../src/z2-events.js';
import { storyOf, ABILITY_REWARDS } from '../src/story.js';
import { devaMapActors } from '../src/deva-map.js';
import { setLang, t } from '../src/i18n.js';
import { LOKI } from '../src/z3d-cases.js';
globalThis.document = { documentElement:{} };
globalThis.Image = class { set src(value) {} };

const station = k => ({ def:STATIONS.find(d => d.k === k), crewK:null, intensity:3, fire:0, build:0, slots:[] });
const fresh = () => { const g = createGame(); g.zone = 'asia'; g.coin = 9000; g.stations.push(station('sawan'), station('krata'), station('lan')); g.refreshZoneEvents('asia'); return g; };
const reload = g => { const loaded = createGame(); loaded.restore(JSON.parse(JSON.stringify(g.snapshot()))); return loaded; };
const steady = g => { g.hp = g.hpMax; g.reds = 0; g.dadFight = false; g.over = null; };   // keeps the verdict page: it is what this file tests
const status = (g, k) => g.zoneEventStatus(k);
/** Judge the soul at the head of the queue (a story case when one is due, else any soul). `heaven` = send to the gate of heaven. */
function judgeNext(g, { heaven = false } = {}) {
  g.ensureDevaCase();
  const owed = g.storyCaseOwed();
  if (!g.queue.some(s => !s.kin)) g.spawnSoul();
  const at = g.queue.findIndex(s => !s.kin), soul = g.queue[at];      // the crew's relatives are heard in their own tests below
  if (owed) assert.equal(soul.case, owed, `case ${g.zoneCases.asia + 1} must be the story case ${owed}`);
  g.queue.splice(at, 1);
  const st = { def:STATIONS.find(d => d.k === (heaven ? 'sawan' : 'krata')), crewK:'taan' };
  g.applyVerdict(g.judge(st, { soul, intensity:1 }), soul);
  steady(g);
  return soul;
}
function strike(g) {
  for (const f of g.battle.foes) f.atk = [0, 0];
  const f = g.battle.foes.find(f => f.hp > 0); f.hp = 1; g.battle.selectedFoeId = f.id;
  assert.equal(g.battleAct('atk'), true);
}
function winFight(g) {
  for (let i = 0; i < 60 && g.battle && !g.battle.over; i++) {
    if (g.battle.pendingWave) { assert.ok(g.advanceZoneEventWave()); continue; }
    if (g.battle.breachFinale === 'ready') { g.battle.storyInterlude = null; g.battleAct(g.battle.finaleMove || 'teamJudgment'); continue; }
    strike(g);
  }
  assert.equal(g.battle?.over, 'win'); g.endBattle(); steady(g);
}
const drainStories = g => { const seen = []; for (let i = 0; i < 30 && g.storyQueue.length; i++) { seen.push(g.storyQueue[0].key); g.completeStory(); } return seen; };
const plain = g => g.notices.filter(n => !n.startsWith('kin-') && !n.startsWith('build-open-'));   // FB3-MP6: the rank windows ("you can build X") are not story beats      // notices of the story beats (the relatives' own are tested apart)
const ackAll = g => { const seen = []; for (let i = 0; i < 30 && plain(g).length; i++) { seen.push(plain(g)[0]); g.ackNotice(plain(g)[0]); } return seen; };

/** The page as the game's own window would find it: release when due, read, consume. */
const openPage = g => { g.releaseHeldVerdict(); const sc = g.pendingVerdictScene; g.pendingVerdictScene = null; return sc || null; };
const clearPage = g => { g.pendingVerdictScene = null; g.pendingWarn = null; };
const passCase3 = g => {
  for (let n = 1; n <= 3; n++) { judgeNext(g); clearPage(g); }
  g.startZoneEvent('asiaPrisonFire'); strike(g); g.finishDevaDescent(); g.completeStory(); drainStories(g); ackAll(g);
  g.startZoneEvent('asiaDevaTest'); winFight(g); drainStories(g); clearPage(g);
};
const toCase = (g, n) => { while (g.zoneCases.asia < n - 1) { judgeNext(g); clearPage(g); drainStories(g); ackAll(g); } };
const loseFight = g => {
  g.battle.foes.forEach(f => { f.hp = 99999; f.atk = [999, 999]; }); g.youHp = 1; g.battle.youHp = 1;
  for (let i = 0; i < 12 && !g.battle.over; i++) g.battleAct('atk');
  assert.equal(g.battle.over, 'lose'); g.endBattle(); g.hp = g.hpMax; g.over = null; g.pendingRecovery = null;
};

function scenario(g, eventKey, caseKey, judge) {
  const before = { coin:g.coin, ledger:g.ledger.length, star5:g.star5 };
  const soul = judge();
  assert.equal(soul.case, caseKey);
  assert.equal(g.zoneEventStatus(eventKey), 'pending');
  assert.equal(g.pendingVerdictScene, null, 'no head page before the reveal and the fight');
  assert.equal(g.heldVerdictScenes.length, 1); assert.equal(g.heldVerdictScenes[0].scene.id, soul.id);
  assert.equal(g.ledger.length, before.ledger + 1, 'the verdict itself is recorded at once');
  drainStories(g); ackAll(g);
  assert.equal(openPage(g), null, 'not between the reveal and the fight');
  return soul;
}
function fightOut(g, eventKey, soulId) {
  assert.ok(g.startZoneEvent(eventKey));
  assert.equal(g.releaseHeldVerdict(), false, 'never during the fight');
  loseFight(g); drainStories(g);
  assert.equal(openPage(g), null, 'a lost fight shows nothing');
  assert.equal(g.heldVerdictScenes.length, 1, 'and loses nothing');
  g = reload(g);
  assert.equal(g.heldVerdictScenes.length, 1, 'kept through save / load'); assert.equal(g.pendingVerdictScene, null);
  g.startZoneEvent(eventKey); g = reload(g);   // closed the game in the middle of the fight
  assert.equal(g.heldVerdictScenes.length, 1); assert.equal(openPage(g), null);
  assert.ok(g.startZoneEvent(eventKey));
  for (let i = 0; i < 60 && g.battle && !g.battle.over; i++) strike(g);
  assert.equal(g.battle.over, 'win'); g.endBattle(); g.hp = g.hpMax; g.over = null;
  assert.ok(g.storyQueue.length, 'the end-of-fight scene comes first');
  assert.equal(g.releaseHeldVerdict(), false);
  g = reload(g); drainStories(g);
  const coin = g.coin, score = g.scoreSum;
  const page = openPage(g);
  assert.ok(page, 'the page comes after the end of the fight'); assert.equal(page.id, soulId);
  assert.equal(g.coin, coin, 'opening it pays nothing'); assert.equal(g.scoreSum, score);
  assert.equal(openPage(g), null, 'once');
  g = reload(g);
  assert.equal(g.heldVerdictScenes.length, 0); assert.equal(openPage(g), null, 'and not again after a reload');
  return g;
}

test('OR1: old ape -> Wukong, then Orochi: the head page waits for the win, survives losing and reloading, opens once', () => {
  let g = fresh(); passCase3(g); toCase(g, 7);
  const ape = scenario(g, 'asiaWukong', 'apeelder', () => judgeNext(g, { heaven:true }));
  g = fightOut(g, 'asiaWukong', ape.id); ackAll(g);
  toCase(g, 9);
  const orochi = scenario(g, 'asiaOrochi', 'orochiman', () => judgeNext(g));
  g = fightOut(g, 'asiaOrochi', orochi.id);
});

test('OR1: an ordinary case is not held; a third red verdict is not held either', () => {
  const g = fresh(); passCase3(g);
  judgeNext(g); assert.ok(g.pendingVerdictScene, 'an ordinary case shows the head at once'); assert.equal((g.heldVerdictScenes || []).length, 0);
  clearPage(g); toCase(g, 7); g.reds = 2;
  const soul = g.queue.find(s => s.case === 'apeelder');
  g.applyVerdict({ ...g.judge({ def:STATIONS.find(d => d.k === 'krata'), crewK:'taan' }, { soul, intensity:3 }), score:10 }, soul);
  assert.ok(g.dadFight); assert.ok(g.pendingVerdictScene, 'the head comes himself: his page is not put off'); assert.equal((g.heldVerdictScenes || []).length, 0);
});

test('OR1: every case whose verdict opens a fight holds its page - Lady Wanthong, the beggar of the temple, the priest who is Loki', () => {
  for (const [zone, soulCase, eventKey] of [['th', 'wanthong', 'khunPhaen'], ['th', 'devaMonk', 'devaTest'], ['west', LOKI.caseKey, LOKI.eventKey]]) {
    const g = createGame(); g.zone = zone; g.coin = 9000; g.zoneEvents[zone] = { [eventKey]:'pending' };
    g.pendingVerdictScene = { id:7, zone, kind:'review' };
    g.holdVerdictForFight({ case:soulCase, id:7 });
    assert.equal(g.pendingVerdictScene, null, soulCase); assert.equal(g.heldVerdictScenes[0].eventKey, eventKey);
    assert.equal(g.releaseHeldVerdict(), false);
    g.zoneEvents[zone][eventKey] = 'cleared';
    assert.equal(g.releaseHeldVerdict(), true); assert.equal(g.pendingVerdictScene.id, 7);
  }
});
