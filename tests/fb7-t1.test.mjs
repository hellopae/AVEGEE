// FB7-T1 (owner 23 Dec): GU1 the Guard's name · GU2 fire on damaged buildings · GU3 talk scene at the gate courtyard · GU4 start of the border trail · GU5 arrival at the next gate courtyard · GU6 the courtyard's keeper.
import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.Image = class {};
globalThis.document = { documentElement:{} };
const { createGame } = await import('../src/game.js');
const { GUARD_NAMES, GUARD_POST } = await import('../src/data.js');
const { actorFromLegacy, syncRoster, migrateRosterSave } = await import('../src/roster.js');
const { setLang } = await import('../src/i18n.js');
const { talkTargets } = await import('../src/talk.js');
const { talkInteractions } = await import('../src/proximity.js');
const { combatUnits } = await import('../src/battle-turns.js');

const ZONE_KEYS = ['th', 'asia', 'west', 'cyberhell'];
const hireGuardIn = (g, zone) => {
  g.zone = zone;
  g.guard = actorFromLegacy({ x:GUARD_POST[0], y:GUARD_POST[1] }, zone, 'guard');
  syncRoster(g);
  return g.guard;
};

test('GU1: the Guard has a name in every zone and both languages, wherever the actor is read', () => {
  for (const zone of ZONE_KEYS) {
    const g = createGame(), guard = hireGuardIn(g, zone);
    for (const lang of ['th', 'en']) {
      setLang(lang);
      const name = GUARD_NAMES[zone][lang];
      assert.equal(guard.name, name, `${zone} ${lang}: the actor`);
      assert.equal(g.guard.name, name);
      assert.equal({ ...guard }.name, name, 'copies taken for battle cards keep it');
      assert.equal(structuredClone(guard).name, name);
      const target = talkTargets(g).find(t => t.kind === 'guard');
      assert.equal(target.name, name, `${zone} ${lang}: the talk target on the map`);
      const [button] = talkInteractions([target], 60);
      assert.ok(button.label.includes(name) && !button.label.includes('undefined'), button.label);
    }
  }
  setLang('th');
});

test('GU1: an actor that comes out of a save (no stored name) is named too; the turn queue shows that name', () => {
  setLang('th');
  for (const zone of ZONE_KEYS) {
    const g = createGame(); hireGuardIn(g, zone);
    const saved = migrateRosterSave(g.snapshot());
    const back = actorFromLegacy(saved.roster[`${zone}:guard`], zone, 'guard');
    assert.equal(back.name, GUARD_NAMES[zone].th);
    g.battle = { foes:[], team:[] }; g.battleActors = () => [g.guard];
    assert.equal(combatUnits(g)[0].name, GUARD_NAMES[zone].th);
    g.battle = null;
  }
});

const { fireLevel, anchorsFromAlpha, flamePlan, FLAMES_OUT_AT } = await import('../src/building-fire.js');
const { REPAIR_TIME, MOB } = await import('../src/data.js');

test('GU2: what burns follows the damage, dies down while it is repaired and leaves nothing behind', () => {
  assert.deepEqual(fireLevel({ fire:0 }), { flame:0, smoke:0, damage:0 });
  const small = fireLevel({ fire:18 }), big = fireLevel({ fire:MOB.burnMax });
  assert.ok(small.flame > 0 && big.flame === 1 && big.flame > small.flame && big.smoke > small.smoke);
  const at = done => fireLevel({ fire:80, repairWait:true, workerWork:{ kind:'repair', remaining:REPAIR_TIME * (1 - done), ready:false } });
  assert.ok(at(0).flame === .8 && at(.4).flame < .8 && at(.4).flame > 0, 'dies down');
  assert.ok(at(FLAMES_OUT_AT + .05).flame === 0 && at(FLAMES_OUT_AT + .05).smoke > 0, 'thin smoke only');
  assert.deepEqual(fireLevel({ fire:80, workerWork:{ kind:'repair', remaining:0, ready:true } }), { flame:0, smoke:0, damage:.8 }, 'done, waiting for the inspection: clean');
  const now = 1e9, timed = k => fireLevel({ fire:80, repair:now + REPAIR_TIME * (1 - k) }, now);   // Taan repairs alone
  assert.ok(timed(.5).flame < timed(.1).flame && timed(1).flame === 0 && timed(1).smoke === 0);
  assert.equal(fireLevel({ fire:80, repair:now + REPAIR_TIME, repairWait:true }, now).flame, .8, 'waiting for the builder: still burning');
});

