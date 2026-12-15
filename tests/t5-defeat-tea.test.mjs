// KO1 retains the T5 recovery clocks. Only the room presentation continues after wake-up.
import test from 'node:test';
import assert from 'node:assert/strict';
import { waitingEvents } from '../src/npc-stand.js';
import { storyOf } from '../src/story.js';
import { SITA_CHOICE_KEYS } from '../src/z1-events.js';
import { createGame } from '../src/game.js';
import { STATIONS } from '../src/data.js';
import { actorFromLegacy, syncRoster } from '../src/roster.js';
import { actorStanding } from '../src/actor-recovery.js';
import { TEA_WAKE_MS, RECOVERY_LIE_MS, RECOVERY_NIRA_RUN_MS, RECOVERY_SLEEP_MS, RECOVERY_TOTAL_MS, recoveryPhase, niraRunPose, teaBackground, teaRoom, NIRA_WAKE_LINE } from '../src/tea-recovery.js';
import { makeRoom } from '../src/room.js';
globalThis.Image ??= class { set src(v){ this._src=v; this.onerror?.(); } get src(){ return this._src; } };

function game(kinds = ['taan', 'plerng']) {
  const g = createGame(); g.zone = 'th'; g.save = () => true; g.onChange = () => {};
  g.crew = kinds.map(k => actorFromLegacy({ k, morale: 100 }, 'th'));
  g.guard = null; g.roster = {}; syncRoster(g); g.party.members = kinds;
  g.stations = STATIONS.map(def => ({ def, build: 0, slots: [] }));
  return g;
}
const withCanvas = fn => {
  const prevWindow = globalThis.window, prevDocument = globalThis.document, noop = () => {};
  const ctx = new Proxy({}, { get: (obj, key) => key in obj ? obj[key] : key === 'measureText' ? () => ({ width: 0 }) : () => new Proxy({}, { get: () => noop }) });
  globalThis.window = { addEventListener: noop, removeEventListener: noop }; globalThis.devicePixelRatio = 1;
  globalThis.addEventListener = noop; globalThis.removeEventListener = noop;
  globalThis.document = { createElement: () => ({ getContext: () => ctx }) };
  const cv = { width: 390, height: 844, getContext: () => ctx, addEventListener: noop, removeEventListener: noop, getBoundingClientRect: () => ({ width: 390, height: 844 }) };
  try { return fn(cv); } finally { globalThis.window = prevWindow; globalThis.document = prevDocument; }
};

test('the five beats of the defeat wake-up: lie -> Nira runs -> Nira speaks -> everyone stands -> done', () => {
  assert.equal(recoveryPhase(0), 'lie'); assert.equal(recoveryPhase(RECOVERY_LIE_MS - 1), 'lie');
  assert.equal(recoveryPhase(RECOVERY_LIE_MS), 'run'); assert.equal(recoveryPhase(RECOVERY_LIE_MS + RECOVERY_NIRA_RUN_MS), 'say');
  assert.equal(recoveryPhase(RECOVERY_SLEEP_MS), 'wake'); assert.equal(recoveryPhase(RECOVERY_TOTAL_MS), 'done');
  assert.ok(RECOVERY_LIE_MS >= 1500 && RECOVERY_LIE_MS <= 2000, 'Yama lies "a moment" (brief: 1.5-2 s)');
  assert.ok(NIRA_WAKE_LINE.th && NIRA_WAKE_LINE.en, 'one line, both languages');
  const room = teaRoom('th'), start = niraRunPose(0, room), mid = niraRunPose(RECOVERY_NIRA_RUN_MS / 2, room), end = niraRunPose(RECOVERY_NIRA_RUN_MS, room);
  assert.equal(start.running, true); assert.equal(end.running, false);
  assert.ok(start.point[1] > mid.point[1] && mid.point[1] > end.point[1] - 1e-9, 'she comes up from the door');
  assert.equal(end.face, room.bed[0] < end.point[0] ? -1 : 1, 'facing the bed');
});

