// LT1 + RM1 (18 Dec 2569)
// LT1: every effect that lands on a figure reads where that figure stands when the effect STARTS (battle-fx.js `live` / `srcLive`), not where it stood when the button was pressed.
// RM1: camera.motion / camera.reduced / camera.enabled follow the setting (they were copied once, as plain values, by Object.assign when the camera was built).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import * as ultimate from '../src/battle-ultimate.js';
import * as fxMapping from '../src/battle-fx-map.js';
import { SKILL_FX } from '../src/combat-skill-assets.js';
import { contactMs } from '../src/battle-special.js';
import { hasSummonMotion } from '../src/summon-motion.js';
import { createBattleCamera } from '../src/battle-camera.js';

const text = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const fxSource = text('src/battle-fx.js');
const ui = text('src/ui.js');
const camSource = text('src/battle-camera.js');

const spy = [];   // what the special-move painter is asked to draw: (name, src, targets)
function lab() {
  const source = fxSource.replace(/^import .*;$/gm, '').replace(/^export \{.*\};$/gm, '').replace(/\bexport /g, '');
  const context = vm.createContext({ ...ultimate, ...fxMapping, SKILL_FX, hasSummonMotion, contactMs, drawSpecial:(...a) => spy.push(a), TEX_KEYS:[], preloadTex() {}, texCell:() => ({ sw:1, sh:1 }), performance, requestAnimationFrame:() => 1, cancelAnimationFrame() {} });
  vm.runInContext(source + `\nE.canvas={};E.stage={style:{}};E.w=900;E.h=500;Math.random=()=>.5;
    globalThis.go=(spec)=>{stopBattleFx();E.items.length=0;playBattleFx(spec);return E.items.slice();};`, context);
  return context;
}
const at = (v, k = .5) => typeof v === 'function' ? v(k) : v;
const ctx = new Proxy({}, { get:() => () => {} });
/** where an effect is drawn: every sprite item's x/y, plus the src / target positions its special painter receives */
const xs = items => {
  const out = items.filter(i => i.x !== undefined && i.y !== undefined).map(i => [at(i.x, 0), at(i.y, 0), at(i.x, 1), at(i.y, 1)]);
  for (const i of items) if (i.draw) { spy.length = 0; try { i.draw(ctx, 100); } catch (e) { /* only the painter's arguments matter */ } for (const [, name, src, tg] of spy) out.push([name, src.x, src.y, ...tg.flatMap(t => [t.x, t.y])]); }
  return out;
};
const shift = (r, dx, dy) => ({ l:r.l + dx, t:r.t + dy, r:r.r + dx, b:r.b + dy });
const SRC = { l:100, t:150, r:200, b:350 }, TG = { l:650, t:150, r:750, b:350 };

// ---------------------------------------------------------------- LT1
test('LT1: a target that moved after the click is hit where it stands when the effect starts (recipe + special, target + attacker)', () => {
  const c = lab();
  const cases = {
    ice:{ recipe:'ice', src:SRC, targets:[{ rect:TG, dmg:20 }] },
    slash:{ recipe:'slash', src:SRC, targets:[{ rect:TG, dmg:20 }] },
    foe_claw_s:{ recipe:'foe_claw_s', src:TG, targets:[{ rect:SRC, dmg:9 }], side:'you' },
    overdueSeal:{ special:'overdueSeal', src:TG, targets:[{ rect:SRC, dmg:9 }], side:'you' },
    scanBeam:{ special:'scanBeam', src:TG, targets:[{ rect:SRC, dmg:9 }], side:'you' },
    copperInferno:{ special:'copperInferno', move:'copperInferno', contact:530, src:SRC, targets:[{ rect:TG, dmg:30 }], side:'foe' },
    judgment:{ special:'judgment', move:'teamJudgment', contact:520, src:SRC, targets:[{ rect:TG, dmg:30 }], side:'foe' },
  };
  for (const [name, spec] of Object.entries(cases)) {
    const tgt = spec.targets[0].rect, moved = shift(tgt, 40, -25), srcMoved = shift(spec.src, -30, 12);
    const truth = xs(c.go({ ...spec, numbers:false, src:srcMoved, targets:[{ ...spec.targets[0], rect:moved }] }));   // what an effect aimed at the real, current positions draws
    assert.ok(truth.length > 0, `${name}: drew something`);
    const stale = xs(c.go({ ...spec, numbers:false }));
    assert.notDeepEqual(stale, truth, `${name}: without live the old rects are used (the bug)`);
    const live = xs(c.go({ ...spec, numbers:false, srcLive:() => srcMoved, targets:[{ ...spec.targets[0], live:() => moved }] }));
    assert.deepEqual(live, truth, `${name}: with live the effect lands on the moved figure`);
    const none = xs(c.go({ ...spec, numbers:false, srcLive:() => null, targets:[{ ...spec.targets[0], live:() => null }] }));
    assert.deepEqual(none, stale, `${name}: a figure that cannot be measured (null) keeps the earlier rect`);
  }
});