test('GU2: flames stand on the building and never rise above its picture', () => {
  // a pointed roof over a box of walls on a 96 grid: transparent above the roof line and beside the walls
  const n = 96, alpha = (x, y) => (x >= 16 && x < 80 && y >= 40 && y < 90) || (y >= 10 && y < 40 && Math.abs(x - 48) <= (y - 10) * 1.07) ? 255 : 0;
  const anchors = anchorsFromAlpha(alpha, n);
  assert.ok(anchors.length >= 6, 'enough places for a big fire');
  const box = { x:1000, y:500, w:200, h:200 };
  for (const flame of [.15, .5, 1]) {
    const plan = flamePlan(box, anchors, { flame });
    assert.ok(plan.length >= 2);
    for (const f of plan) {
      const gx = Math.floor((f.x - box.x) / box.w * n), base = Math.floor((f.y - box.y) / box.h * n) - 1;
      for (let y = base; y >= Math.ceil((f.y - f.h - box.y) / box.h * n); y--) assert.ok(alpha(gx, y) > 0, `flame at ${gx},${base} leaves the building at row ${y}`);
      assert.ok(f.w <= box.w && f.h > 0);
    }
  }
  assert.ok(flamePlan(box, anchors, { flame:1 }).length > flamePlan(box, anchors, { flame:.15 }).length);
  const mirrored = flamePlan({ ...box, flip:true }, anchors, { flame:1 });
  assert.equal(mirrored[0].x, box.x + (1 - anchors[0].u) * box.w);
  assert.deepEqual(flamePlan(box, anchors, { flame:0 }), []);
});

// ---------- GU3 ----------
const { readFileSync } = await import('node:fs');
const { default:vm } = await import('node:vm');
const uiSource = readFileSync('src/ui.js', 'utf8');
const slice = (from, to) => uiSource.slice(uiSource.indexOf(from), uiSource.indexOf(to, uiSource.indexOf(from)));
const runUi = (code, ctx) => { vm.createContext(ctx); vm.runInContext(code, ctx); return ctx; };

/** The hand-over at the gate, with the windows replaced by a log of what was opened, in order. */
function gateTalk({ road = null, atExit = false, zone = 'th' } = {}) {
  const log = [], view = {};
  let closed;
  const g = { zone, beginBorderDungeon:to => { log.push(`begin:${to}`); return true; }, restartBorderDungeon:() => { log.push('restart'); return true; } };
  const ctx = runUi(slice('const kanScene = ', '/** Play the frontier scene and any encounter'), {
    g, dlg:{ close() { const fn = closed; closed = null; fn?.(); } },
    txName:String, crewName:(c, z) => `${c.k}@${z}`, CREW:[{ k:'kan' }], talkPortrait:() => ({}), talkProfile:() => '', t:k => k,
    showBattlePlace:o => log.push(`court:${o.gate}`), openTalkScene:() => { log.push('talk'); return v => Object.assign(view, v); },
    onDlgClose:fn => { closed = fn; }, openDungeon:() => log.push('road'), openFrontierWalk:() => log.push('court-walk'),
    dungeonStatus:() => road, dungeonAtExit:() => atExit, arriveAtGate:() => log.push('cross'),
  });
  ctx.startBorderExpedition('next');
  return { log, view };
}
test('GU3: in every zone the gate court is put behind the caretaker before he speaks, and stays for "not yet"', () => {
  for (const zone of ['th', 'asia', 'west', 'cyberhell']) {
    const { log, view } = gateTalk({ zone });
    assert.deepEqual(log, ['court:true', 'talk'], zone);
    view.choices[1].act();
    assert.deepEqual(log.slice(2), ['court-walk'], `${zone}: back to the court, no road`);
  }
});
test('GU3: the held backdrop asked for "gate" is the court even while a road is under way', async () => {
  const made = [], el = { className:'', innerHTML:'', setAttribute() {}, querySelector:() => ({}) };
  const ctx = runUi(`let battlePlace = null;\n${slice('function hideBattlePlace()', 'function afterReward(')}`, {
    g:{ zone:'th', zoneDef:() => ({ mobs:[] }), frontierOf:() => ({}) }, document:{ body:{ append() {} }, createElement:() => el },
    setInterval:() => 0, clearInterval() {}, dungeonStatus:() => ({ ready:true }), mountDungeonView:() => { made.push('road'); return () => {}; },
    themeBackground:() => '', frontierSceneLoad:() => null, makeFrontierWalk:() => { made.push('court'); return { start() {}, destroy() {} }; },
  });
  await ctx.showBattlePlace({ gate:true });
  assert.deepEqual(made, ['court']);
  assert.equal(el.className, 'battle-place');
});