test('the original morale clock releases teammates at the wake beat while the room keeps drawing them', () => withCanvas(cv => {
  const g = game(); const [taan, plerng] = g.crew;
  taan.morale = 0; g.downActor(taan);                      // fell and rests at the tea house (recovery rest)
  assert.ok(taan.teaRest?.recovery, 'sits in the tea house');
  g.hp = 1; g.pendingRecovery = { zone: 'th', stage: 'return' };
  g.updateActorRecovery(taan.recoverUntil + 60000);        // the 2-minute timer would have run out - but Yama's wake-up is pending
  assert.ok(taan.teaRest?.recovery, 'still sitting: waits for Nira');
  const R = makeRoom(cv, g, STATIONS.find(d => d.k === 'tea'), teaRoom('th'), teaBackground('th'), null);
  assert.equal(R.setSleep(true), true); assert.equal(R.recoveryBeat(), 'lie');
  R.tick(RECOVERY_LIE_MS); assert.equal(R.recoveryBeat(), 'run'); assert.equal(g.pendingRecovery.stage, 'wake', 'Nira is coming');
  R.tick(RECOVERY_NIRA_RUN_MS); assert.equal(R.recoveryBeat(), 'say');
  assert.ok(taan.teaRest?.recovery && g.pendingRecovery, 'the teammate is still sitting while she speaks');
  assert.equal(g.hp < g.hpMax || g.hp === g.hpMax, true);
  R.tick(RECOVERY_SLEEP_MS - RECOVERY_LIE_MS - RECOVERY_NIRA_RUN_MS); assert.equal(R.recoveryBeat(), 'wake');
  assert.ok(!taan.teaRest, 'the teammate is up at the very beat Yama wakes'); assert.equal(taan.morale, 50); assert.equal(taan.recoverUntil, 0); assert.ok(actorStanding(taan));
  assert.ok(g.pendingRecovery, 'Yama is not free until the last beat');
  R.tick(TEA_WAKE_MS); assert.equal(g.pendingRecovery, null); assert.equal(g.hp, g.hpMax); assert.equal(R.sleeping(), false);
  assert.ok(actorStanding(plerng), 'a teammate who never fell is untouched');
}));

test('a teammate in the tea house for an ordinary rest (not knocked out) is not touched by Nira', () => {
  const g = game(); const taan = g.crew[0];
  g.restActor?.(taan.id);                                  // may refuse (full HP) - the point is that releaseRecoveryTeam only takes recovery rests
  taan.teaRest = { phase: 'rest', zone: 'th', seat: 0, startedAt: Date.now(), until: Date.now() + 100000, returnAt: [1, 1] };
  assert.equal(g.releaseRecoveryTeam(), 0); assert.ok(taan.teaRest);
});

test('ordinary losses send Yama to the tea house; the old punishments are kept; a lost quest fight keeps its step and costs nothing', () => {
  for (const kind of ['soul', 'mob', 'frontier', 'zoneBoss', 'zoneEvent', 'frontierBreach', 'devaTest', 'prisonBreak', 'questFight', 'yama', 'dad']) {
    const g = game(); g.hp = 40; const coin = g.coin;
    g.battle = { kind, zone: 'th', eventKey: 'khunPhaen', over: 'lose', who: 'x', youHp: 0, youMax: g.hpMax, questId: 'none', bg: null };
    g.endBattle(); assert.equal(g.battle, null, kind);
    assert.ok(g.pendingRecovery, kind + ': ends at the tea house'); assert.equal(g.pendingRecovery.zone, 'th');
    if (kind === 'questFight') assert.equal(g.coin, coin, 'the quest fight costs nothing');
    g.completeTeaRecovery(); assert.equal(g.hp, g.hpMax); assert.equal(g.pendingRecovery, null);
  }
  const win = game(); win.battle = { kind: 'questFight', over: 'win', youHp: 30, questId: 'none' }; win.endBattle(); assert.equal(win.pendingRecovery, null, 'a win never wakes at the tea house');
});

