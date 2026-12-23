// FB8 EV5 (owner 23 Dec): the old ape's hearing froze - the mirror left one dead "no punishment" choice and the Gate of Heaven was not built.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

globalThis.Image = class {};
globalThis.document = { documentElement:{} };
const { createGame } = await import('../src/game.js');
const { ALL_CASES, isPure } = await import('../src/cases.js');
const { SITA_CASE, storyCaseRows } = await import('../src/z1-events.js');
const { STATIONS, CREW, isTrialDestination } = await import('../src/data.js');
const { actorFromLegacy } = await import('../src/roster.js');

const ZONE_KEYS = ['th', 'asia', 'west', 'cyberhell'];
const zoneOf = c => c.zone || 'th';
const station = (k, extra = {}) => ({ def:STATIONS.find(d => d.k === k), slots:[], crewK:null, intensity:3, build:0, buildWait:false,
  repair:0, repairWait:false, arrivalElapsed:0, fire:0, speedLv:0, capLv:0, fuelLv:0, mgCd:0, ...extra });
const DESTINATIONS = STATIONS.filter(isTrialDestination).map(d => d.k);
const SETUPS = {
  'no station':() => [station('sala'), station('tarang')],
  'punishment stations, no gate':() => [station('sala'), station('tarang'), ...DESTINATIONS.filter(k => k !== 'sawan').map(k => station(k))],
  'gate still being built':() => [station('krata'), station('sawan', { build:Date.now() + 60000 })],
  'everything built':() => [station('sala'), station('tarang'), ...DESTINATIONS.map(k => station(k))],
  'only the gate':() => [station('sala'), station('tarang'), station('sawan')],
};

/** One game with exactly this soul at the head of the court. */
function courtWith(def, setup, mirror) {
  const g = createGame();
  g.zone = zoneOf(def);
  g.stations = SETUPS[setup]();
  g.crew = [actorFromLegacy({ at:null }, g.zone, CREW.find(c => c.k === 'taan').k)];
  g.queue = []; g.courtArrivals = []; g.food = 100;
  const soul = { id:9000, case:def.k, kind:def.kind, who:def.who || def.name, name:def.name, sex:def.sex, sp:def.sp, pure:isPure(def),
    deeds:[...def.seen.map(d => ({ ...d, known:true })), ...(def.hidden || []).map(d => ({ ...d, known:false }))],
    merits:(def.merits || []).map(m => ({ ...m })), lines:[], said:[], waited:0, presses:0, resist:!!def.resist,
    ...(def.k === SITA_CASE.k ? { storyHearing:true } : {}), ...(mirror ? { revealed:{ mirror:true } } : {}) };
  soul.deserved = soul.pure ? 0 : 3;
  g.queue.push(soul);
  return { g, soul };
}

/** Every warrant the screen would let the player press. */
function issuable(g, soul) {
  const out = [];
  const first = g.trialWarrant(soul, {});
  const places = [...first.dests.filter(x => g.stFree(x) > 0).map(x => x.def.k), ...(first.openGate ? ['sawan'] : [])];
  for (const st of places) for (const cr of [null, ...g.freeCrew().map(c => c.k)]) for (const inten of [null, 1, 2, 3, 4, 5]) {
    const w = g.trialWarrant(soul, { st, cr, inten });
    if (inten && !w.forces.includes(inten)) continue;
    if (w.ready) out.push({ st, cr, inten, w });
  }
  return out;
}

const cases = [...ALL_CASES, SITA_CASE];

test('EV5: every case of the four zones, with and without the mirror, with and without stations, has a warrant or a way out', () => {
  let walked = 0;
  for (const def of cases) for (const setup of Object.keys(SETUPS)) for (const mirror of [false, true]) {
    const { g, soul } = courtWith(def, setup, mirror), list = issuable(g, soul), at = `${def.k} · ${setup} · mirror ${mirror}`;
    walked++;
    if (!list.length) {
      // nothing to sentence with: the screen says so (trial.noDestinations) and the close button leads to the construction signs
      assert.equal(g.trialWarrant(soul, {}).dests.filter(x => g.stFree(x) > 0).length, 0, `${at}: a station is free but nothing can be issued`);
      continue;
    }
    for (const x of list) {
      if (x.w.heaven) continue;
      assert.ok(x.inten >= 1 && x.inten <= 5, `${at}: ${x.st} takes a level`);
    }
    for (const st of new Set(list.filter(x => !x.w.heaven).map(x => x.st)))
      assert.equal(new Set(list.filter(x => x.st === st).map(x => x.inten)).size, 5, `${at}: all five levels at ${st}`);
  }
  assert.ok(walked > 600, `walked ${walked}`);
});