// ---------- GU4 ----------
const { DUNGEON_ROUTES, dungeonStatus, dungeonPatrols } = await import('../src/zone-travel.js');
const { dungeonPoint, dungeonAtExit, dungeonAtStart } = await import('../src/dungeon-view.js');
const { FRONTIER, ZONE_ENTRY } = await import('../src/data.js');
const quietGame = () => { const g = createGame(); g.save = () => true; g.onChange = () => {}; return g; };
const atGate = g => Object.assign(g.player, { x:FRONTIER.x, y:FRONTIER.y, tx:FRONTIER.x, ty:FRONTIER.y, path:null });

test('GU4: walking out of the gate again keeps what was won on the road and drops the spot left behind', () => {
  const g = quietGame();
  g.bossCleared.th = true; atGate(g);
  assert.equal(g.beginBorderDungeon('asia'), true);
  const a = g.zoneTravel.active, route = dungeonStatus(g).route, far = dungeonPoint(1, route.id);
  Object.assign(a, { checkpoint:route.checkpoints.length, cleared:route.checkpoints.map(c => c.id), defeated:route.checkpoints.map(c => c.id),
    patrolDefeated:[dungeonPatrols(route.id)[0].id], position:{ x:far[0], y:far[1] }, guidePosition:{ x:far[0], y:far[1] } });
  assert.equal(dungeonAtExit(g), true);
  const won = JSON.stringify([a.checkpoint, a.cleared, a.defeated, a.patrolDefeated]);
  assert.equal(g.restartBorderDungeon(), true);
  assert.equal(a.position, null); assert.equal(a.guidePosition, null);
  assert.equal(dungeonAtExit(g), false);
  assert.equal(JSON.stringify([a.checkpoint, a.cleared, a.defeated, a.patrolDefeated]), won);
  assert.equal(dungeonStatus(g).ready, true, 'the far gate stays open');
});
test('GU4: "set out" opens the road at its mouth even when the road is finished and Yama was left at the far gate', () => {
  const fresh = gateTalk();
  fresh.view.choices[0].act();
  assert.deepEqual(fresh.log.slice(2), ['begin:next', 'road']);
  const old = gateTalk({ road:{ ready:true, route:{ to:'next' } }, atExit:true });
  old.view.choices[0].act();
  assert.deepEqual(old.log.slice(2), ['restart', 'road'], 'no jump straight into the next zone');
});

// ---------- GU5 ----------
const { beginMapTravel, finishMapTravel } = await import('../src/map-travel.js');
const { frontierRoadMouth, standAtRoadMouth, ARRIVAL_CLEAR, frontierSession, clearFrontierSession, FRONTIER_EXIT_TRIGGER, frontierExits } = await import('../src/frontier.js');
const { frontierWalkable, prepareCourtyard } = await import('../src/frontier-navigation.js');

