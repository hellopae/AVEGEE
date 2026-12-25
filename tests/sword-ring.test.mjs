// PX2: Yama's plain cut is the pixel ring (src/sword-ring.js) + the game's own hit burst. Everything else, and ?pixelfx=0, is as before.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import vm from 'node:vm';
import * as ultimate from '../src/battle-ultimate.js';
import * as fxMapping from '../src/battle-fx-map.js';
import { SKILL_FX } from '../src/combat-skill-assets.js';
import { contactMs, drawSpecial } from '../src/battle-special.js';
import { hasSummonMotion } from '../src/summon-motion.js';
import { WEAPONS } from '../src/data.js';

const text = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const url = p => new URL(`../${p}`, import.meta.url);
const fxSource = text('src/battle-fx.js');
const COLOURS = ['crimson', 'cyan', 'ember', 'gold'];

/** the engine in a sandbox; `ringStub` stands in for the loaded ring */
function lab(ringStub, search = '') {
  const source = fxSource.replace(/^import .*;$/gm, '').replace(/^export \{.*\};$/gm, '').replace(/\bexport /g, '');
  const context = vm.createContext({ ...ultimate, ...fxMapping, SKILL_FX, hasSummonMotion, contactMs, drawSpecial, TEX_KEYS:[], preloadTex() {}, texCell:() => ({ sw:1, sh:1 }), performance, requestAnimationFrame:() => 1, cancelAnimationFrame() {}, location:{ search }, STUB:ringStub });
  vm.runInContext(source + `\nE.canvas={};E.stage={style:{}};E.w=900;E.h=500;Math.random=()=>.5;ring=STUB||null;
    globalThis.off=RING_OFF;
    globalThis.go=(spec)=>{stopBattleFx();E.items.length=0;const dur=playBattleFx(spec);return {dur,items:E.items.map(i=>({ kind:i.kind, tex:i.tex||'', at:Math.round((i.t0-now())/10)*10, text:i.text }))};};`, context);
  return context;
}
const SRC = { l:100, t:150, r:200, b:350 }, TG = { l:250, t:150, r:350, b:350 };
const stub = (ready = true) => { const calls = []; return { calls, play:X => (calls.push(X.opts.weapon ?? null), ready) }; };
const play = (c, recipe, opts = {}) => JSON.parse(JSON.stringify(c.go({ recipe, src:SRC, targets:[{ rect:TG, dmg:20 }], opts })));   // plain objects of this realm
const arcs = r => r.items.filter(i => i.tex.startsWith('fx-slash-arc-'));
const rest = r => r.items.filter(i => !i.tex.startsWith('fx-slash-arc-')).map(i => `${i.kind}:${i.tex}:${i.at / 10}`);

