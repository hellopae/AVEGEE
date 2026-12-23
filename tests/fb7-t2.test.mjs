// FB7-T2 [GU7] (owner 23 Dec: "see the gate court first, like the way out"): walking back lands in the destination's gate court, by the lower steps.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

globalThis.Image = class {};
globalThis.document = { documentElement:{} };
const { createGame } = await import('../src/game.js');
const { FRONTIER } = await import('../src/data.js');
const { beginMapTravel, finishMapTravel } = await import('../src/map-travel.js');
const { frontierRoadMouth, standAtRoadMouth, frontierExits, frontierSession, clearFrontierSession, FRONTIER_EXIT, FRONTIER_EXIT_TRIGGER, ARRIVAL_CLEAR } = await import('../src/frontier.js');
const { frontierWalkable, frontierPath, prepareCourtyard } = await import('../src/frontier-navigation.js');
const { exitStep } = await import('../src/exit-marker.js');
const { Z4G_KEYS } = await import('../src/seized-keys.js');
const { seizedActive, returnGuardPending } = await import('../src/seized.js');

const uiSource = readFileSync('src/ui.js', 'utf8');
const crossingSource = uiSource.slice(uiSource.indexOf('async function crossBorder('), uiSource.indexOf('\nfunction openOutfit()'));

/** The real crossing code of ui.js on a real game, with the windows replaced by a log. `timers` holds what the court is still waiting on. */
function crossing(g) {
  const log = [], timers = [], ui = { dlgOpen:false };
  const ctx = {
    g, dlg:{ get open() { return ui.dlgOpen; }, close() { ui.dlgOpen = false; } },
    preloadZone:async (to, outfit, boot, show) => { show?.commit?.(); },
    beginMapTravel, finishMapTravel, coverScene:async () => {}, frontierSceneLoad:() => null, themeBackground:() => '',
    standAtRoadMouth, showBattlePlace:o => log.push(`backdrop:${o.gate}:${g.zone}`), enterGateCourt:() => log.push('court'),
    openReturnGuard:() => log.push('guard'), openDungeon:() => log.push('road'), openFrontierWalk:() => log.push('walk'),
    setFullMap() {}, setMapZoom() {}, refresh() {}, borderGateLatched:false, breachPrepOffered:false, rewardOpen:false, storyPlaying:false,
    setTimeout:fn => timers.push(fn),
  };
  vm.createContext(ctx); vm.runInContext(crossingSource, ctx);
  const tick = () => { const fn = timers.shift(); fn?.(); };
  return { log, ui, ctx, timers, tick, cross:(to, mode) => ctx.crossBorder(to, mode, to, false) };
}
const quiet = g => { g.save = () => true; g.onChange = () => {}; return g; };
const atGate = g => Object.assign(g.player, { x:FRONTIER.x, y:FRONTIER.y, tx:FRONTIER.x, ty:FRONTIER.y, path:null });
const nearGate = g => Math.hypot(g.player.x - FRONTIER.x, g.player.y - FRONTIER.y) <= FRONTIER.reach;
const settle = g => { for (let i = 0; i < 80 && g.storyQueue.length; i++) g.completeStory(); g.notices = []; g.pendingZone = null; };
const mouthOf = zone => { const s = frontierSession(zone).player; return [s.x, s.y]; };
const bottomMouth = [FRONTIER_EXIT[0], FRONTIER_EXIT[1] - .09];

test('GU7: in every court the walk-back mouth is just above the lower steps - walkable, clear of every exit, and it does not throw him out', async () => {
  for (const zone of ['th', 'asia', 'west', 'cyberhell']) {
    await prepareCourtyard(zone);
    const [x, y] = frontierRoadMouth(zone, true);
    assert.deepEqual([x, y], bottomMouth, zone);
    assert.equal(frontierWalkable(zone, x, y), true, `${zone}: walkable`);
    assert.ok(frontierPath(zone, [x, y], [.5, .19]).length, `${zone}: a way up to the gate of the town`);
    for (const exit of frontierExits({ zone }, {})) {
      const at = Math.hypot(x - exit.point[0], y - exit.point[1]) <= FRONTIER_EXIT_TRIGGER;
      assert.equal(at, false, `${zone}: clear of ${exit.id}`);
      assert.equal(exitStep({ at, latched:true }).fire, false, `${zone}: ${exit.id} does not fire on arrival`);
    }
  }
  // the way out is as before: the left path where there is one
  assert.ok(frontierRoadMouth('asia')[0] < .2 && frontierRoadMouth('west')[0] < .2);
  assert.deepEqual(frontierRoadMouth('cyberhell'), bottomMouth);
});
test('GU7: walking back he looks into the court; the way out keeps its old facing; foes are cleared off the steps', () => {
  clearFrontierSession();
  const [x, y] = bottomMouth, sess = frontierSession('asia');
  sess.enemies = [{ id:1, x:x + .03, y:y + .1 }, { id:2, x, y:y - ARRIVAL_CLEAR - .05 }];
  standAtRoadMouth('asia', null, true);
  assert.equal(sess.facing, 'up'); assert.equal(sess.arrived, true);
  assert.deepEqual(sess.enemies.map(e => e.id), [2]);
  standAtRoadMouth('asia', null);
  assert.equal(sess.facing, null);
  clearFrontierSession();
});