test('LT1: ui.js hands live / srcLive to every effect that lands on a figure', () => {
  assert.match(ui, /const liveFoe = id => \(\) => fxRectSync\(foeImg\(id\)\);/, 'foe lookup by id every time (every repaint builds new elements)');
  assert.match(ui, /const liveAlly = key => \(\) => fxRectSync\(allyImg\(key\)\);/);
  assert.match(ui, /const liveImg = img => \(\) => \{/, 'an element handed in (stageStrike) falls back to its figure by id when it was replaced');
  // our move: foe targets of EVERY recipe (not only the fireball), ally target of a self move, the attacker (not while it runs: dash moves it on purpose)
  assert.match(ui, /live:liveFoe\(h\.id\) \}\)\)\)\)\.filter\(x => x\.rect\)/);
  assert.doesNotMatch(ui, /recipe\.startsWith\('fire_'\) \? \{ live/, 'the fireball is not the only one any more');
  assert.match(ui, /targets = self \? \[\{ rect:src, dmg:0, live:liveAlly\(srcKey\) \}\]/);
  assert.match(ui, /srcLive:liveAlly\(cast \? 'you' : srcKey\), \.\.\.\(dash \?/, "the attacker is re-read when the effect starts - the palm cast (T2b) keeps reading Yama, and a runner mid-dash is read where it really is now (the measure taken before the await was up to ~8 px behind it)");
  assert.match(ui, /targets:\[\{rect, ?dmg:0, ?live:liveAlly\(healKey\)\}\]|targets:\[\{rect,dmg:0,live:liveAlly\(healKey\)\}\]/, 'the lotus on the healed one');
  // a skill / ultimate / team move
  assert.match(ui, /live:allies \? liveAlly\(keyOfActor\(h\.id\)\) : liveFoe\(h\.id\)/, 'stageStrike targets');
  assert.match(ui, /const spec = \{special,move,contact,src,srcLive:liveImg\(image\),targets/, 'stageStrike attacker');
  assert.match(ui, /targets:\[\{rect:target, dmg:skillHit\.dealt, \.\.\.\(tgtFoeId \? \{ live:liveFoe\(tgtFoeId\) \} : \{\}\)\}\]/, 'runDash skillHit target');
  // the enemy turn (already live since F6) is untouched
  assert.match(ui, /live:\(\) => fxRectSync\(allyImg\(keyOfActor\(h\.id\)\)\) \}\)\)\)\)\.filter/);
});

// ---------------------------------------------------------------- RM1
function media(state) { globalThis.matchMedia = () => ({ matches:state.reduced }); }
function env({ reduced = false, stored = null } = {}) {
  const state = { reduced, stored };
  media(state);
  globalThis.localStorage = { getItem:() => state.stored, setItem(k, v) { state.stored = v; } };
  return state;
}

