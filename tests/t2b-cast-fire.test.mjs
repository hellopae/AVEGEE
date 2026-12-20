// T2b (17 Dec 2569): Yama's open-palm cast (YC1) is wired into the fireball.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import vm from 'node:vm';
import * as ultimate from '../src/battle-ultimate.js';
import * as fxMapping from '../src/battle-fx-map.js';
import { SKILL_FX } from '../src/combat-skill-assets.js';
import { contactMs, drawSpecial } from '../src/battle-special.js';
import { hasSummonMotion } from '../src/summon-motion.js';
import * as cf from '../src/yama-cast-fire.js';

const file = p => new URL(`../${p}`, import.meta.url);
const text = p => readFileSync(file(p), 'utf8');
const META = JSON.parse(text('img/yama-sword-v3/hero-yama-cast-fire.json'));
const RECORDS = JSON.parse(text('docs/art-reviews/2026-12-17-yc1/records.json'));
const STYLES = ['th', 'asia', 'west', 'cyberhell'];
const { FIRE_CHARGE_MS } = fxMapping;

/** width x height of a WebP file (lossless VP8L / lossy VP8 / extended VP8X) */
function webpSize(buf) {
  assert.equal(buf.toString('ascii', 0, 4), 'RIFF'); assert.equal(buf.toString('ascii', 8, 12), 'WEBP');
  const kind = buf.toString('ascii', 12, 16);
  if (kind === 'VP8X') return [1 + buf.readUIntLE(24, 3), 1 + buf.readUIntLE(27, 3)];
  if (kind === 'VP8L') { const b = buf.readUInt32LE(21); return [1 + (b & 0x3fff), 1 + ((b >> 14) & 0x3fff)]; }
  return [buf.readUInt16LE(26) & 0x3fff, buf.readUInt16LE(28) & 0x3fff];
}

test('T2b: all four sheets and the json are there: 6 frames of 640x640 (3840x640), feet (240,570), 710 ms', () => {
  for (const s of STYLES) {
    const path = `img/yama-sword-v3/hero-yama-${s}-cast-fire.webp`;
    assert.equal(cf.castFireSrc(s), path);
    assert.ok(existsSync(file(path)), path);
    assert.deepEqual(webpSize(readFileSync(file(path))), [3840, 640], `${s} size`);
    const m = META[s];
    assert.equal(m.frames, 6); assert.deepEqual(m.cell, [640, 640]); assert.deepEqual(m.anchor, [240, 570]);
    assert.deepEqual(m.durations, [90, 110, 100, 90, 120, 200]);
    assert.equal(cf.castFireTotal(m), 710);
    assert.ok(m.palm['2'] && m.palm['3'], `${s} palm of the charge frame and the release frame`);
  }
});

test('T2b: the charge (frames 0-2) lasts exactly as long as the fireball charge, so the ball leaves the hand when frame 3 starts', () => {
  for (const s of STYLES) {
    const d = META[s].durations;
    assert.equal(d[0] + d[1] + d[2], FIRE_CHARGE_MS, `${s} charge = FIRE_CHARGE_MS`);
    assert.equal(META[s].contact, 3);
    assert.equal(cf.castFireFrame(FIRE_CHARGE_MS - 1, META[s]), 2);
    assert.equal(cf.castFireFrame(FIRE_CHARGE_MS, META[s]), 3, 'frame 3 = the release starts on the charge time');
  }
});

test('T2b: castFireFrame - guard before the start, the json times, last frame held, reduced motion holds the release frame', () => {
  const m = META.th;
  assert.equal(cf.castFireFrame(-1, m), 0); assert.equal(cf.castFireFrame(-500, m), 0);
  assert.deepEqual([0, 89, 90, 199, 200, 299, 300, 389, 390, 509, 510, 709, 5000].map(t => cf.castFireFrame(t, m)), [0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 5]);
  assert.equal(cf.castFireFrame(0, m, true), 3); assert.equal(cf.castFireFrame(600, m, true), 3);
  assert.equal(cf.castFireFrame(-1, m, true), 0, 'not started yet: still the guard');
});

test('T2b: the unit (sheet px = the visible height of the standing reference) is the frame-0 body height of each sheet from records.json', () => {
  for (const s of STYLES) {
    assert.equal(cf.CAST_FIRE_UNIT[s], RECORDS[`yama:${s}:cast-fire`].bodyHeight, s);
    assert.equal(RECORDS[`yama:${s}:cast-fire`].frameHeights[0], cf.CAST_FIRE_UNIT[s]);
  }
  assert.equal(cf.castFireUnit('nonsense'), cf.CAST_FIRE_UNIT.th, 'an unknown outfit falls back to the Thai one');
});

