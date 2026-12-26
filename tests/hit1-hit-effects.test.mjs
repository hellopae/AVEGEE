// HIT1 (owner 26 Dec: "every hit on the enemy is a sword cut - is there a punch one, so they do not repeat?"): what is drawn on the foe follows what the striker
// holds in his attack drawing. The table below was judged from the sprites; anybody without a blade must never draw a sword arc.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import vm from 'node:vm';
import * as ultimate from '../src/battle-ultimate.js';
import * as fxMapping from '../src/battle-fx-map.js';
import { SKILL_FX } from '../src/combat-skill-assets.js';
import { contactMs, drawSpecial } from '../src/battle-special.js';
import { hasSummonMotion } from '../src/summon-motion.js';
import { RECIPE_IDS, RECIPE_META, MELEE_RECIPES, STRIKER_RECIPE, PLAIN_BLOWS, recipeFor, cueKindFor, selfHitRecipe } from '../src/battle-fx-map.js';
import { IMPLEMENTED_RECIPES, HIT_ART_KEYS } from '../src/battle-fx.js';
import { TEX } from '../src/battle-fx-tex.js';
import { teamPoseKey } from '../src/battle-facing.js';
import { bossGuidePoseKey } from '../src/boss-guides.js';
import { summonAttack } from '../src/summon-motion.js';
import { SUMMONER_KEYS } from '../src/lamp.js';
import { blowSound } from '../src/battle-sound.js';

const fx = readFileSync(new URL('../src/battle-fx.js', import.meta.url), 'utf8');
const ZONES = ['th', 'asia', 'west', 'cyberhell'], CREW = ['taan', 'dam', 'plerng', 'boon', 'kan', 'guard', 'nira'];
/** the drawings with a blade in them: the only ones that may draw the arc of a cut */
const BLADED = new Set(['crew:west:taan', 'crew:cyberhell:taan', 'foe:boss-guanyu-asia', 'boss:th:zone-boss', 'foe:char-musashi-asia', 'foe:boss-hanuman-th']);
const ours = () => [
  ...ZONES.flatMap(z => CREW.map(k => teamPoseKey(`crew:${z}:${k}`, 'attack'))),
  ...['th', 'asia', 'west'].map(homeZone => bossGuidePoseKey({ guestGuide:true, homeZone })),
  ...SUMMONER_KEYS.map(k => summonAttack(k)?.sheet),
];
const cuts = recipe => recipe.startsWith('slash');

test('HIT1: every member of every team, every escort guide and every lamp helper is judged', () => {
  for (const sheet of ours()) { assert.ok(sheet, 'a drawing'); assert.ok(STRIKER_RECIPE[sheet], `${sheet} is not in the table`); }
  for (const r of Object.values(STRIKER_RECIPE)) assert.ok(RECIPE_IDS.includes(r) && MELEE_RECIPES.has(r), r);
});

test('HIT1: without a blade in the drawing there is no sword arc - plain blow, combined strike, helper blow and the assist', () => {
  assert.deepEqual(Object.entries(STRIKER_RECIPE).filter(([, r]) => cuts(r)).map(([k]) => k).sort(), [...BLADED].sort());
  for (const sheet of ours()) for (const action of PLAIN_BLOWS)
    assert.equal(cuts(recipeFor(action, { sheet })), BLADED.has(sheet), `${action} ${sheet} -> ${recipeFor(action, { sheet })}`);
  assert.equal(recipeFor('strike', { sheet:'crew:th:somebody-new' }), 'punch', 'an unlisted drawing punches, it does not cut');
  for (const action of ['crew:dam', 'crew:nira', 'crew:kan', 'crew:boon', 'phoenixFeather']) assert.ok(!cuts(recipeFor(action)), `${action} -> ${recipeFor(action)}`);
  assert.equal(recipeFor('crew:dam'), 'bash_multi');
});