test('GU5: each arrival court has its road mouth - walkable ground that does not throw Yama straight back out', async () => {
  for (const zone of ['asia', 'west', 'cyberhell']) {
    await prepareCourtyard(zone);
    const [x, y] = frontierRoadMouth(zone);
    assert.equal(frontierWalkable(zone, x, y), true, `${zone}: walkable`);
    for (const exit of frontierExits({ zone }, {})) assert.ok(Math.hypot(x - exit.point[0], y - exit.point[1]) > FRONTIER_EXIT_TRIGGER, `${zone}: clear of ${exit.id}`);
    clearFrontierSession();
    standAtRoadMouth(zone, null);
    const p = frontierSession(zone).player;
    assert.deepEqual([p.x, p.y, p.tx], [x, y, null], zone);
  }
});
test('GU5: no wandering foe stands on the arrival spot, foes farther off stay, and an invading army is never cleared', () => {
  clearFrontierSession();
  const [x, y] = frontierRoadMouth('cyberhell'), sess = frontierSession('cyberhell');
  sess.enemies = [{ id:1, x:x + .05, y:y + .05 }, { id:2, x, y:y - ARRIVAL_CLEAR - .05 }];
  standAtRoadMouth('cyberhell', null);
  assert.deepEqual(sess.enemies.map(e => e.id), [2]);
  assert.equal(sess.arrived, true, 'the next foe waits');
  clearFrontierSession();
});
test('GU5: crossing into zones 2, 3 and 4 leaves Yama beside that zone\'s gate, on a first visit and on a return', () => {
  const cross = (g, to) => {
    const from = g.zone, route = DUNGEON_ROUTES.find(r => r.from === from), end = dungeonPoint(1, route.id);
    g.bossCleared[from] = true; atGate(g);
    g.zoneTravel.active = { route:route.id, checkpoint:route.checkpoints.length, cleared:route.checkpoints.map(c => c.id), defeated:route.checkpoints.map(c => c.id),
      patrolDefeated:[], attempt:3, pending:null, position:{ x:end[0], y:end[1] } };
    g.player.x += 3;
    assert.equal(beginMapTravel(g, to, { mode:'dungeon' }), true, `${from} > ${to}`);
    assert.equal(finishMapTravel(g), true);
    assert.equal(g.zone, to);
  };
  const beside = g => Math.hypot(g.player.x - FRONTIER.x, g.player.y - FRONTIER.y) <= FRONTIER.reach;
  const g = quietGame();
  // a first visit keeps the old walk-in: he starts at that layout's gate entry and walks to the seat
  for (const to of ['asia', 'west', 'cyberhell']) { cross(g, to); assert.ok(Math.hypot(g.player.x - ZONE_ENTRY.gate[0], g.player.y - ZONE_ENTRY.gate[1]) < 60, `first visit of ${to}`); }
  const back = quietGame();
  cross(back, 'asia'); atGate(back);
  assert.equal(beginMapTravel(back, 'th', { mode:'frontier-return' }), true); assert.equal(finishMapTravel(back), true);
  Object.assign(back.player, { x:200, y:200 });
  cross(back, 'asia');
  assert.equal(beside(back), true, 'return visit');
});
test('GU5: the far gate plays its own scenes first, in the same order as before, then crosses', () => {
  const run = due => {
    const log = [];
    const ctx = runUi(slice('function arriveAtGate(to) {', '/** FB6-T1 (EV3a): a border screen'), {
      g:{ silentGateDue:() => due.silent, cerberusFightDue:() => due.cerberus, gateFightDue:() => due.gate, bossGuideFollowing:() => due.guide, home67Guest:() => false, bossGuideWaiting:() => false },
      Z4A:{ silentStory:'z4-silent' }, startMapJourney:(to, mode) => log.push(`cross:${mode}`),
      playStoryScene:(key, next) => { log.push(key); next(); }, playCerberusScene:next => { log.push('cerberus'); next(); }, playGateScene:next => { log.push('guanyu'); next(); },
      runBossGuideStory:(kind, next) => { log.push(kind); next(); },
    });
    ctx.arriveAtGate('next');
    return log;
  };
  assert.deepEqual(run({ gate:true, guide:true }), ['guanyu', 'farewell', 'cross:dungeon']);
  assert.deepEqual(run({ cerberus:true, guide:true }), ['cerberus', 'farewell', 'cross:dungeon']);
  assert.deepEqual(run({ silent:true }), ['z4-silent', 'cross:dungeon']);
});
test('GU5: in the court a waiting invasion comes before the ordinary court', () => {
  const run = ({ pending = null, march = null } = {}) => {
    const log = [];
    const ctx = runUi(slice('function enterGateCourt() {', "/** T5'/4 (Rae 7.1): NG-1"), {
      g:{ zone:'asia', breachPending:() => pending, breachMarch:() => march, eventMapClosed:{}, dismissEventAlert:k => log.push(`seen:${k}`) },
      RETURN_GUARD_EVENTS:{ asia:{} }, openFrontier:(a, key) => log.push(`team:${key}`), openFrontierWalk:() => log.push('court'),
    });
    ctx.enterGateCourt();
    return log;
  };
  assert.deepEqual(run(), ['court']);
  assert.deepEqual(run({ pending:{ key:'asiaRageBreach' } }), ['seen:asiaRageBreach', 'team:asiaRageBreach']);
  assert.deepEqual(run({ march:{ key:'signalAsia', ev:{ signal:true } } }), ['team:signalAsia']);
});

