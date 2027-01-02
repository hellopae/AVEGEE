import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import * as ultimate from '../src/battle-ultimate.js';
import * as fxMapping from '../src/battle-fx-map.js';
import { SKILL_FX } from '../src/combat-skill-assets.js';
import { contactMs, drawSpecial } from '../src/battle-special.js';
import { hasSummonMotion } from '../src/summon-motion.js';
import { TEX } from '../src/battle-fx-tex.js';

const { FIRE_CHARGE_MS, FIRE_FLIGHT_MS, FIRE_HIT_MS, RECIPE_META, fireLeadExtra } = fxMapping;

test('T2: the hand charges long enough to see, and the fireball turn grows by ~400 ms at most', () => {
  assert.ok(FIRE_CHARGE_MS >= 250, 'charge >= 250 ms');
  for (const r of ['fire_s', 'fire_m', 'fire_l']) {
    assert.equal(RECIPE_META[r].hit, FIRE_CHARGE_MS + FIRE_FLIGHT_MS[r], `${r} hit = charge + flight`);
    assert.equal(RECIPE_META[r].hit, FIRE_HIT_MS[r]);
    assert.ok(fireLeadExtra(r) > 0 && fireLeadExtra(r) <= 430, `${r} extra ${fireLeadExtra(r)}`);
  }
  for (const r of ['slash', 'ice', 'fire_charge', 'heal', 'foe_claw_s']) assert.equal(fireLeadExtra(r), 0, `${r} keeps its timing`);
  assert.equal(RECIPE_META.fire_charge.hit, 0, 'BA6 triggers the burst at contact');
});

test('T2: every sprite the new fireball uses is a procedural stand-in that a drawn file may replace later', () => {
  for (const k of ['glow-white', 'glow-gold', 'glow-orange', 'glow-red', 'ring-gold', 'ring-orange', 'puff-hot', 'puff-warm', 'puff-cool', 'streak-a', 'streak-b', 'streak-c'])
    assert.equal(TEX[`fx-fire2-${k}`]?.procOnly, true, k);
  assert.equal(TEX['fx-fire2-puff-hot'].cells, 2);
});

function run(tier, light) {
  const source = readFileSync(new URL('../src/battle-fx.js', import.meta.url), 'utf8').replace(/^import .*;$/gm, '').replace(/^export \{.*\};$/gm, '').replace(/\bexport /g, '');
  const context = vm.createContext({ ...ultimate, ...fxMapping, SKILL_FX, hasSummonMotion, contactMs, drawSpecial, TEX_KEYS:[], preloadTex() {}, performance, requestAnimationFrame:() => 1, cancelAnimationFrame() {} });
  vm.runInContext(source + `\nE.canvas={};E.stage={style:{}};E.w=900;E.h=500;
    globalThis.go=(recipe,dmg,light)=>{
      stopBattleFx();
      if (light) { manualT=0; E.stage._battleLight=light; }
      playBattleFx({recipe,numbers:false,src:{l:50,t:150,r:150,b:350},targets:[{rect:{l:650,t:150,r:750,b:350},dmg}]});return {items:E.items.slice(),sched:E.sched.slice()};};`, context);
  return context.go(`fire_${tier}`, 40, light);
}

test('T2: new fireball timeline - charge at the hand, flight with a tail, impact on the hit time; no old fx-fire-orb / explosion sprites', () => {
  const sizes = {};
  for (const tier of ['s', 'm', 'l']) {
    const { items } = run(tier), hit = RECIPE_META[`fire_${tier}`].hit;
    assert.ok(!items.some(i => i.tex === 'fx-fire-orb' || i.tex === 'fx-fire-explosion' || i.tex === 'fx-fire-comet-trail'), 'old sprites are gone from the recipe');
    const head = items.find(i => i.tex === 'fx-fire2-puff-hot' && typeof i.x === 'function');
    assert.ok(head, 'ball head');
    assert.equal(head.delay, FIRE_CHARGE_MS, 'the ball is released after the charge');
    assert.ok(head.x(1) > head.x(0), 'flies from the hand to the target');
    assert.ok(Math.abs(head.x(1) - 700) < 5, 'ends on the target');
    assert.ok(head.x(0) > 100 && head.x(0) < 180, 'starts at the hand');
    const charge = items.filter(i => i.tex === 'fx-fire2-ring-orange' || i.tex === 'fx-fire2-ring-gold').filter(i => i.delay < FIRE_CHARGE_MS && i.dur > 100);
    assert.ok(charge.length >= 3, 'three shrinking rings on the hand during the charge');
    assert.ok(items.filter(i => i.tex?.startsWith('fx-fire2-streak')).length >= 4, 'flame tail frames');
    const flash = items.find(i => i.tex === 'fx-fire2-glow-white' && i.delay === hit && i.dur === 200);
    assert.ok(flash, 'impact flash lands on the hit time');
    assert.ok(items.some(i => i.kind === 'rect' && i.blend === 'source-over' && i.delay === hit), 'impact frame: the world darkens for a moment');
    sizes[tier] = head.w;
  }
  assert.ok(sizes.s < sizes.m && sizes.m < sizes.l, `bigger tiers throw a bigger ball ${JSON.stringify(sizes)}`);
  assert.ok(sizes.s >= 200, 'the small ball is already at least one target-height (200 px here) wide - the old orb was .6 of it');
});