/** a game in Zone 2 or 3 that has been in the zone below */
function returning(zone) {
  const g = quiet(createGame());
  g.zone = zone; g.zoneTravel.visited = { th:true, asia:true, west:zone === 'west' };
  g.zoneSave = { [zone === 'west' ? 'asia' : 'th']:{ stations:[{ k:'sala' }, { k:'tarang' }], queue:[], held:[], items:[], courtArrivals:[], crew:[], guard:null } };
  atGate(g); return g;
}
for (const [from, to] of [['asia', 'th'], ['west', 'asia']]) {
  test(`GU7: the ordinary way back ${from} > ${to} opens the court of ${to} at its lower steps; the arrival window plays first, once`, async () => {
    clearFrontierSession();
    const g = returning(from), ui = crossing(g);
    assert.equal(await ui.cross(to, 'frontier-return'), true);
    assert.equal(g.zone, to);
    assert.deepEqual(mouthOf(to), bottomMouth);
    assert.equal(nearGate(g), true, 'the town position is at the gate he walks in by');
    assert.equal(ui.ctx.borderGateLatched, true, 'the town does not reopen the court over itself');
    assert.equal(ui.ctx.courtDue, true, 'no zone alert slips in before the court');
    assert.deepEqual(ui.log, [`backdrop:true:${to}`]);
    assert.ok(g.pendingZone?.back && !g.pendingZone.returnWalk, 'the "back in the zone" window is still queued');
    ui.tick(); assert.equal(ui.log.includes('court'), false, 'waits for it');
    g.pendingZone = null; ui.ui.dlgOpen = true; ui.tick(); assert.equal(ui.log.includes('court'), false);
    ui.ui.dlgOpen = false; ui.tick();
    assert.deepEqual(ui.log, [`backdrop:true:${to}`, 'court']);
    assert.equal(ui.timers.length, 0, 'the court opens once');
  });
}