test('HIT1: the striker kinds differ, so a combined strike does not repeat one picture', () => {
  const combo = sheets => new Set(sheets.map(sheet => recipeFor('teamJudgment', { sheet })));
  assert.deepEqual([...combo(['crew:th:taan', 'crew:th:plerng', 'yama:th'])].sort(), ['bash_m', 'punch', 'slash']);
  assert.deepEqual([...combo(['crew:asia:taan', 'crew:asia:dam', 'crew:asia:kan', 'foe:boss-guanyu-asia'])].sort(), ['bash_m', 'pierce', 'punch', 'slash']);
});

test('HIT1: kept as they were - Yama, his critical and flurry, the heavy blows, the Guards\' moves, the elements', () => {
  assert.equal(recipeFor('atk', { sheet:'yama:th' }), 'slash');
  assert.equal(recipeFor('atk', { crit:true }), 'slash_cross');
  assert.equal(recipeFor('atk', { replay:1 }), 'slash_multi');
  assert.equal(recipeFor('teamJudgment', { sheet:'yama:west' }), 'slash');
  assert.equal(recipeFor('crew:taan'), 'club');
  for (const [zone, r] of [['th', 'club_big'], ['asia', 'slash_cross'], ['west', 'spear'], ['cyberhell', 'shield']]) assert.equal(recipeFor('guard', { zone, sheet:`crew:${zone}:guard` }), r);
  assert.equal(recipeFor('fire', { dmg:80, sheet:'yama:th' }), 'fire_l');
  assert.equal(recipeFor('ice'), 'ice');
});

test('HIT1: the moment of the hit and the camera are those of the cut they replace', () => {
  for (const r of ['punch', 'claw', 'pierce', 'bash_s', 'bash_m']) assert.deepEqual(RECIPE_META[r], RECIPE_META.slash, r);
  assert.deepEqual(RECIPE_META.bash_multi, RECIPE_META.slash_multi);
  for (const k of ['crew:dam', 'crew:nira', 'phoenixFeather']) assert.equal(cueKindFor('you', k), 'skill', k);
  assert.equal(cueKindFor('you', 'strike'), 'attack');
});

test('HIT1: each new mark is drawn, and none of them uses the arc of a sword', () => {
  for (const r of ['punch', 'claw', 'pierce', 'bash_s', 'bash_m', 'bash_multi']) assert.ok(IMPLEMENTED_RECIPES.includes(r), r);
  const block = fx.slice(fx.indexOf('// HIT1: the plain blows'), fx.indexOf('const fireBlast'));
  assert.ok(block.length > 1000);
  assert.doesNotMatch(block, /fx-slash/);
  for (const k of new Set(block.match(/fx-[a-z0-9-]+[a-z0-9]/g))) assert.ok(TEX[k], k);
});

test('HIT1: the sound follows the picture - a hard thing thuds, a blade cuts, a fist and claws keep their old sound', () => {
  const kind = sheet => blowSound({ recipe:recipeFor('strike', { sheet }), sheet }).fx;
  assert.equal(kind('crew:th:nira'), 'club');
  assert.equal(kind('crew:cyberhell:guard'), 'metal');
  assert.equal(kind('crew:th:plerng'), null);
  assert.equal(kind('foe:boss-jormungandr-west'), null);
  assert.equal(kind('crew:asia:taan'), 'blade');
  assert.equal(selfHitRecipe('blade'), 'slash'); assert.equal(selfHitRecipe('club'), 'bash_m'); assert.equal(selfHitRecipe(null), 'punch');
});

/** the picture layers of one blow, with when they start (ms from the call). `fromRight` puts the attacker on the far side. */
function staged(recipe, sheet, fromRight = false) {
  const source = fx.replace(/^import .*;$/gm, '').replace(/^export \{.*\};$/gm, '').replace(/\bexport /g, '');
  const context = vm.createContext({ ...ultimate, ...fxMapping, SKILL_FX, hasSummonMotion, contactMs, drawSpecial, TEX_KEYS:[], preloadTex() {}, texCell:() => ({ sw:1, sh:1 }), performance:{ now:() => 1000 }, requestAnimationFrame:() => 1, cancelAnimationFrame() {}, location:{ search:'' } });
  vm.runInContext(source + `\nE.canvas={};E.stage={style:{}};E.w=900;E.h=500;globalThis.go=spec=>{E.items.length=0;playBattleFx(spec);return E.items.filter(i=>i.tex).map(i=>({tex:i.tex,cell:i.cell|0,flip:!!i.flip,start:i.t0-1000}));};`, context);
  const near = { l:100, t:150, r:200, b:350 }, far = { l:250, t:150, r:350, b:350 };
  return context.go({ recipe, src:fromRight ? far : near, targets:[{ rect:fromRight ? near : far, dmg:20 }], opts:{ sheet } });
}

