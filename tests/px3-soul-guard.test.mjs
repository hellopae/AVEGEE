// PX3 (25 Dec 2569, owner): the soul of a beaten NAMELESS BORDER DEMON drifts away (nobody else's), and a guarded blow throws one clash spark.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { soulRises, risePlan, RISE } from '../src/soul-rise.js';
import { guardedHits } from '../src/guard-spark.js';
import { createGame } from '../src/game.js';
import { MOB, ZONES, ZONE_EVENTS } from '../src/data.js';
import * as ultimate from '../src/battle-ultimate.js';
import * as fxMapping from '../src/battle-fx-map.js';
import { SKILL_FX } from '../src/combat-skill-assets.js';
import { contactMs, drawSpecial } from '../src/battle-special.js';
import { hasSummonMotion } from '../src/summon-motion.js';

const text = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const demon = (extra = {}) => ({ id:'foe-1', sp:MOB.kinds[0].img, hp:0, ...extra });
const BORDER = [{ kind:'frontier' }, { kind:'mob', dungeonToken:'r:1' }];

/** every `kind` a battle is built with in src/game.js */
const KINDS = ['soul', 'mob', 'questFight', 'practice', 'frontier', 'zoneBoss', 'yama', 'dad', 'zoneEvent', 'devaTest', 'frontierBreach', 'prisonBreak'];

