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

// FB9-T4 (owner, T3 follow-up): the after-verdict scene has already played, so a story / quest / known soul never comes back to be judged again
test('GT: the wrong soul is a wrong verdict - no reward, karma, the case is closed and does not come back', () => {
  for (const def of stories.filter(c => !isPure(c))) {
    const { g, soul } = court(def);
    const coin = g.coin, up = g.ascended, karma = g.karma, judged = g.casesDone;
    assert.equal(g.sendToHeavenUnbuilt(soul.id), true, def.k);
    assert.equal(g.coin, coin, def.k);
    assert.equal(g.ascended, up, def.k);
    assert.ok(g.karma > karma, def.k + ' karma');
    assert.equal(g.casesDone, judged + 1, def.k);
    assert.equal(g.closed[0].verdict.right, false, def.k);
    assert.equal(g.queue.includes(soul), false, def.k + ' is not back in the queue');
    assert.equal(g.sendToHeavenUnbuilt(soul.id), false, def.k + ' cannot be judged twice');
    const scenes = [...g.storyQueue.map(p => p.key), ...g.notices];
    assert.equal(new Set(scenes).size, scenes.length, def.k + ' queues each scene once');
  }
});

// the built gate: the warrant is judged when issued, the soul only walks there - the same rule when the walk ends
function arrive(def, extra) {
  const { g, soul } = court(def, extra);
  const st = { def:STATIONS.find(d => d.k === 'sawan'), slots:[], crewK:null, intensity:1, build:0, buildWait:false, repair:0, repairWait:false, arrivalElapsed:0, fire:0, speedLv:0, capLv:0, fuelLv:0, mgCd:0 };
  const slot = { soul, intensity:1, progress:1, need:1, work:null, verdict:g.judge(st, { soul, intensity:1 }) };
  g.queue.splice(g.queue.indexOf(soul), 1); st.slots.push(slot); g.stations = [st];
  const coin = g.coin;
  g.finish(st, slot);
  return { g, soul, gained:g.coin - coin };
}

test('GT: the built gate - story, quest and known souls do not come back, an ordinary soul still does', () => {
  for (const def of stories.filter(c => !isPure(c))) {
    const { g, soul, gained } = arrive(def);
    assert.equal(g.queue.includes(soul), false, def.k);
    assert.equal(gained, 0, def.k + ' pays nothing');
    assert.equal(g.closed[0].soul, soul, def.k);
    assert.equal(g.closed[0].verdict.right, false, def.k);
    assert.equal(g.sentences.some(x => x.soul === soul), false, def.k + ' waits for no gate check');
  }
  const plain = ALL_CASES.find(c => !stories.includes(c) && !isPure(c));
  const ordinary = arrive(plain);
  assert.equal(ordinary.g.queue.filter(s => s === ordinary.soul).length, 1, 'an ordinary soul is back in the queue');
  const relative = arrive(plain, { kin:plain.k });
  assert.equal(relative.g.queue.includes(relative.soul), false, 'a relative is not');
});