test('RM1: reduced / motion / enabled are getters that read the setting every time (not values copied when the camera was built)', () => {
  const state = env();
  const cam = createBattleCamera();
  for (const k of ['enabled', 'reduced', 'motion']) {
    const d = Object.getOwnPropertyDescriptor(cam, k);
    assert.equal(typeof d.get, 'function', `${k} is still an accessor on the camera object`);
    assert.ok(!('value' in d), `${k} is not a frozen value`);
  }
  assert.deepEqual([cam.enabled, cam.reduced, cam.motion], [true, false, true]);
  state.reduced = true;                                   // the OS / browser setting changes while the game is open
  assert.deepEqual([cam.enabled, cam.reduced, cam.motion], [true, true, false], 'reduced motion switches the camera motion off at once');
  state.reduced = false;
  assert.deepEqual([cam.enabled, cam.reduced, cam.motion], [true, false, true], 'and back on');
  cam.setEnabled(false);                                  // the in-game "camera effects" checkbox
  assert.deepEqual([cam.enabled, cam.motion], [false, false], 'the in-game switch is followed too (the checkbox reads camera.enabled)');
  assert.equal(state.stored, '0');
  cam.setEnabled(true);
  assert.deepEqual([cam.enabled, cam.motion], [true, true]);
  state.reduced = true; cam.setEnabled(false); state.reduced = false;
  assert.equal(cam.motion, false, 'off stays off');
});

test('RM1: the setting at build time is only the starting value (stored "0" / reduced at start, then changed)', () => {
  const state = env({ reduced:true, stored:'0' });
  const cam = createBattleCamera();
  assert.deepEqual([cam.enabled, cam.reduced, cam.motion], [false, true, false]);
  state.reduced = false; cam.setEnabled(true);
  assert.deepEqual([cam.enabled, cam.reduced, cam.motion], [true, false, true]);
});

test('RM1: no other getter of the public object was frozen either, and the methods are unchanged', () => {
  env();
  const cam = createBattleCamera();
  for (const [k, d] of Object.entries(Object.getOwnPropertyDescriptors(cam))) {
    if (d.get) assert.equal(typeof d.get(), typeof (d.get)(), `${k} getter works`);
  }
  assert.deepEqual(Object.keys(cam).filter(k => Object.getOwnPropertyDescriptor(cam, k).get).sort(), ['currentCue', 'enabled', 'motion', 'reduced']);
  for (const m of ['attach', 'detach', 'focus', 'reset', 'shake', 'hitStop', 'dim', 'flash', 'punch', 'cue', 'play', 'layer', 'screenLayer', 'pointOf', 'rectOf', 'size', 'on', 'off', 'setEnabled', 'state', 'applied', 'stageEl'])
    assert.equal(typeof cam[m], 'function', `${m} is still there`);
  assert.equal(cam.timeScale, 1);
  cam.timeScale = 4; assert.equal(cam.timeScale, 4, 'timeScale is still a plain writable value');
  assert.ok(!/Object\.assign\(api, \{/.test(camSource), 'Object.assign(api, {...}) (copies getter values) is not used for the public object');
});

test('RM1: every reader of camera.motion in ui.js is gated by the live value (recoil, castLean, cutscene shake, calm cut) and castLean obeys reduced motion', () => {
  const sites = [...ui.matchAll(/camera\.motion/g)].length;
  assert.ok(sites >= 4, `the four readers are still there (found ${sites})`);
  assert.match(ui, /const castLean = \(img, startIn\) => \{\n    if \(!camera\.motion\) return;/);
  assert.match(ui, /const recoilStruck = \(imgs, rank, afterMs\) => \{\n    if \(!camera\.motion\) return;/);
  assert.match(ui, /if \(!camera\.motion\) cut\.classList\.add\('calm'\)/);
  assert.match(ui, /if \(visualSkill && camera\.motion\) \{ camera\.shake\(2\)/);
  assert.match(ui, /id="s-cam" \$\{camera\.enabled \? 'checked' : ''\}/);
});