function challenge() {
  const g = game([]);
  g.zoneCases.th = 12;
  g.zoneEvents.th = { prisonBreak:'cleared', devaTest:'cleared', frontierBreach:'cleared', sitaHanuman:'pending' };
  g.storyCaseDone.sitaledger = true;
  g.sitaChoice = 'free';
  return g;
}
function lose(g, key) {
  const b = g.startZoneEvent(key);
  b.youHp = 1;
  g.enemyTarget = () => ({id:'you'});
  for (let i=0; i<8 && !b.over; i++) g.battleAct('atk');
  assert.equal(b.over, 'lose');
  g.endBattle();
}
const restored = g => {
  const copy = game([]);
  copy.restore(JSON.parse(JSON.stringify(g.snapshot())));
  return copy;
};
function checkLamp(g) {
  assert.equal(g.pendingRecovery, null);
  assert.equal(g.zoneEvents.th.sitaHanuman, 'cleared');
  assert.equal(g.storyCaseOwed(), 'wanthong');
  assert.deepEqual(g.storyQueue.map(s => s.key).filter(k => k.startsWith('sita-')),
    ['sita-hanuman-lose','sita-hanuman-win','sita-phantom','sita-lamp','sita-return-free']);
  while (g.storyQueue.length && g.storyQueue[0].key !== 'sita-lamp') g.completeStory();
  g = restored(g);
  assert.equal(g.magic.lamp.owned, false);
  g.completeStory();
  assert.equal(g.magic.lamp.owned, true);
  assert.equal(g.notices.filter(n => n === 'lamp-received').length, 1);
  g.completeStory();
  assert.equal(restored(g).storyQueue.some(s => s.key.startsWith('sita-')), false);
}

test('KO1 Hanuman loss finishes the hearing without tea, loot or retry', () => {
  const g = challenge(), coin = g.coin, inventory = {...g.inventory};
  lose(g,'sitaHanuman');
  assert.equal(g.hp, 1); assert.equal(g.coin, coin); assert.deepEqual(g.inventory, inventory);
  assert.equal(g.pendingReward, null);
  assert.equal(storyOf('sita-hanuman-lose').pages[0].title, 'หนุมานหยุดกำปั้นไว้กลางอากาศ');
  checkLamp(g);
});
test('KO1 each verdict survives reloads between scenes and opens the same later cases on either outcome', () => {
  for (const choice of SITA_CHOICE_KEYS) for (const result of ['win','lose']) {
    let g = challenge();
    g.sitaChoice = choice;
    if (result === 'lose') lose(g,'sitaHanuman');
    else {
      const b = g.startZoneEvent('sitaHanuman');
      b.foes[0].hp = 1;
      g.battleAct('atk');
      assert.equal(b.over,'win');
      g.endBattle();
    }
    assert.equal(g.storyQueue.at(-1).key,'sita-return-' + choice);
    assert.equal(g.pendingRecovery,null);
    while (g.storyQueue.length) { g = restored(g); g.completeStory(); }
    g = restored(g);
    assert.ok(g.magic.lamp.owned);
    assert.equal(g.notices.filter(n => n === 'lamp-received').length,1);
    assert.equal(g.storyCaseOwed(),'wanthong');
    g.zoneCases.th = 13; g.storyCaseDone.wanthong = true; g.refreshZoneEvents();
    assert.equal(g.zoneEventStatus('khunPhaen'),'pending');
    g.zoneCases.th = 15; g.zoneEvents.th.khunPhaen = 'cleared'; g.refreshZoneEvents();
    assert.equal(g.zoneEventStatus('thBorderBoss'),'pending');
  }
});

