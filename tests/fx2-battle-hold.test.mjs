// FX2 (owner 2 Jan 2570): "the picture freezes when Yama hits" - a half-built arena (Yama missing, a dark block for a shadow) was on screen.
// The browser half of this guard is output/perf54/fx2-frames.py (it watches every frame of a real fight); these tests hold the rules it relies on.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { HOLD_CLASS, HOLD_MAX_MS, paintKeepingArena, releaseWhenReady, heldArena, moveWhenShown } from '../src/battle-hold.js';
import { burstSize, BURST_FOE_HEIGHTS } from '../src/charge-fx.js';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

// a dialog small enough to follow: children are nodes with a class list; innerHTML / insertAdjacentHTML make arenas
function dialog() {
  let made = 0;
  const dlg = { childNodes:[] };
  const node = () => {
    const classes = new Set(['combat-arena']), n = { id:++made, dataset:{}, offsetTop:4, offsetLeft:6, offsetWidth:390, offsetHeight:700, css:{}, attrs:{},
      classList:{ add:c => classes.add(c), contains:c => classes.has(c) }, style:{ setProperty:(k, v) => { n.css[k] = v; } },
      setAttribute:(k, v) => { n.attrs[k] = v; }, remove:() => { dlg.childNodes.splice(dlg.childNodes.indexOf(n), 1); },
      insertAdjacentHTML:() => { dlg.childNodes.splice(dlg.childNodes.indexOf(n), 0, node()); } };
    return n;
  };
  Object.defineProperty(dlg, 'innerHTML', { set:() => { dlg.childNodes = [node()]; } });
  dlg.querySelector = selector => dlg.childNodes.find(n => n.classList.contains(selector.replace(':scope > .', ''))) || null;
  return dlg;
}

test('FX2 a repaint during a move keeps the finished arena over the new one', () => {
  const dlg = dialog();
  assert.equal(paintKeepingArena(dlg, '<a>', true), null, 'nothing to keep on the first paint');
  const first = dlg.childNodes[0];
  const held = paintKeepingArena(dlg, '<b>', true, 1000);
  assert.equal(held, first);
  assert.equal(dlg.childNodes.length, 2);
  assert.notEqual(dlg.childNodes[0], first, 'the new arena comes first: querySelector finds the new elements');
  assert.ok(held.classList.contains(HOLD_CLASS));
  assert.equal(held.css.position, 'absolute');
  assert.equal(held.css.width, '390px');
  assert.equal(held.css['pointer-events'], 'none');
  assert.equal(held.inert, true);
  const unfinished = dlg.childNodes[0];
  assert.equal(paintKeepingArena(dlg, '<c>', true, 1020), first, 'a second repaint keeps the one that was ready, not the unfinished one');
  assert.equal(dlg.childNodes.length, 2);
  assert.ok(!dlg.childNodes.includes(unfinished));
});

test('FX2 outside a move, or once the held picture is too old, the arena is simply replaced', () => {
  const dlg = dialog();
  paintKeepingArena(dlg, '<a>', false);
  const first = dlg.childNodes[0];
  assert.equal(paintKeepingArena(dlg, '<b>', false), null);
  assert.deepEqual([dlg.childNodes.length, dlg.childNodes[0] === first], [1, false]);
  paintKeepingArena(dlg, '<c>', true, 1000);
  assert.equal(paintKeepingArena(dlg, '<d>', true, 1001 + HOLD_MAX_MS), null);
  assert.equal(dlg.childNodes.length, 1);
});

const harness = () => {
  const frames = [], timers = [], held = { gone:false, remove() { this.gone = true; } };
  const stage = { isConnected:true, style:{}, querySelectorAll:() => [] };
  return { frames, timers, held, stage, clock:{ frame:cb => frames.push(cb), wait:(ms, cb) => timers.push({ ms, cb }) } };
};
const settle = () => new Promise(resolve => setImmediate(resolve));

test('FX2 the held arena goes only after the new one is posed and two frames are drawn', async () => {
  const h = harness();
  let posed;
  releaseWhenReady(h.held, h.stage, new Promise(resolve => { posed = resolve; }), h.clock);
  await settle();
  assert.deepEqual([h.held.gone, h.frames.length, h.stage.style.isolation], [false, 0, 'isolate']);
  posed(); await settle();
  assert.equal(h.held.gone, false);
  h.frames.shift()(); assert.equal(h.held.gone, false, 'one frame is not enough');
  h.frames.shift()(); assert.equal(h.held.gone, true);
  assert.equal(h.stage.style.isolation, '');
});