test('T2b: palm points come from the json - charge = palm of frame 2, release = palm of frame 3 (contact), in body heights from the feet', () => {
  for (const s of STYLES) {
    const p = cf.castFirePalm(s, META), u = cf.CAST_FIRE_UNIT[s], [ax, ay] = META[s].anchor;
    assert.ok(Math.abs(p.charge.dx - (META[s].palm['2'][0] - ax) / u) < 1e-9);
    assert.ok(Math.abs(p.charge.dy - (META[s].palm['2'][1] - ay) / u) < 1e-9);
    assert.ok(Math.abs(p.release.dx - (META[s].palm['3'][0] - ax) / u) < 1e-9);
    assert.ok(Math.abs(p.release.dy - (META[s].palm['3'][1] - ay) / u) < 1e-9);
    assert.ok(p.release.dx > p.charge.dx && p.charge.dx > 0, `${s}: the palm is in front of the body and moves forward at the push`);
    assert.ok(p.charge.dy < -.3 && p.charge.dy > -.6, `${s}: at chest height (${p.charge.dy.toFixed(2)} body heights above the feet)`);
  }
  assert.equal(cf.castFirePalm('th', null), null);
});

test('T2b: the battle effect puts the charge on the charge palm and the ball start on the release palm (the stage origin is given back once for every effect, FXO1), and keeps the old estimate when there is no palm', () => {
  const source = text('src/battle-fx.js').replace(/^import .*;$/gm, '').replace(/^export \{.*\};$/gm, '').replace(/\bexport /g, '');
  const context = vm.createContext({ ...ultimate, ...fxMapping, SKILL_FX, hasSummonMotion, contactMs, drawSpecial, TEX_KEYS:[], preloadTex() {}, performance, requestAnimationFrame:() => 1, cancelAnimationFrame() {} });
  vm.runInContext(source + `\nE.canvas={};E.stage={style:{}};E.w=900;E.h=500;
    globalThis.go=(opts)=>{stopBattleFx();playBattleFx({recipe:'fire_m',numbers:false,opts,src:{l:50,t:150,r:150,b:350},targets:[{rect:{l:650,t:150,r:750,b:350},dmg:40}]});return {items:E.items.slice(),sched:E.sched.slice()};};`, context);
  const palm = { charge:{ dx:.25, dy:-.45 }, release:{ dx:.38, dy:-.48 } };
  const { items } = context.go({ palm });
  // src: centre x 100, feet 350, height 200 (no camera here: origin 0) -> charge (100 + .25*200, 350 - .45*200) = (150, 260); release (176, 254)
  const ring = items.find(i => i.tex === 'fx-fire2-ring-gold' && i.delay === 0), glow = items.find(i => i.tex === 'fx-fire2-glow-orange' && i.dur === FIRE_CHARGE_MS);
  assert.ok(Math.abs(ring.x - 150) < 1e-6 && Math.abs(ring.y - 260) < 1e-6, `charge ring ${ring.x},${ring.y}`);
  assert.ok(Math.abs(glow.x - 150) < 1e-6 && Math.abs(glow.y - 260) < 1e-6, 'charge glow');
  const head = items.find(i => i.tex === 'fx-fire2-puff-hot' && typeof i.x === 'function');
  assert.ok(Math.abs(head.x(0) - 176) < 1e-6 && Math.abs(head.y(0) - 254) < 1e-6, `the ball leaves the release palm (${head.x(0)},${head.y(0)})`);
  assert.equal(head.delay, FIRE_CHARGE_MS);
  const flash = items.find(i => i.tex === 'fx-fire2-glow-white' && i.dur === 150);
  assert.ok(Math.abs(flash.x - 176) < 1e-6 && flash.delay === FIRE_CHARGE_MS - 6, 'release flash on the release palm, on the charge time');
  // no palm = the old estimate in front of the body (the ball starts 40 % of the width in front of the centre, 12 % of the height above it)
  const old = context.go({}).items.find(i => i.tex === 'fx-fire2-puff-hot' && typeof i.x === 'function');
  assert.ok(old.x(0) > 100 && old.x(0) < 180);
});