test('PX3: the list of battle kinds below is still the whole of src/game.js (a new kind must be looked at here)', () => {
  const src = text('src/game.js'), found = new Set();
  for (const m of src.matchAll(/(?:this\.battle = (?:prepareBattle\()?\{|prepareBattle\(\{)[\s\S]{0,160}?\bkind:\s*'(\w+)'/g)) found.add(m[1]);
  assert.deepEqual([...found].sort(), [...KINDS].sort());
});

test('PX3: only the border yard and the border road give up a soul - every other kind, the Colosseum and unknown kinds do not', () => {
  for (const b of BORDER) assert.equal(soulRises(b, demon()), true, b.kind);
  for (const kind of KINDS.filter(k => k !== 'frontier')) {
    assert.equal(soulRises({ kind }, demon()), false, kind);   // 'mob' without a token = the ghost in town
    if (kind !== 'mob') assert.equal(soulRises({ kind, dungeonToken:'r:1' }, demon()), false, `${kind} with a token`);
  }
  assert.equal(soulRises({ kind:'mob', dungeonToken:null }, demon()), false, 'town ghost');
  for (const events of Object.values(ZONE_EVENTS)) for (const ev of events) assert.equal(soulRises({ kind:'zoneEvent', eventKey:ev.k }, demon()), false, ev.k);
  for (const kind of ['colosseum', 'somethingNew', undefined]) assert.equal(soulRises({ kind, dungeonToken:'r:1' }, demon()), false, String(kind));
  assert.equal(soulRises(null, demon()), false); assert.equal(soulRises(BORDER[0], null), false);
});

test('PX3: inside an allowed fight a foe with a part keeps its soul: boss, summoned, controlled, a line after defeat, any picture that is not a nameless demon', () => {
  for (const b of BORDER) {
    for (const extra of [{ boss:true }, { summoned:true }, { hypno:2 }, { lose:'...' }, { defeat:'x' }, { defeatLine:'x' }, { after:'x' }, { yield:true }, { surrender:'x' }, { story:'x' }, { talk:'x' }, { say:'x' }, { lines:['x'] }])
      assert.equal(soulRises(b, demon(extra)), false, JSON.stringify(extra));
    for (const sp of ['deva-guard', 'boss-tester-west', 'leader-th-possessed', 'spirit', 'zone-boss', 7, undefined]) assert.equal(soulRises(b, demon({ sp })), false, String(sp));
    for (const k of MOB.kinds) assert.equal(soulRises(b, demon({ sp:k.img })), true, k.img);
  }
});

test('PX3: on battles the game really builds - border demons of every zone yes; the resisting spirit, the town ghost and the zone boss no', () => {
  for (const z of ZONES) {
    const g = createGame(); g.zone = z.k;
    const b = g.startFrontierBattle();
    assert.ok(b.foes.length >= 1);
    for (const f of b.foes) assert.equal(soulRises(b, f), true, `${z.k} ${f.sp}`);
  }
  const town = createGame(); town.mobs.push({ id:'m1', kind:0, x:0, y:0 });
  const ghost = town.startMobBattle(town.mobs.length - 1);
  assert.equal(ghost.kind, 'mob'); assert.equal(soulRises(ghost, ghost.foes[0]), false, 'town ghost');
  const road = createGame(); road.mobs.push({ id:'d1', kind:0, x:0, y:0, dungeonToken:'t:1' });
  const onRoad = road.startMobBattle(road.mobs.length - 1);
  assert.equal(soulRises(onRoad, onRoad.foes[0]), true, 'road demon');
  const court = createGame();
  const trial = court.startBattle({ id:1, who:'x', deserved:3, sp:7, resist:true });
  assert.equal(trial.kind, 'soul'); for (const f of trial.foes) assert.equal(soulRises(trial, f), false, 'resisting spirit');
});

test('PX3: souls that fell together rise one after another; a scene opened on old bodies plays none (the body is simply gone)', () => {
  const now = 100000, plan = risePlan([{ id:'a', since:now, restMs:300 }, { id:'b', since:now + 5, restMs:300 }, { id:'c', since:now + 2000, restMs:300 }], now);
  assert.deepEqual(plan.map(p => p.wait), [300 + RISE.hold, 305 + RISE.hold + RISE.stagger, 2300 + RISE.hold]);
  assert.deepEqual(plan.map(p => p.gap), [0, RISE.stagger, 0]);
  for (const p of plan) assert.equal(p.launch, true);
  const old = risePlan([{ id:'a', since:now - 1e6, restMs:300 }], now)[0];
  assert.equal(old.launch, false);
  const repaint = risePlan([{ id:'a', since:now, restMs:300 }], now + 500)[0];
  assert.equal(repaint.wait, 300 + RISE.hold - 500, 'a repaint keeps the same clock');
});

test('PX3: the result button keeps its old wait - nothing here is added to it, and reduced motion moves nothing', () => {
  const ui = text('src/ui.js'), from = ui.indexOf('  const foeKoResultWait = '), body = ui.slice(from, ui.indexOf('  const finishAfterKo = ', from));
  assert.doesNotMatch(body, /soul|RISE/i);
  assert.match(ui, /const fadeSoulBodies = \(b, view\) => \{\n    if \(globalThis\.matchMedia\?\.\('\(prefers-reduced-motion: reduce\)'\)\.matches\) return \[\];/);
  const css = text('src/battle-turns.css'), at = css.indexOf('.soul-out');
  assert.match(css.slice(css.lastIndexOf('@media', at), at), /prefers-reduced-motion:no-preference/);
});

test('PX3: a spark only for hits marked reduced, once each', () => {
  const dmg = { enemyHits:[{ id:'you', damage:4, reduced:true, before:9 }, { id:'th:kan', damage:9 }, { id:'th:boon', damage:0, reduced:true, before:9 }] };
  assert.deepEqual(guardedHits(dmg).map(h => h.id), ['you', 'th:boon']);
  assert.deepEqual(guardedHits(dmg), [], 'a repaint or a second path asks again: nothing');
  assert.deepEqual(guardedHits({ enemyHits:[{ id:'you', damage:4 }] }), []);
  for (const none of [null, undefined, {}, { enemyHits:[] }]) assert.deepEqual(guardedHits(none), []);
  assert.deepEqual(guardedHits({ enemyHits:[{ id:'you', reduced:true }] }).map(h => h.id), ['you'], 'the next turn has its own hits');
});

test('PX3: a real defended turn gives exactly one spark', () => {
  const g = createGame(); g.mobs.push({ id:'d1', kind:0, x:0, y:0, dungeonToken:'t:1' });
  const b = g.startMobBattle(g.mobs.length - 1);
  g.prepareEncounter();
  b.actorId = 'you';
  for (let n = 0; n < 8 && !b.dmg?.enemyHits?.some(h => h.reduced); n++) {   // defend on our turn, then let the demon strike (it may move first)
    if (g.runEnemyTurn()) { if (b.dmg.enemyHits.some(h => h.reduced)) break; g.finishBattleCommand(); continue; }
    assert.equal(g.confirmBattleCommand('defend'), true); g.finishBattleCommand();
  }
  const first = guardedHits(b.dmg);
  assert.equal(first.length, 1);   // one blow, on whichever of the two the demon picked - and he was defending
  assert.ok(first[0].reduced && b.defending[first[0].id]);
  assert.deepEqual(guardedHits(b.dmg), []);
});

test('PX3: both places where an enemy blow lands ask for the spark, at the blow moment', () => {
  const ui = text('src/ui.js');
  assert.match(ui, /foeHurt\.at = Math\.max\(Date\.now\(\), at\);[^\n]*\n[^\n]*\n    if \(typeof guardSparks === 'function'\) guardSparks\(foeHurt\.at - Date\.now\(\)\);/);
  assert.match(ui, /if \(typeof warmGhosts === 'function'\) warmGhosts\(b, view\);/);   // ghosts are cut before the fall, not on it
  assert.match(ui, /paint\(\);\n        if \(side === 'foe' && !displayOnly && typeof guardSparks === 'function'\) guardSparks\(0\);/);
  assert.equal(ui.match(/guardSparks\(/g).length, 2);
});

/** the effect engine in a sandbox */
function lab() {
  const source = text('src/battle-fx.js').replace(/^import .*;$/gm, '').replace(/^export \{.*\};$/gm, '').replace(/\bexport /g, '');
  const context = vm.createContext({ ...ultimate, ...fxMapping, SKILL_FX, hasSummonMotion, contactMs, drawSpecial, TEX_KEYS:[], preloadTex() {}, texCell:() => ({ sw:1, sh:1 }), performance, requestAnimationFrame:() => 1, cancelAnimationFrame() {}, location:{ search:'' } });
  vm.runInContext(source + `\nE.canvas={};E.stage={style:{}};E.w=900;E.h=500;Math.random=()=>.5;
    globalThis.run=(reduce,fn,spec)=>{stopBattleFx();E.items.length=0;E.sched.length=0;E.reduce=reduce;const dur=fn==='soul'?playSoulRise(spec):playGuardSpark(spec);
      return {dur,particles:pLive,tex:E.items.map(i=>i.kind==='special'?'ghost':i.tex)};};`, context);
  return (reduce, fn, spec) => JSON.parse(JSON.stringify(context.run(reduce, fn, spec)));
}
const RECT = { l:500, t:200, r:640, b:380 };

test('PX3: the soul is the foe ghost over soft light and motes; reduced motion draws nothing', () => {
  const run = lab(), on = run(false, 'soul', { rect:RECT, ghost:{} });
  assert.ok(on.tex.includes('ghost') && on.tex.includes('fx-fire2-glow-white'));
  assert.ok(on.particles > 0);
  assert.equal(on.dur, 1100);
  assert.deepEqual(run(true, 'soul', { rect:RECT, ghost:{} }), { dur:0, particles:0, tex:[] });
  assert.ok(!run(false, 'soul', { rect:RECT, ghost:null }).tex.includes('ghost'), 'no picture: light and motes only');
});

test('PX3: the guard spark throws sparks; reduced motion keeps the flash only', () => {
  const run = lab(), spec = { rect:RECT, from:{ l:700, t:200, r:800, b:380 } };
  const on = run(false, 'spark', spec), still = run(true, 'spark', spec);
  assert.equal(on.particles, 8); assert.equal(still.particles, 0);
  assert.deepEqual(still.tex, on.tex);
  assert.ok(on.dur <= 600, 'short');
});

test('PX3: the soul waits for a blow that is still playing on the foes, and for nothing else', () => {
  const source = text('src/battle-fx.js').replace(/^import .*;$/gm, '').replace(/^export \{.*\};$/gm, '').replace(/\bexport /g, '');
  const context = vm.createContext({ ...ultimate, ...fxMapping, SKILL_FX, hasSummonMotion, contactMs, drawSpecial, TEX_KEYS:[], preloadTex() {}, texCell:() => ({ sw:1, sh:1 }), performance, requestAnimationFrame:() => 1, cancelAnimationFrame() {}, location:{ search:'' } });
  vm.runInContext(source + `\nE.canvas={};E.stage={style:{}};E.w=900;E.h=500;
    globalThis.rest=(spec)=>{stopBattleFx();E.items.length=0;E.sched.length=0;if(spec)playBattleFx(spec);return fxBlowRest();};`, context);
  const at = (side, extra = {}) => context.rest({ recipe:'slash', src:RECT, targets:[{ rect:RECT, dmg:5 }], side, opts:{ move:'atk' }, ...extra });
  assert.equal(context.rest(null), 0);
  assert.ok(at('foe') > 0, 'our cut on a foe');
  assert.ok(at('foe', { delay:1200 }) >= 1700, 'held behind a card: the wait covers the card');
  assert.equal(at('you'), 0, 'a blow on our side does not hold a soul');
});