/** what the engine really puts on the stage for one blow of the combined strike */
function drawn(recipe) {
  const source = fx.replace(/^import .*;$/gm, '').replace(/^export \{.*\};$/gm, '').replace(/\bexport /g, '');
  const context = vm.createContext({ ...ultimate, ...fxMapping, SKILL_FX, hasSummonMotion, contactMs, drawSpecial, TEX_KEYS:[], preloadTex() {}, texCell:() => ({ sw:1, sh:1 }), performance, requestAnimationFrame:() => 1, cancelAnimationFrame() {}, location:{ search:'' } });
  vm.runInContext(source + `\nE.canvas={};E.stage={style:{}};E.w=900;E.h=500;globalThis.go=spec=>{E.items.length=0;playBattleFx(spec);return E.items.map(i=>i.tex||'').join(' ');};`, context);
  return context.go({ recipe, src:{ l:100, t:150, r:200, b:350 }, targets:[{ rect:{ l:250, t:150, r:350, b:350 }, dmg:20 }], opts:{ skill:'teamJudgment' } });
}

test('HIT1: the team strike burst (a fiery sword crescent) is laid only on a cut - never on a fist, claw, point or blunt blow', () => {
  assert.match(drawn('slash'), /fx-c1-yama-impact-768/);
  for (const r of ['punch', 'claw', 'pierce', 'bash_s', 'bash_m']) assert.doesNotMatch(drawn(r), /yama-impact|fx-slash/, r);
});

test('HIT2: the painted punch and claw marks - strips in order, the second frame on the hit, jade for Ryujin, mirrored for a blow from the right', () => {
  for (const k of HIT_ART_KEYS) { assert.ok(TEX[k]?.unmatte, k); assert.ok(existsSync(new URL('../' + TEX[k].path, import.meta.url)), `${k} ships its picture`); }
  for (const [recipe, sheet, tex] of [['punch', 'crew:th:boon', 'fx-punch-impact'], ['claw', 'foe:boss-ryujin-asia', 'fx-claw-rake-jade'], ['claw', 'foe:boss-jormungandr-west', 'fx-claw-rake']]) {
    const right = staged(recipe, sheet), strip = right.filter(i => i.tex === tex);
    assert.equal(strip.map(i => i.cell).join(), '0,1,2,3', `${tex} F1 -> F4 once`);
    assert.equal(Math.round(strip[1].start), 130, 'F2 starts on the hit');
    assert.ok(strip[0].start < 130 && strip[2].start > 130);
    assert.ok(right.every(i => !i.flip), 'attacker on the left: not mirrored');
    assert.ok(staged(recipe, sheet, true).filter(i => i.tex === tex).every(i => i.flip), 'attacker on the right: mirrored');
    assert.ok(!right.some(i => i.tex === (tex === 'fx-claw-rake' ? 'fx-claw-rake-jade' : 'fx-claw-rake')));
  }
  const punch = staged('punch', 'crew:th:boon').map(i => i.tex);
  assert.ok(punch.indexOf('fx-punch-shock') < punch.indexOf('fx-punch-impact') && punch.indexOf('fx-punch-streaks') < punch.indexOf('fx-punch-impact'), 'ring and lines are drawn behind the burst');
});

test('HIT2: the code-drawn marks of HIT1 are gone', () => {
  assert.deepEqual(Object.keys(TEX).filter(k => k.startsWith('fx-hit-')), []);
  assert.doesNotMatch(fx + readFileSync(new URL('../src/battle-fx-tex.js', import.meta.url), 'utf8'), /fx-hit-/);
});