test('KO1 migrates recorded defeats, never an unplayed or interrupted challenge', () => {
  for (const stage of ['seen','queued','sleep']) {
    const g = challenge();
    if (stage === 'seen') g.storySeen['sita-hanuman-lose'] = true;
    if (stage === 'queued') g.queueStory('sita-hanuman-lose');
    if (stage === 'sleep') g.pendingRecovery = {stage,zone:'th',foe:'หนุมาน'};
    checkLamp(restored(g));
  }
  const g = challenge();
  assert.equal(restored(g).zoneEvents.th.sitaHanuman, 'pending');
  g.startZoneEvent('sitaHanuman');
  assert.ok(waitingEvents(restored(g)).some(e => e.key === 'sitaHanuman'));
});
test('KO1 direct challenge from alert still leaves a retryable opponent on the dais', () => {
  const g = challenge();
  Object.assign(g.zoneEvents.th,{sitaHanuman:'cleared',khunPhaen:'pending'});
  lose(g,'khunPhaen');
  assert.ok(g.storyQueue.some(s => s.key === 'z1-khunphaen-lose'));
  assert.equal(g.pendingRecovery.stage, 'return');
  g.completeTeaRecovery();
  for (const state of [g,restored(g)]) assert.ok(waitingEvents(state).some(e => e.key === 'khunPhaen'));
});

test('KO1 all tea rooms keep Yama at wake, stagger every exit and allow skipping at any beat', () => withCanvas(cv => {
  for (const zone of ['th','asia','west','cyberhell']) {
    const run = skipAt => {
      const g = game([]);
      g.zone = zone;
      g.crew = ['taan','plerng','nira'].map(k => actorFromLegacy({k,morale:100},zone));
      syncRoster(g);
      for (const c of g.crew) g.downActor(c);
      const posts = g.crew.map(c => c.teaRest.returnAt);
      g.hp = 1; g.pendingRecovery = {zone,stage:'sleep'};
      const room = teaRoom(zone), R = makeRoom(cv,g,STATIONS.find(d => d.k === 'tea'),room,teaBackground(zone),null);
      R.setSleep(true);
      assert.deepEqual(R.pos().slice(0,2),room.bed);
      if (skipAt != null) { R.tick(skipAt); R.skipRecovery(); R.skipRecovery(); }
      else {
        R.tick(RECOVERY_TOTAL_MS);
        assert.equal(g.pendingRecovery,null);
        const walking = new Map(), threshold = new Set();
        for (let i=0;i<55;i++) {
          R.tick(100);
          for (const p of R.departures()) if (p.phase === 'walking') {
            if (!walking.has(p.actor.id)) walking.set(p.actor.id,i);
            if (p.point[1] >= .91) threshold.add(p.actor.id);
          }
          for (const c of g.crew) if (!R.departures().some(p => p.actor === c)) assert.ok(threshold.has(c.id));
        }
        assert.deepEqual([...walking.keys()],g.crew.map(c => c.id));
        assert.equal(new Set(walking.values()).size,g.crew.length,'starts are staggered');
      }
      assert.deepEqual(R.departures(),[]);
      assert.deepEqual(R.pos().slice(0,2),room.wake);
      assert.equal(g.pendingRecovery,null);
      assert.equal(g.hp,g.hpMax);
      assert.deepEqual(g.crew.map(c => [c.x,c.y]),posts);
      assert.ok(g.crew.every(c => actorStanding(c) && c.morale === 50 && !c.at));
      R.walkTo(.5,.72); R.tick(120);
      assert.notDeepEqual(R.pos().slice(0,2),room.wake);
    };
    for (const t of [null,200,2200,4000,5300,7200]) run(t);
  }
}));

test('a save made in the middle of the wake-up resumes it (lie or Nira beat) and still ends with everybody up', () => withCanvas(cv => {
  for (const stage of ['sleep', 'wake']) {
    const g = game(); const taan = g.crew[0]; taan.morale = 0; g.downActor(taan); g.hp = 1; g.pendingRecovery = { zone: 'th', stage };
    const copy = game(); copy.restore(g.snapshot());
    const t2 = copy.crew[0];
    assert.ok(t2.teaRest?.recovery, stage + ': the sitting teammate survives the save');
    const R = makeRoom(cv, copy, STATIONS.find(d => d.k === 'tea'), teaRoom('th'), teaBackground('th'), null);
    assert.equal(R.setSleep(true), true); assert.equal(R.recoveryBeat(), stage === 'wake' ? 'run' : 'lie');
    R.tick(RECOVERY_TOTAL_MS); R.tick(1);
    assert.equal(copy.pendingRecovery, null, stage); assert.ok(!t2.teaRest); assert.equal(copy.hp, copy.hpMax);
  }
}));
