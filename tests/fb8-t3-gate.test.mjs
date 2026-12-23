// FB8-T3 GT: with no Gate of Heaven built, the choice is there for every story, quest and relative's soul - it must not tell who is pure.
import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.Image = class {};
globalThis.document = { documentElement:{} };
const { createGame } = await import('../src/game.js');
const { ALL_CASES, isPure } = await import('../src/cases.js');
const { storyCaseRows } = await import('../src/z1-events.js');
const { STATIONS } = await import('../src/data.js');

const zoneOf = c => c.zone || 'th';
const stories = ALL_CASES.filter(c => c.quest || storyCaseRows(zoneOf(c)).some(r => r.k === c.k));
function court(def, extra = {}) {
  const g = createGame();
  g.zone = zoneOf(def); g.stations = []; g.queue = []; g.courtArrivals = [];
  const soul = { id:9000, case:def.k, kind:def.kind, who:def.who || def.name, name:def.name, sex:def.sex, sp:def.sp, pure:isPure(def),
    deeds:[...def.seen, ...(def.hidden || [])].map(d => ({ ...d, known:true })), merits:[], lines:[], said:[], waited:0, presses:0, ...extra };
  soul.deserved = soul.pure ? 0 : 3;
  g.queue.push(soul);
  return { g, soul };
}

test('GT: the open gate is offered to pure and impure story souls alike, in every zone', () => {
  assert.ok(stories.some(c => isPure(c)) && stories.some(c => !isPure(c)));
  for (const def of stories) {
    const { g, soul } = court(def);
    assert.equal(g.canSendToHeavenUnbuilt(soul), true, def.k);
    assert.equal(g.trialWarrant(soul, {}).openGate, true, def.k);
  }
  const plain = ALL_CASES.find(c => !stories.includes(c) && !isPure(c));
  assert.equal(court(plain).g.canSendToHeavenUnbuilt(court(plain).soul), false, 'an ordinary soul still needs the built gate');
  const rel = court(plain, { kin:plain.k });
  assert.equal(rel.g.canSendToHeavenUnbuilt(rel.soul), true, "a relative's soul has it too");
});

test('GT: the right soul goes up and is paid', () => {
  const { g, soul } = court(stories.find(c => c.k === 'apeelder'));
  const coin = g.coin, up = g.ascended;
  assert.equal(g.sendToHeavenUnbuilt(soul.id), true);
  assert.equal(g.ascended, up + 1);
  assert.ok(g.coin >= coin + 60);
  assert.equal(g.queue.includes(soul), false);
});

test('GT: the wrong soul is a wrong verdict - no reward, karma, back in the queue, and it can still be judged', () => {
  for (const def of stories.filter(c => !isPure(c))) {
    const { g, soul } = court(def);
    const coin = g.coin, up = g.ascended, karma = g.karma, judged = g.casesDone;
    assert.equal(g.sendToHeavenUnbuilt(soul.id), true, def.k);
    assert.equal(g.coin, coin, def.k);
    assert.equal(g.ascended, up, def.k);
    assert.ok(g.karma > karma, def.k + ' karma');
    assert.equal(g.casesDone, judged + 1, def.k);
    assert.equal(g.closed[0].verdict.right, false, def.k);
    assert.equal(g.queue.filter(s => s === soul).length, 1, def.k + ' is back in the queue once');
    assert.ok(!g.over, def.k);
    g.stations = [{ def:STATIONS.find(d => d.k === 'krata'), slots:[], crewK:null, intensity:3, build:0, buildWait:false, repair:0, repairWait:false, arrivalElapsed:0, fire:0, speedLv:0, capLv:0, fuelLv:0, mgCd:0 }];
    assert.ok(g.trialWarrant(soul, {}).dests.some(x => x.def.k === 'krata'), def.k + ' can be sent to a punishment station');
  }
});
