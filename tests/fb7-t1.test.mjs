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
    crewName:(c, z) => `${c.k}@${z}`, CREW:[{ k:'kan' }], talkPortrait:() => ({}), talkProfile:() => '', t:k => k,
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
const { FRONTIER } = await import('../src/data.js');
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