/** Zone `from` of the seized world with its own lord freed, the zone below visited, Yama at the gate */
function seized(from) {
  const g = quiet(createGame());
  g.giveLamp(); g.bossCleared.th = g.bossCleared.asia = g.bossCleared.west = true;
  g.zoneEvents.west = { colS10:'cleared' };
  g.zoneEvents.cyberhell = { cyberRescue:'cleared', cyberBreach:'cleared', cyberSala:'cleared', cyberSignal:'cleared' };
  g.zoneCases.cyberhell = 10; g.inventory.luciferEye = 1;
  if (from === 'west') Object.assign(g.zoneEvents.west, { returnGuard:'cleared', signalWest:'cleared' });
  if (from === 'asia') { Object.assign(g.zoneEvents.west, { returnGuard:'cleared', signalWest:'cleared' }); g.zoneEvents.asia = { returnGuard:'cleared', signalAsia:'cleared' }; }
  g.zone = from; g.zoneTravel.visited = { th:true, asia:true, west:true, cyberhell:true };
  for (const z of ['th', 'asia', 'west']) if (z !== from) g.zoneSave = { ...g.zoneSave, [z]:{ stations:[{ k:'sala' }, { k:'tarang' }], queue:[], held:[], items:[], courtArrivals:[], crew:[], guard:null } };
  g.storySeen['z3-arrive'] = true; g.refreshZoneEvents(); g.storyQueue.length = 0; g.notices = [];
  if (from === 'west') g.storySeen[Z4G_KEYS.caveOpen] = true, g.zoneEvents.west[Z4G_KEYS.caveEvent] = 'cleared';
  if (from === 'asia') g.storySeen[Z4G_KEYS.fatherCaveStory] = true;
  atGate(g);
  assert.equal(seizedActive(g), true);
  return g;
}
for (const [from, to] of [['cyberhell', 'west'], ['west', 'asia'], ['asia', 'th']]) {
  test(`GU7 seized: ${from} > ${to} lands in the court of ${to}; its Guard still comes first and the court walk opens after him`, async () => {
    clearFrontierSession();
    const g = seized(from), ui = crossing(g);
    assert.equal(await ui.cross(to, 'walk'), true);
    assert.equal(g.zone, to);
    assert.deepEqual(mouthOf(to), bottomMouth);
    assert.equal(returnGuardPending(g), true);
    assert.equal(g.returnGuardAtGate(), true, 'the Guard scene is still reachable from where he stands');
    assert.deepEqual(g.storyQueue.map(s => s.key), [Z4G_KEYS.guardStory[to]], 'the same scene as before, once');
    assert.equal(g.pendingZone.returnWalk, true);
    g.pendingZone = null;
    ui.tick(); assert.deepEqual(ui.log, [`backdrop:true:${to}`], 'the Guard scene plays first');
    g.completeStory(); ui.tick();
    assert.deepEqual(ui.log.slice(1), ['guard'], 'his window, not the court walk');
    ui.ui.dlgOpen = true; ui.tick(); ui.tick();
    assert.equal(ui.log.includes('court'), false);
    g.zoneEvents[to][Z4G_KEYS.guardEvent] = 'cleared'; g.queueStory(Z4G_KEYS.fire[to]);   // won: the fire scene follows
    ui.ui.dlgOpen = false; ui.tick(); assert.equal(ui.log.includes('court'), false, 'the fire scene plays first');
    settle(g); ui.tick();
    assert.deepEqual(ui.log.slice(1), ['guard', 'court']);
    assert.equal(ui.ctx.courtDue, false, 'alerts are free again once the court is open');
    assert.equal(ui.timers.length, 0);
  });
}
test('GU7: the court is put back behind the windows that follow the Guard fight; the alert timer holds while it is due', async () => {
  const g = seized('asia'), ui = crossing(g);
  ui.ctx.battlePlace = null;
  await ui.cross('th', 'walk'); g.pendingZone = null;
  ui.ui.dlgOpen = true; ui.tick();
  assert.deepEqual(ui.log, ['backdrop:true:th', 'backdrop:true:th']);
  ui.ctx.battlePlace = {}; ui.tick();
  assert.equal(ui.log.length, 2, 'already there: not rebuilt');
  assert.match(uiSource, /nextEvent && !courtDue &&/);
});
test('GU7 seized: a lost Guard fight ends the wait - he wakes at the tea house, no court window opens over that', async () => {
  const g = seized('cyberhell'), ui = crossing(g);
  await ui.cross('west', 'walk'); settle(g);
  g.pendingRecovery = { stage:'return' };
  ui.tick();
  assert.deepEqual(ui.log, ['backdrop:true:west']); assert.equal(ui.timers.length, 0); assert.equal(ui.ctx.courtDue, false);
});

const load = g => { const h = quiet(createGame()); assert.equal(h.restore(JSON.parse(JSON.stringify(g.snapshot()))), true); return h; };
test('GU7 save / load after arriving: same zone, at the gate, the Guard scene not doubled, the crossing not replayed', async () => {
  const g = seized('cyberhell'), ui = crossing(g);
  await ui.cross('west', 'walk');
  const h = load(g);
  assert.equal(h.zone, 'west'); assert.equal(nearGate(h), true);
  assert.equal(h.returnGuardAtGate(), true);
  assert.ok(h.storyQueue.filter(s => s.key === Z4G_KEYS.guardStory.west).length <= 1);
  assert.equal(h.mapTravel || null, null); assert.equal(!!h.pendingZone, false, 'no second arrival window');
});
test('GU7 save / load after the ordinary way back: at the gate of the town with nothing queued again', async () => {
  const g = returning('west'), ui = crossing(g);
  await ui.cross('asia', 'frontier-return');
  settle(g);
  g.townSkinMigrated = { asia:true, west:true };   // a save that has been loaded before (the very first load of a painted town moves everything to its bench - older rule, not this change)
  const h = load(g);
  assert.equal(h.zone, 'asia'); assert.equal(nearGate(h), true);
  assert.equal(!!h.pendingZone, false); assert.equal(h.returnGuardAtGate(), false);
});
test('GU7 save / load half way (the way back chosen, not yet crossed): still in the zone at the gate, and the crossing then lands in the court', async () => {
  const g = seized('cyberhell');
  assert.equal(g.walkBackPrelude('west'), true);
  const h = load(g); settle(h);
  assert.equal(h.zone, 'cyberhell'); atGate(h);
  clearFrontierSession();
  const ui = crossing(h);
  assert.equal(await ui.cross('west', 'walk'), true);
  assert.equal(h.zone, 'west'); assert.deepEqual(mouthOf('west'), bottomMouth);
});