// ---------- GU6 ----------
const { courtKeeper } = await import('../src/frontier.js');
const { Z4T } = await import('../src/z4d-trojan.js');
const { CERBERUS } = await import('../src/z2b-cerberus.js');
const court = zone => { const g = createGame(); g.zone = zone; g.guard = null; return g; };
const art = g => courtKeeper(g)?.art || null;
const post = (g, zone) => actorFromLegacy({ x:GUARD_POST[0], y:GUARD_POST[1] }, zone, 'guard');

test('GU6: zone 1 - Kumphan is not there before the border invasion, stands during it and stays after it, hired or not', () => {
  const g = court('th');
  assert.equal(art(g), null);
  for (const state of ['pending', 'active', 'cleared']) { g.zoneEvents.th = { frontierBreach:state }; assert.equal(art(g), 'crew-guard', state); }
  g.guard = post(g, 'th'); assert.equal(art(g), 'crew-guard', 'hired');
  g.guard.teaRest = true; assert.equal(art(g), null, 'resting at the tea house: not stood twice');
});
test('GU6: zone 2 - Guan Yu stands from his defeat at the gate, before and after he is on the post', () => {
  const g = court('asia');
  assert.equal(art(g), null);
  g.guanyuEarned = true; assert.equal(art(g), 'crew-guard');
  g.guard = post(g, 'asia'); assert.equal(art(g), 'crew-guard');
  g.guard.recoverUntil = Date.now() + 1000; assert.equal(art(g), null);
});
test('GU6: zone 3 - Cerberus takes the spot once he keeps the gate; Van Helsing never does', () => {
  const g = court('west');
  g.guard = post(g, 'west');
  assert.equal(art(g), null, 'a hired Van Helsing stays in town and in the team');
  g.zoneEvents.asia = { [CERBERUS.eventKey]:'cleared' };
  g.storySeen[CERBERUS.winStory] = true;
  assert.equal(art(g), 'guard-cerberus-west');
});
test('GU6: zone 4 - nobody before the Trojan-9 fight or after losing it; WATSON-03 once it is won', () => {
  const g = court('cyberhell');
  assert.equal(art(g), null, 'before');
  g.zoneEvents.cyberhell = { [Z4T.eventKey]:'active' };
  g.guard = post(g, 'cyberhell'); g.guard.breachGuest = true;
  assert.equal(art(g), null, 'during the fight he is the guest in the battle, not the keeper');
  g.zoneEvents.cyberhell[Z4T.eventKey] = 'pending'; g.benchLockedGuard();
  assert.equal(art(g), null, 'lost or reloaded mid-fight');
  g.zoneEvents.cyberhell[Z4T.eventKey] = 'cleared'; g.guard = post(g, 'cyberhell');
  assert.equal(art(g), 'crew-guard', 'won');
  g.guard.teaRest = true; assert.equal(art(g), null);
});
test('GU6: a Guard under the spell of the seized world is the one to be fought, not a second figure at the gate', () => {
  const g = court('th');
  g.zoneEvents.th = { frontierBreach:'cleared', returnGuard:'pending' };
  g.guard = post(g, 'th');
  g.zoneEvents.cyberhell = { cyberSala:'cleared' };
  assert.equal(art(g), null);
  g.zoneEvents.th.returnGuard = 'cleared';
  assert.equal(art(g), 'crew-guard', 'freed');
});