test('T2: only copperInferno retains the shared flight and blast', () => {
  const source = readFileSync(new URL('../src/battle-fx.js', import.meta.url), 'utf8');
  assert.match(source, /const fireBlast = /);
  assert.match(source, /const fireFlight = /);
  const {items} = run('charge');
  const sprites = items.filter(i => i.tex);
  // FX2 (owner 2 Jan, a much bigger explosion): the standing fire moved BEHIND the foe into charge-fx.js (its own canvas, under the figures);
  // what is left on top here is the short flash, the rings and what flies outward
  assert.ok(sprites.length);
  assert.ok(!sprites.some(i => i.tex === 'fx-fire-explosion' || i.tex === 'fx-fire-flame-a' || i.tex === 'fx-fire-flame-c'), 'no standing fire over the target');
  assert.match(readFileSync(new URL('../src/charge-fx.js', import.meta.url), 'utf8'), /fx-fire-explosion[\s\S]*createChargeBurst/);
  for (const sprite of sprites) if (sprite.dur) assert.ok((sprite.delay ?? 0) <= 60 && (sprite.delay ?? 0) + sprite.dur <= 620);
  assert.match(source, /key==='copperInferno'[\s\S]*?fireFlight\(\{src:hand\},t/);
});

test('T2: ui.js tells the camera cue, the effect start and the turn timer the same fireball extra, and eases Yama into the cast', () => {
  const ui = readFileSync(new URL('../src/ui.js', import.meta.url), 'utf8');
  assert.match(ui, /const fireExtra = fireTurnExtraFor\(a, b, cutMs\);[^\n]*\n\s*cue\('skill', \{[^\n]*cutMs:cutMs \+ fireExtra \}\)/, 'camera cue');
  assert.match(ui, /impactIn\(cueKindFor\('you', k\), fireExtra\)/, 'effect start');
  assert.match(ui, /\+ 120 \+ \(helperBefore \? 0 : fireTurnExtraFor\(k, nb, cutMs\)/, 'turn timer (T2b adds at most 50 ms after it when the drawn cast plays)');
  assert.match(ui, /else if \(fireExtra && !dash\) castLean\(/, 'cast lean (T2b: only when the drawn cast pose is not used)');
  assert.match(ui, /performance\.now\(\) >= castCueHoldUntil\) camera\.cue\('idle'\)/, 'the card does not park the camera while a fireball cue is still running');
  assert.match(ui, /if \(fireExtra\) castCueHoldUntil = /, 'the hold is set when the fireball cue starts');
  assert.match(ui, /if \(!camera\.motion\) return;\s*\n\s*const root = img\?\.closest/, 'cast lean respects reduced motion');
});

test('BL3 all three fireballs send a slightly wider floor pool at the real contact time',()=>{
  for (const tier of ['s','m','l']) {
    const recipe='fire_'+tier, hits=[];
    const {items,sched}=run(tier,{hit:(move,[t])=>hits.push({move,...t})});
    const ring=items.find(i=>i.tex==='fx-fire2-ring-orange' && i.delay>FIRE_HIT_MS[recipe]);
    assert.equal(hits.length,0);
    for (const event of sched) if (event.at===FIRE_HIT_MS[recipe]) event.fn();
    assert.equal(hits.length,1);
    assert.equal(hits[0].move,recipe);
    assert.equal(hits[0].x,ring.x);
    assert.equal(hits[0].feet,350);
    const width=hits[0].lightRadius*2;
    assert.ok(width>ring.w && width<ring.w*1.15,recipe);
  }
});