test('T2b: only the outfit Yama wears is fetched; not ready (or failed) = the old pose; the clock decides when the cast is over', async () => {
  const fetched = [], imgs = [];
  globalThis.Image = class { constructor() { imgs.push(this); } set src(v) { fetched.push(v); this._src = v; } get src() { return this._src; } decode() { return this.fail ? Promise.reject(new Error('x')) : Promise.resolve(); } get naturalWidth() { return 3840; } };
  globalThis.fetch = async () => ({ ok:true, json:async () => META });
  cf.castFireTest.reset();
  assert.equal(cf.castFireReady('asia'), false, 'nothing loaded yet = the old pose');
  cf.prepareCastFire('asia'); cf.prepareCastFire('asia');
  assert.equal(fetched.length, 1, 'one request for one outfit, however often the battle repaints');
  assert.match(fetched[0], /^img\/yama-sword-v3\/hero-yama-asia-cast-fire\.webp/);
  assert.ok(!fetched.some(f => /-(th|west|cyberhell)-cast-fire/.test(f)), 'the other three sheets are never requested');
  await new Promise(r => setTimeout(r, 20));
  assert.equal(cf.castFireReady('asia'), true);
  assert.equal(cf.castFireReady('west'), false, 'an outfit that was not prepared stays on the old pose');
  cf.castFireReset();
  assert.equal(cf.castFireLive('asia', 1e12), true, 'started later / not started: the guard frame is drawn');
  cf.castFireStart(1000);
  assert.equal(cf.castFireLive('asia', 1000 + 709), true); assert.equal(cf.castFireLive('asia', 1000 + 710), false);
  cf.castFireReset(); assert.equal(cf.castFireStartedAt(), null);
  // a sheet that fails to decode never becomes ready
  cf.castFireTest.reset(); imgs.length = 0;
  globalThis.Image = class { constructor() { this.fail = true; } set src(v) { this._src = v; } get src() { return this._src; } decode() { return Promise.reject(new Error('x')); } get naturalWidth() { return 0; } };
  cf.prepareCastFire('cyberhell'); await new Promise(r => setTimeout(r, 20));
  assert.equal(cf.castFireReady('cyberhell'), false);
  delete globalThis.Image; delete globalThis.fetch;
});

test('T2b: only Yama\'s own fireball uses it (a teammate\'s fire and every other move keep their pictures)', () => {
  assert.equal(cf.isYamaCastFire({ key:'fire', action:'fire', side:'foe', crew:null }), true);
  assert.equal(cf.isYamaCastFire({ key:'fire', action:'fire', side:'foe', crew:'plerng' }), false);
  for (const a of ['atk', 'ice', 'flameCharge', 'rage', 'windFan', 'hypno']) assert.equal(cf.isYamaCastFire({ key:a, action:a, side:'foe' }), false, a);
  assert.equal(cf.isYamaCastFire(null), false);
});

test('T2b: wiring - standing picture stays the reference, no .atk pose swap, the old pose is the fallback, no lean when the drawn cast plays, the palm goes to the effect, reduced motion', () => {
  const ui = text('src/ui.js');
  assert.match(ui, /const castFireOn = usingAtk && isYamaCastFire\(fx\) && castFireReady\(battleHeroStyle\(\), g\.weapons\?\.equipped\)/);
  assert.match(ui, /isYamaSwordAttack\(fx\) \|\| neutralCast \|\| castFireOn \? heroFace\(\) : heroAtk\(\)/, 'ready = the standing picture (size reference); not ready = the old atk pose');
  assert.match(ui, /prepareCastFire\(battleHeroStyle\(\), g\.weapons\?\.equipped\)/);
  assert.match(ui, /isYamaCastFire\(fxNow\) && castFireLive\(battleHeroStyle\(\), Date\.now\(\), g\.weapons\?\.equipped\)\) \{\s*mountBattleCastFire\(stage, battleHeroStyle\(\), \{ weapon:g\.weapons\?\.equipped, rectOf:camera\.rectOf, reduced:castReduced\(\), onDone:\(\) => mountBattleSwordIdle\(stage, battleHeroStyle\(\), camera\.rectOf, g\.weapons\?\.equipped\) \}\)/);
  assert.match(ui, /phase = 'you'; phaseAt = Date\.now\(\); castFireReset\(\);/, 'a new move forgets the clock of the last cast');
  assert.match(ui, /if \(cast\) castFireStart\(Date\.now\(\) \+ castIn\);/);
  assert.match(ui, /else if \(fireExtra && !dash\) castLean\(/, 'the lean is only for the fallback');
  assert.match(ui, /opts:\{[^}]*\.\.\.\(cast \? \{ palm:cast \} : \{\}\) \}/, 'the palm carries no origin of its own any more: battle-fx.js body() gives it back once (FXO1)');
  assert.match(ui, /srcLive:liveAlly\(cast \? 'you' : srcKey\)/);
  assert.match(ui, /CAST_FIRE_TAIL_MS : 0/);
  assert.equal(cf.CAST_FIRE_TAIL_MS <= 50, true, 'the turn is lengthened by at most 50 ms');
  const mod = text('src/yama-cast-fire.js');
  assert.match(mod, /castFireFrame\(elapsed, m, reduced\)/);
  assert.doesNotMatch(mod, /ctx\.filter|globalCompositeOperation|fillStyle|putImageData/, 'the drawn picture is never recoloured or filtered');
});

test('T2b: damage / MP / balance are untouched (this change adds no balance constants)', () => {
  const ui = text('src/ui.js');
  assert.doesNotMatch(ui.slice(ui.indexOf('const castFireOn'), ui.indexOf('const castFireOn') + 400), /dmg|BATTLE\./);
  assert.equal(fxMapping.FIRE_CHARGE_MS, 300); assert.deepEqual({ ...fxMapping.FIRE_FLIGHT_MS }, { fire_s:170, fire_m:180, fire_l:190 });
});