test('FX2 an arena replaced before it was ready does not take the held one with it; a hang is cut off', async () => {
  const h = harness();
  releaseWhenReady(h.held, h.stage, new Promise(() => {}), h.clock);
  h.stage.isConnected = false;
  h.timers[0].cb();
  assert.equal(h.held.gone, false);
  const g = harness();
  releaseWhenReady(g.held, g.stage, new Promise(() => {}), g.clock);
  assert.equal(g.timers[0].ms, HOLD_MAX_MS);
  g.timers[0].cb();
  assert.equal(g.held.gone, true);
});

test('FX2 the fight paints through the hold, and the blow changes the arena where it stands', () => {
  const ui = read('src/ui.js');
  assert.match(ui, /const held = paintKeepingArena\(dlg, markup, keepOld\);/);
  assert.match(ui, /releaseWhenReady\(held, stage, posed\);/);
  assert.match(ui, /if \(!veiled\(\) && !userPaused && !pauseDlg\.open\) elapsed \+=/, 'a move with no card does not start under the held arena');
  assert.match(ui, /if \(timing\.hit === timing\.arrive\) \{ \/\* nothing to repaint \*\/ \}/, 'the fire charge builds no arena in the tick it hits');
  assert.match(ui, /arenaNow\?\.isConnected && patchContact\(arenaNow,b\)\s*: !displayOnly && patchHurt\(arenaNow,b\)\)\) paint\(\);/);
});

test('FX2 the explosion is 2-2.5 foe heights and the move keeps its damage and its sound', () => {
  assert.ok(BURST_FOE_HEIGHTS >= 2 && BURST_FOE_HEIGHTS <= 2.5);
  assert.equal(burstSize(200, 90, 700), 200 * BURST_FOE_HEIGHTS);
  assert.equal(burstSize(40, 90, 700), 180, 'a tiny foe still gets an explosion twice the runner');
  assert.equal(burstSize(400, 90, 700), 700, 'never taller than the arena');
  // no blend mode, filter or full-screen layer in the new effect
  const fx = read('src/charge-fx.js') + read('src/battle-hold.js');
  assert.doesNotMatch(fx, /mixBlendMode|mix-blend-mode|backdropFilter|backdrop-filter|\.filter\s*=|blur\(|shadowBlur/);
});

// The light jump (2 Jan): the fight's lights, weather and effect layers left the held arena at once, so the picture on screen changed its light.
test('FX2 a layer of the held arena moves only as that arena comes off; anything else moves at once', async () => {
  const h = harness();
  h.held.isConnected = true;
  const inHeld = { parentNode:{}, closest:() => h.held }, free = { parentNode:{}, closest:() => null }, gone = { parentNode:{}, closest:() => h.held };
  const log = [];
  moveWhenShown(free, () => log.push('free'));
  moveWhenShown(inHeld, () => log.push('first world'));
  moveWhenShown(inHeld, () => log.push('latest world, held still on screen: ' + !h.held.gone));
  moveWhenShown(gone, () => log.push('removed layer'));
  gone.parentNode = null;
  assert.deepEqual(log, ['free']);
  releaseWhenReady(h.held, h.stage, Promise.resolve(), h.clock);
  await settle();
  h.frames.shift()(); h.frames.shift()();
  assert.deepEqual(log, ['free', 'latest world, held still on screen: true']);
  assert.equal(h.held.gone, true);
  assert.equal(heldArena({ closest:() => ({ isConnected:false }) }), null, 'an arena that has left the page holds nothing');
});

test('FX2 the fight lights stay on the held picture and are not built a second time', () => {
  const source = read('src/battle-light.js');
  const ambientLayers = new Function('heldArena', 'moveWhenShown', 'node', source.match(/function ambientLayers[\s\S]*?\n}\n/)[0] + 'return ambientLayers;')(
    heldArena, moveWhenShown, () => assert.fail('a second set of light canvases was made'));
  const held = { isConnected:true }, world = (shown) => ({ isConnected:true, closest:() => shown ? held : null, appended:[], append(c) { this.appended.push(c); c.closest = this.closest; } });
  const old = world(true), next = world(false), fire = { parentNode:old, closest:old.closest };
  const previous = { key:'k', world:old, steady:null, fire };
  assert.equal(ambientLayers(previous, next, 'k', { points:[] }), previous);
  assert.equal(previous.world, next);
  assert.equal(next.appended.length, 0, 'still on the held picture');
  for (const move of held._moves.values()) move();
  assert.deepEqual(next.appended, [fire]);
  // the same rule in the weather layer and the camera's effect layers
  assert.match(read('src/scene-atmosphere.js'), /world\.isConnected && !heldArena\(world\)[\s\S]*?moveWhenShown\(canvas/);
  assert.match(read('src/battle-camera.js'), /layers\.forEach\(l => moveWhenShown\(l,[\s\S]*?screens\.forEach\(l => moveWhenShown\(l,/);
  assert.match(read('src/ui.js'), /const z = dash\.aflame \? '33' : view\.depth/, 'the burning runner is above the weather layer');
});
