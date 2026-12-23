// FB8-T3 EV2 (owner 23 Dec): the spirits the officers know come one at a time - the next only when the one before has been judged and an ordinary case
// has been judged after it. Same rule in every zone; nobody is lost; a save with several already waiting plays on. (Zone 1 has no such spirit.)
import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame } from '../src/game.js';
import { Z2_KIN } from '../src/z2-events.js';
import { Z3_KIN } from '../src/z3g-kin.js';
import { Z4_KIN } from '../src/z4c-cases.js';
import { harbourTravel } from './helpers/travel.mjs';
globalThis.document = { documentElement:{} };
globalThis.Image = class { set src(value) {} };

const ZONES_KIN = {
  asia:{ rows:Z2_KIN, events:{ asiaPrisonFire:'cleared', asiaDevaTest:'cleared' }, cases:4 },
  west:{ rows:Z3_KIN, events:{ westHypnotized:'cleared', westVampireBreach:'cleared', westDevaTest:'cleared' }, cases:10 },
  cyberhell:{ rows:Z4_KIN, events:{ cyberRescue:'cleared', cyberBreach:'cleared', cyberSala:'cleared' }, cases:12 },
};
const reload = g => { const l = createGame(); l.restore(JSON.parse(JSON.stringify(g.snapshot()))); l.save = () => true; l.onChange = () => {}; return l; };
const steady = g => { g.hp = g.hpMax; g.reds = 0; g.dadFight = false; g.over = null; g.pendingWarn = null; g.pendingVerdictScene = null; g.coin = 99999; };
function zoneGame(zone) {
  const g = createGame(); g.save = () => true; g.onChange = () => {}; g.coin = 99999; g.level = 5; g.hpMax = g.hp = 500;
  if (zone !== 'asia') { g.bossCleared.asia = true; assert.equal(harbourTravel(g, zone === 'west' ? 'west' : 'cyberhell'), true); }
  else g.zone = 'asia';
  const z = ZONES_KIN[zone];
  g.zoneEvents[zone] = { ...z.events }; g.zoneCases[zone] = z.cases; g.queue = []; g.kinSeen = {}; g.kinDone = {}; g.kinRest = {}; g.storyQueue.length = 0; g.notices.length = 0;
  g.storyCaseDone = { apeelder:true, guanyinfather:'ok', satorifather:true, redhood:true, lokipriest:true, gingerwitch:true, ...Object.fromEntries(['aiscam', 'kin8', 'kin9'].map(k => [k, true])) };
  for (const k of ['plerng', 'kan', 'boon', 'dam']) if (!g.crew.some(c => c.k === k)) g.hire(k);
  g.guard = g.guard || { id:`${zone}:guard`, k:'guard', kind:'guard', homeZone:zone, morale:100 };
  g.ensureKinCases();
  return g;
}
const waiting = g => g.queue.filter(s => s.kin);
function judge(g, soul) {
  const i = g.queue.indexOf(soul); assert.ok(i >= 0); g.queue.splice(i, 1);
  g.applyVerdict(g.judge({ def:{ k:'krata', name:'ทัณฑ์', pow:1, tags:[] }, crewK:g.crew[0].k }, { soul, intensity:1 }), soul); steady(g);
}
const ordinarySoul = g => { let s = g.queue.find(x => !x.kin); if (!s) { g.spawnSoul(); s = g.queue.find(x => !x.kin); } assert.ok(s, 'ordinary spirits keep coming'); return s; };

for (const [zone, z] of Object.entries(ZONES_KIN)) {
  test(`EV2 ${zone}: every known spirit comes, one at a time, an ordinary case between two`, () => {
    let g = zoneGame(zone);
    const came = [], log = [];
    for (let i = 0; i < 80 && Object.keys(g.kinDone).length < z.rows.length; i++) {
      const w = waiting(g);
      assert.ok(w.length <= 1, `two waiting: ${w.map(s => s.kin)}`);
      if (w.length && !came.includes(w[0].kin)) { came.push(w[0].kin); assert.ok(g.notices.includes(`kin-${w[0].kin}`), 'its arrival window'); log.push(`come:${w[0].kin}`); }
      if (w.length) { judge(g, w[0]); log.push('kin'); assert.equal(waiting(g).length, 0, 'nobody new on the relative\'s own verdict'); g.ensureKinCases(); assert.equal(waiting(g).length, 0); }
      else { judge(g, ordinarySoul(g)); log.push('ordinary'); }
      if (i % 3 === 0) g = reload(g);
    }
    assert.deepEqual([...came].sort(), z.rows.map(r => r.k).sort(), `${log.join(' ')}`);
    for (const r of z.rows) assert.ok(g.kinDone[r.k], `${r.k} judged`);
    assert.doesNotMatch(log.filter(x => !x.startsWith('come:')).join(' '), /kin kin/);
  });

  test(`EV2 ${zone}: a relative held in the cell is not lost and the line resumes after it is judged`, () => {
    const g = zoneGame(zone), first = waiting(g)[0]; assert.ok(first);
    g.jailFree = () => 1; assert.equal(g.jail(first.id), true);
    judge(g, ordinarySoul(g)); assert.equal(waiting(g).length, 0, 'the one in the cell is still the one waiting');
    assert.equal(g.release(first.id), true); judge(g, first); judge(g, ordinarySoul(g));
    if (z.rows.length > 1) { assert.equal(waiting(g).length, 1); assert.notEqual(waiting(g)[0].kin, first.kin); }
  });
}

test('EV2: an old save with several already waiting keeps all of them and plays on', () => {
  let g = zoneGame('asia');
  // the old rule: everybody at once - rebuild that state from the new one
  const first = waiting(g)[0];
  for (const k of ['fakecup', 'A2']) { g.kinSeen = Object.fromEntries(Z2_KIN.filter(r => r.k !== k).map(r => [r.k, true])); g.kinDone = Object.fromEntries(Z2_KIN.filter(r => r.k !== k).map(r => [r.k, { verdict:'punished', choice:0 }])); g.ensureKinCases(); g.kinDone = {}; g.kinSeen = { [first.kin]:true, fakecup:true, A2:k === 'A2' }; }
  assert.equal(waiting(g).length, 3);
  const snap = JSON.parse(JSON.stringify(g.snapshot())); delete snap.kinRest;
  g = createGame(); g.restore(snap); g.save = () => true; g.onChange = () => {};
  assert.equal(waiting(g).length, 3, 'nobody dropped');
  for (const soul of [...waiting(g)]) { judge(g, soul); }
  assert.equal(waiting(g).length, 0);
  judge(g, ordinarySoul(g)); assert.equal(waiting(g).length, 1, 'the next one not yet here');
  assert.equal(Object.keys(g.kinDone).length, 3);
});

test('EV2: no story case count or zone boss waits for a relative - the counts still rise with ordinary cases', () => {
  const g = zoneGame('asia'), before = g.zoneCases.asia, held = waiting(g)[0];
  for (let i = 0; i < 12; i++) judge(g, ordinarySoul(g));
  assert.equal(g.zoneCases.asia, before + 12); assert.deepEqual(waiting(g), [held]);
});