test('EV5: a pure story or quest soul can always be sent to heaven, built gate or not, in every zone', () => {
  const stories = cases.filter(c => isPure(c) && (c.quest || storyCaseRows(zoneOf(c)).some(r => r.k === c.k)));
  assert.ok(stories.some(c => c.k === 'apeelder'), 'the old ape is one of them');
  for (const def of stories) for (const setup of Object.keys(SETUPS)) for (const mirror of [false, true]) {
    const { g, soul } = courtWith(def, setup, mirror);
    assert.ok(issuable(g, soul).some(x => x.w.heaven), `${def.k} · ${setup} · mirror ${mirror}`);
  }
});

test('EV5: the stuck save - mirror used on the old ape, cauldron and keeper picked, no gate', () => {
  const ape = ALL_CASES.find(c => c.k === 'apeelder');
  const { g, soul } = courtWith(ape, 'punishment stations, no gate', true);
  assert.equal(g.trialAnswer(soul).intensity, 0, 'the mirror says: do not punish');
  const keeper = g.freeCrew()[0].k, w = g.trialWarrant(soul, { st:'krata', cr:keeper });
  assert.deepEqual(w.forces, [1, 2, 3, 4, 5]);
  assert.deepEqual(w.missing, ['force']);
  assert.equal(g.trialWarrant(soul, { st:'krata', cr:keeper, inten:3 }).ready, true);
  // punishing him is still a wrong verdict, as in any case
  assert.equal(g.assign(soul.id, 'krata', keeper, 3), true);
  assert.equal(g.apeVerdict, 'punished');
  assert.equal(g.storyCaseDone.apeelder, true);
});

test('EV5: with no gate the old ape goes to heaven from the hearing - scored as right, no keeper, nothing postponed', () => {
  const { g, soul } = courtWith(ALL_CASES.find(c => c.k === 'apeelder'), 'no station', false);
  const coin = g.coin, ascended = g.ascended, judged = g.casesDone;
  assert.equal(g.trialWarrant(soul, { st:'sawan' }).ready, true);
  assert.equal(g.sendToHeavenUnbuilt(soul.id), true);
  assert.equal(g.apeVerdict, 'heaven');
  assert.equal(g.storyCaseDone.apeelder, true);
  assert.equal(g.casesDone, judged + 1);
  assert.equal(g.ascended, ascended + 1);
  assert.ok(g.coin > coin);
  assert.equal(g.queue.includes(soul), false);
  assert.ok(g.storyQueue.some(x => x.key === 'z2-wukong-open'), 'Wukong still comes');
  assert.equal(g.closed[0].stK, 'sawan');
  assert.equal(g.closed[0].crewK, null);
  assert.equal(g.sendToHeavenUnbuilt(soul.id), false, 'once only');
});

test('EV5: once the gate stands, the ordinary road is used again; an ordinary pure soul gets no shortcut', () => {
  const ape = courtWith(ALL_CASES.find(c => c.k === 'apeelder'), 'everything built', true);
  assert.equal(ape.g.canSendToHeavenUnbuilt(ape.soul), false);
  assert.equal(ape.g.sendToHeavenUnbuilt(ape.soul.id), false);
  const random = courtWith(ALL_CASES.find(c => c.k === 'scapegoat'), 'punishment stations, no gate', false);
  assert.equal(random.g.canSendToHeavenUnbuilt(random.soul), false);
  // FB8-T3 GT (owner 23 Dec): a story soul that still carries karma has the same choice (the button gives nothing away)
  const guilty = courtWith(ALL_CASES.find(c => c.k === 'orochiman'), 'no station', true);
  assert.equal(guilty.g.canSendToHeavenUnbuilt(guilty.soul), true);
});

test('EV5: the screen draws the warrant from the game rule and keeps the mirror answer as a mark, not a dead button', () => {
  const ui = readFileSync(new URL('../src/ui.js', import.meta.url), 'utf8');
  assert.match(ui, /g\.trialWarrant\(s, pick\)/);
  assert.match(ui, /class="force-answer"/);
  assert.doesNotMatch(ui, /orb-choice is-revealed" disabled title="\$\{esc\(t\('trial\.noPunishment'\)\)\}/);
});