test('PX2: only ?pixelfx=0 turns the ring off', () => {
  for (const s of ['', '?pixelfx=1', '?pixelfx=00', '?xpixelfx=0', '?lang=en']) assert.equal(lab(null, s).off, false, s);
  for (const s of ['?pixelfx=0', '?lang=en&pixelfx=0', '?pixelfx=0&x=1']) assert.equal(lab(null, s).off, true, s);
  assert.match(fxSource, /export function prepareSwordRing\(weapon\) \{\n  if \(RING_OFF\) return;/);
});

test('PX2: the ring replaces only the arc line - the burst on the foe, its moment and the turn length stay', () => {
  for (const weapon of [null, 'fang', 'cane']) {
    const before = play(lab(null), 'slash', { move:'atk', weapon }), s = stub(), after = play(lab(s), 'slash', { move:'atk', weapon });
    assert.deepEqual(s.calls, [weapon]);
    assert.equal(arcs(before).length, 1); assert.equal(arcs(after).length, 0);
    assert.deepEqual(rest(after), rest(before));
    assert.ok(rest(after).some(i => i.startsWith(`spr:fx-slash-impact-${weapon === 'fang' ? 'ember' : 'white'}:13`)), 'burst at 130 ms');
    assert.equal(after.dur, before.dur);
  }
});

test('TF1: when Yama did not run up to the foe (reduced motion, a fight without turns) the plain cut stays on the foe - no ring round him far away', () => {
  const s = stub(), stood = play(lab(s), 'slash', { move:'atk', standing:true });
  assert.deepEqual(s.calls, [], 'the ring is never asked for');
  assert.equal(arcs(stood).length, 1); assert.deepEqual(stood, play(lab(null), 'slash', { move:'atk', standing:true }));
  const ran = stub(), near = play(lab(ran), 'slash', { move:'atk' });
  assert.deepEqual(ran.calls, [null]); assert.equal(arcs(near).length, 0, 'he ran up: the ring, as before');
});

/** the game's own startMoveFx (src/ui.js) with a plain cut: what it tells the effect engine about where Yama stood */
async function cutOpts({ dash = null, reduced = false }) {
  const ui = text('src/ui.js'), from = ui.indexOf('  const startMoveFx = async '), to = ui.indexOf('      } else {\n        const delay = extraDelay;', from);
  assert.ok(from > 0 && to > from);
  const plays = [], rect = { l:0, t:0, r:10, b:10 };
  const context = vm.createContext({ dash, matchMedia:q => ({ matches:reduced && q.includes('reduced-motion') }), performance, cueImpactAtMs:null, camera:{ stageEl:() => null }, cueImpactAt:() => null,
    g:{ battle:{ dmg:{ foe:9, foeId:'f1' }, actorId:'you' }, battleActors:() => [{ id:'you' }], zone:'th', weapons:{ equipped:null } }, dlg:{ querySelector:() => ({}) }, recipeFor:() => 'slash', stopFxHandled() {}, COMBAT_SKILLS:{},
    keyOfActor:id => id, fxRect:async () => rect, allyImg:() => ({}), foeImg:() => ({}), liveAlly:() => null, liveFoe:() => null, fireTurnExtra:() => 0, cueKindFor:() => 'atk', isYamaSwordAttack:() => true, swordContactMs:() => 0, SWORD_FRAME_MS:100,
    leadInMs:() => 0, isYamaCastFire:() => false, fxNow:null, t:k => k, RECIPE_META:{ slash:{ hit:0 } }, castLean() {}, playBattleFx:p => plays.push(p) });
  vm.runInContext(ui.slice(from, to) + '      }\n      for (const p of plays) playBattleFx(p);\n    } catch (e) { throw e; }\n  };\n  globalThis.go = () => startMoveFx(\'you\', \'atk\');', context);
  await context.go();
  assert.equal(plays.length, 1);
  return plays[0].opts;
}

test('TF1: the ring flag follows the dash - ran up: ring · reduced motion or no dash: the cut on the foe', async () => {
  assert.equal((await cutOpts({ dash:{ side:'you', key:'you' } })).standing, false);
  assert.equal((await cutOpts({ dash:{ side:'you', key:'you' }, reduced:true })).standing, true);
  assert.equal((await cutOpts({})).standing, true, 'a fight without turns has no dash');
});

test('PX2: a ring that is not loaded leaves the plain cut exactly as before', () => {
  const s = stub(false), r = play(lab(s), 'slash', { move:'atk' });
  assert.equal(arcs(r).length, 1); assert.deepEqual(s.calls, [null]);
  assert.deepEqual(r, play(lab(null), 'slash', { move:'atk' }));
});

test('PX2: helpers, skills, the cross (critical) cut, the replay flurry and the mace blows never ask for the ring', () => {
  const s = stub(), c = lab(s);
  play(c, 'slash', { move:'strike' }); play(c, 'slash', { move:'karmaFracture' }); play(c, 'slash', {});
  play(c, 'slash_cross', { move:'atk', crit:true }); play(c, 'slash_multi', { move:'atk' }); play(c, 'club_big', { move:'guard' }); play(c, 'club', { move:'crew:taan' });
  assert.deepEqual(s.calls, []);
  assert.equal(arcs(play(c, 'slash_cross', { move:'atk', crit:true })).length, 2);
});

test('PX2: the move name reaches the effect and the sheet of the sword in hand is prepared as the arena is painted', () => {
  const ui = text('src/ui.js');
  assert.match(ui, /opts:\{ move:k, weapon:k === 'atk' \? g\.weapons\?\.equipped : null/);
  assert.match(ui, /attachBattleFx\(stage\); stage\.classList\.toggle\('fx-handled', fxHandled && !!phase\);\n.*prepareSwordRing\(g\.weapons\?\.equipped\)/);
});

/** src/sword-ring.js in a sandbox with a fake fetch / createImageBitmap / canvas */
function ringLab({ fail = false, reduce = false } = {}) {
  const source = text('src/sword-ring.js').replace(/^import .*;$/gm, '').replace(/\bexport /g, '').replace('import.meta.url', JSON.stringify(url('src/sword-ring.js').href));
  const asked = [], added = [], warned = [];
  const context = vm.createContext({ URL, slashColorOf:fxMapping.slashColorOf, LossMap:Map, console:{ warn:(...a) => warned.push(a) },
    fetch:async u => { const name = String(u).split('/').pop(); asked.push(name); return { ok:!(fail && name.startsWith('slash-')), status:404, json:async () => JSON.parse(text('img/fx/pixelfx/manifest.json')), blob:async () => name }; },
    createImageBitmap:async blob => ({ bitmapOf:blob }) });
  vm.runInContext(source + '\nglobalThis.api={createSwordRing,ringColourOf};', context);
  const ring = context.api.createSwordRing({ add:o => added.push(o), state:{ dpr:1, reduce } });
  return { ...context.api, ring, asked, added, warned };
}
const X = (weapon, dir = 1) => ({ src:{ x:150, feet:350, h:120 }, dir, opts:{ weapon } });
function draw(item, ms) {
  const calls = [];
  item.draw({ setTransform:(...a) => calls.push(['transform', ...a]), drawImage:(...a) => calls.push(['image', ...a]) }, ms);
  return calls;
}

test('PX2: every weapon of the game has a ring colour: its own, gold where the arc was white', () => {
  const { ringColourOf } = ringLab();
  const got = Object.fromEntries([null, ...Object.keys(WEAPONS)].map(w => [w || 'none', ringColourOf(w)]));
  assert.deepEqual(got, { none:'gold', fafuen:'gold', lokishade:'gold', chain:'gold', kusanagi:'cyan', lumen:'cyan', trojan:'cyan', fang:'ember', cane:'crimson' });
});

test('PX2: only the colour in hand is fetched, once; not ready yet = false; then it draws that sheet at the feet and flips when facing left', async () => {
  const l = ringLab();
  assert.equal(l.ring.play(X('fang')), false, 'first blow before the sheet is there');
  await l.ring.prepare('fang'); await l.ring.prepare('fang'); await new Promise(r => setImmediate(r));
  assert.deepEqual(l.asked, ['manifest.json?v=px2', 'slash-ember.webp?v=px2']);
  assert.equal(l.ring.play(X('fang')), true);
  assert.equal(l.ring.play(X('fang', -1)), true);
  const [right, left] = l.added.map(item => draw(item, 100));
  assert.deepEqual(right[0].slice(0, 5), ['transform', 1, 0, 0, 1]); assert.equal(left[0][1], -1);
  assert.ok(right.filter(c => c[0] === 'image').length >= 1);
  assert.equal(right.find(c => c[0] === 'image')[1].bitmapOf, 'slash-ember.webp?v=px2');
  assert.equal(l.added[0].delay, undefined, 'starts with the cut');
});

test('PX2: reduced motion shows one still picture', async () => {
  const l = ringLab({ reduce:true });
  await l.ring.prepare(null); l.ring.play(X(null));
  const at = ms => draw(l.added[0], ms).filter(c => c[0] === 'image').map(c => c.slice(2));
  assert.deepEqual(at(50), at(400));
});

test('PX2: a sheet that fails to load is reported once, never retried, and the old cut plays', async () => {
  const l = ringLab({ fail:true });
  await l.ring.prepare(null); await l.ring.prepare(null);
  assert.equal(l.ring.play(X(null)), false);
  assert.equal(l.asked.length, 2); assert.equal(l.warned.length, 1); assert.equal(l.added.length, 0);
});

test('PX2: four sheets, every frame rect inside its picture, nothing else left in the folder, the licence travels with the files', () => {
  const m = JSON.parse(text('img/fx/pixelfx/manifest.json'));
  assert.deepEqual(Object.keys(m.colours).sort(), COLOURS);
  assert.deepEqual(readdirSync(url('img/fx/pixelfx/')).sort(), ['LICENSE-pixelfx', 'SOURCE-pixelfx', 'manifest.json', ...COLOURS.map(c => `slash-${c}.webp`)]);
  for (const [colour, rec] of Object.entries(m.colours)) {
    assert.ok(statSync(url(`img/fx/pixelfx/slash-${colour}.webp`)).size < 160 * 1024, `${colour} stays small`);
    for (const f of rec.frames) for (const r of f) if (r) assert.ok(r[0] >= 0 && r[1] >= 0 && r[0] + r[2] <= rec.atlas[0] && r[1] + r[3] <= rec.atlas[1], colour);
  }
  assert.ok(!text('img/preload-catalog.json').includes('pixelfx'), 'not loaded at startup');
  const lic = text('img/fx/pixelfx/LICENSE-pixelfx').trim();
  assert.match(lic, /^MIT License/); assert.match(lic, /Copyright \(c\) 2026 Patch/); assert.match(lic, /Hugo Duprez/); assert.match(lic, /Sprite Fusion/);
  assert.ok(text('THIRD-PARTY-NOTICES.md').includes(lic));
});
