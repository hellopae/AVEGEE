// FXO1 (18 Dec 2569): every battle effect lands on its target. The callers' rects carry the stage's own left/top (camera.rectOf = screen frame, ~27 / 23 px at 1280x720);
// the fx canvas draws in the world's own px. battle-fx.js body() gives that origin back ONCE for every effect; nobody (palm, summon pose, follow) gives it back a second time.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import * as ultimate from '../src/battle-ultimate.js';
import * as fxMapping from '../src/battle-fx-map.js';
import { SKILL_FX } from '../src/combat-skill-assets.js';
import { contactMs, drawSpecial } from '../src/battle-special.js';
import { hasSummonMotion } from '../src/summon-motion.js';

const text = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const fxSource = text('src/battle-fx.js');
const ui = text('src/ui.js');

function lab() {
  const source = fxSource.replace(/^import .*;$/gm, '').replace(/^export \{.*\};$/gm, '').replace(/\bexport /g, '');
  const context = vm.createContext({ ...ultimate, ...fxMapping, SKILL_FX, hasSummonMotion, contactMs, drawSpecial, TEX_KEYS:[], preloadTex() {}, texCell:() => ({ sw:1, sh:1 }), performance, requestAnimationFrame:() => 1, cancelAnimationFrame() {} });
  vm.runInContext(source + `\nE.canvas={};E.stage={style:{}};E.w=900;E.h=500;Math.random=()=>.5;
    globalThis.setStage=(box)=>{E.camera=box?{stageEl:()=>({getBoundingClientRect:()=>({left:box.x,top:box.y}),clientLeft:box.bx||0,clientTop:box.by||0})}:null;};
    globalThis.go=(spec)=>{stopBattleFx();E.items.length=0;playBattleFx(spec);return E.items.slice();};`, context);
  return context;
}
const at = (v, k = .5) => typeof v === 'function' ? v(k) : v;
const SRC = { l:100, t:150, r:200, b:350 }, TG = { l:650, t:150, r:750, b:350 };

test('FXO1: every effect of every recipe moves 1:1 with the stage origin (nothing is left behind, nothing is moved twice)', () => {
  const c = lab(), box = { x:26.5, y:22.5 };
  const specs = {
    fire_m:{ recipe:'fire_m', numbers:false, src:SRC, targets:[{ rect:TG, dmg:40 }] },
    foe_claw_s:{ recipe:'foe_claw_s', numbers:false, src:TG, targets:[{ rect:SRC, dmg:9 }], side:'you' },
    heal:{ recipe:'heal', numbers:false, src:SRC, targets:[{ rect:SRC, dmg:0 }], opts:{ lotus:true } },
    shield:{ recipe:'shield', numbers:false, src:SRC, targets:[{ rect:SRC, dmg:0 }] },
    overdueSeal:{ special:'overdueSeal', numbers:false, src:TG, targets:[{ rect:SRC, dmg:9 }], side:'you' },
    scanBeam:{ special:'scanBeam', numbers:false, src:TG, targets:[{ rect:SRC, dmg:9 }, { rect:{ l:300, t:170, r:380, b:350 }, dmg:9 }], side:'you' },
  };
  for (const [name, spec] of Object.entries(specs)) {
    c.setStage(null);
    const base = c.go(spec).filter(i => i.x !== undefined && i.y !== undefined);
    // the same rects, measured in a screen frame whose origin is (26.5, 22.5): the canvas px must come out the same as the stage-local ones
    c.setStage(box);
    const shifted = c.go({ ...spec, src:spec.src && { l:spec.src.l + box.x, t:spec.src.t + box.y, r:spec.src.r + box.x, b:spec.src.b + box.y },
      targets:spec.targets.map(t => ({ ...t, rect:{ l:t.rect.l + box.x, t:t.rect.t + box.y, r:t.rect.r + box.x, b:t.rect.b + box.y } })) }).filter(i => i.x !== undefined && i.y !== undefined);
    assert.ok(base.length > 0, `${name}: the recipe drew something`);
    assert.equal(shifted.length, base.length, `${name}: same effect`);
    base.forEach((b, n) => {
      for (const k of [0, .5, 1]) {
        assert.ok(Math.abs(at(b.x, k) - at(shifted[n].x, k)) < 1e-6 && Math.abs(at(b.y, k) - at(shifted[n].y, k)) < 1e-6, `${name} #${n} k=${k}: ${at(b.x, k)},${at(b.y, k)} vs ${at(shifted[n].x, k)},${at(shifted[n].y, k)}`);
      }
    });
  }
});

test('FXO1: the origin is the stage box (left/top + border), read when the effect starts; no camera = no shift', () => {
  const c = lab();
  const x = o => c.go({ recipe:'fire_m', numbers:false, src:SRC, targets:[{ rect:TG, dmg:40 }] }).filter(i => typeof i.x === 'number').map(i => Math.round(i.x * 1000));
  c.setStage(null); const none = x();
  c.setStage({ x:26.5, y:22.5, bx:2, by:3 }); const moved = x();
  assert.equal(none.length, moved.length);
  none.forEach((v, i) => assert.equal(moved[i], v - 28500, 'x moves by left + border'));
  c.setStage({ x:0, y:0 }); assert.deepEqual(x(), none, 'a stage at the window origin shifts nothing');
});

test('FXO1: a live rect (the enemy turn, the guard bubble) is given the same origin as the first one', () => {
  const c = lab(); c.setStage({ x:30, y:20 });
  vm.runInContext(`globalThis.sh=(follow)=>{stopBattleFx();E.items.length=0;playBattleFx({recipe:'shield',numbers:false,src:{l:130,t:170,r:230,b:370},targets:[{rect:{l:130,t:170,r:230,b:370},dmg:0}],opts:{follow}});return E.items.slice();}`, c);
  const none = c.sh(null).find(i => typeof i.x === 'function'), live = c.sh(() => ({ l:430, t:170, r:530, b:370 })).find(i => typeof i.x === 'function');
  assert.ok(Math.abs(none.x() - 150) < 1e-6, `the bubble starts on the target: (180 - 30) = 150, got ${none.x()}`);
  live.w();   // the first read of the follow rect
  assert.ok(Math.abs(live.x() - 450) < 1e-6, `the bubble follows the live rect in canvas px (480 - 30), got ${live.x()}`);
});

test('FXO1: no second compensation anywhere (palm origin, summon pose origin and the helper in ui.js are gone)', () => {
  assert.ok(!/camStageOrigin/.test(ui), 'camStageOrigin is gone');
  assert.ok(!/poseOrigin/.test(ui) && !/poseOrigin/.test(fxSource), 'the summon pose origin is gone');
  assert.ok(!/palm\??\.origin|pc\??\.origin/.test(fxSource), 'the palm has no origin of its own');
  assert.match(fxSource, /const body = rect => \{ const r = worldRect\(rect\);/, 'body() takes the origin off every rect');
  assert.match(ui, /live:liveFoe\(h\.id\) \}\)\)\)\)\.filter\(x => x\.rect\)/, 'every move\'s foe target (the fireball included) is re-read when the effect starts (LT1)');
  assert.match(fxSource, /X\.opts\.follow\?\.\(\), r = f && worldRect\(f\)/, 'the follow rect of the guard bubble is brought to canvas px too');
});
