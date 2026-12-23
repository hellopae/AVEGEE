// RR2 (owner 23 Dec, zone 1 round 2): R1 trees fade over Yama, R4 the floating red tree is gone, R11 the "tower cleared" window.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const listed = JSON.parse(readFileSync(new URL('../img/map-zone1/v7r/sprites.json', import.meta.url), 'utf8'));
globalThis.fetch = async () => ({ ok:true, json:async () => listed });
globalThis.Image = class { naturalWidth = 8; naturalHeight = 8; set src(v) { queueMicrotask(() => this.onload?.()); } };
// every picture is fully opaque
globalThis.document = { documentElement:{}, createElement:() => ({ width:0, height:0, getContext() {
  const c = this; return { drawImage() {}, getImageData:() => ({ data:new Uint8ClampedArray(c.width * c.height * 4).fill(255) }) };
} }) };

const { treeCover, fadeStep, townView, TREE_FADE } = await import('../src/route-blockout/town-view.js');
const ground = await import('../src/town-ground-sprites.js');
const { drillGateText, drillGateHtml } = await import('../src/drill-gate.js');
const { drillStatus } = await import('../src/station-mastery.js');

const solid = { w:4, h:4, alpha:new Uint8Array(16).fill(255) };

test('R1: cover is measured on the hero body only', () => {
  assert.equal(treeCover({ x:0, y:0, w:200, h:200, mask:solid }, 100, 150, 100), 1);
  assert.equal(treeCover({ x:300, y:0, w:100, h:200, mask:solid }, 100, 150, 100), 0);
  const half = treeCover({ x:100, y:0, w:100, h:200, mask:solid }, 100, 150, 100);
  assert.ok(half > .4 && half < .6, String(half));
});

test('R1: the tree eases to 0.45 and back, and does not flicker between the two thresholds', () => {
  const state = { alpha:1, covered:false };
  let t = 0, last = 1;
  for (let i = 0; i < 40; i++) { const a = fadeStep(state, .5, t += 16); assert.ok(last - a <= 50 / 260 + 1e-9); last = a; }
  assert.equal(last, TREE_FADE);
  for (let i = 0; i < 40; i++) assert.equal(fadeStep(state, i % 2 ? .11 : .19, t += 16), TREE_FADE);
  for (let i = 0; i < 40; i++) last = fadeStep(state, .02, t += 16);
  assert.equal(last, 1);
  for (let i = 0; i < 10; i++) assert.equal(fadeStep(state, .15, t += 16), 1);   // below the on-threshold: stays solid
});

test('R1: only a tree in front of Yama fades, and a faded tree adds no redraw of Yama on top', () => {
  const view = townView({}, 'th'), image = { naturalWidth:4, naturalHeight:4 };
  const box = { x:1650, y:900, w:200, h:240 };
  assert.equal(view.treeAlpha(box, 1137, image), 1, 'no hero on screen');
  let a = 1, silhouette = 0;
  for (let i = 0, t = 0; i < 40; i++) {
    view.watch(1750, 1090, 100, t += 16);
    a = view.treeAlpha(box, 1137, image);
    silhouette = view.silhouette(1750, 1090, 100, t);
  }
  assert.equal(a, TREE_FADE);
  assert.equal(silhouette, 0, 'the tree is not part of the silhouette coverage');
  for (let i = 0, t = 640; i < 40; i++) { view.watch(1750, 1180, 100, t += 16); a = view.treeAlpha(box, 1137, image); }
  assert.equal(a, 1, 'Yama in front of the root: solid again');
  const scenery = readFileSync(new URL('../src/town-scenery.js', import.meta.url), 'utf8');
  assert.match(scenery, /if\(projected&&tree\)ctx\.globalAlpha=projection\.treeAlpha/);
  assert.match(scenery, /if\(projected&&!tree\)\{\s*projection\.sprite/);
});

test('R4: the floating red tree is not drawn in the new layout; ?blockout=0 and every other tree are unchanged', async () => {
  assert.deepEqual([...ground.BLOCKOUT_REMOVED_SPRITES], ['red-tree-west-tree-03']);
  const gone = listed.find(s => s.id === 'red-tree-west-tree-03');
  assert.deepEqual(gone.footWorld, [691.2, 658.8]);
  const draw = async projection => {
    const rows = [];
    ground.addGroundSpriteLayers(() => {}, { getTransform:() => null }, projection);
    await new Promise(r => setImmediate(r));
    ground.addGroundSpriteLayers((y, fn) => rows.push(y), { getTransform:() => null }, projection);
    return rows;
  };
  const { activeTownSkin } = await import('../src/zone-skin.js');
  assert.ok(activeTownSkin().terrain.sprites);
  const before = await draw(null), after = await draw({ treeAlpha:() => 1, sprite() {} });
  assert.ok(before.includes(658.8));
  assert.ok(!after.includes(658.8));
  assert.equal(after.length, before.length - 1);
});

test('R11: a cleared tower shows the two owner lines and a close button - no how-to, no reward line', () => {
  for (const zone of ['th', 'asia', 'west', 'cyberhell']) {
    const g = { zone, magic:{ lamp:{ owned:true, level:2, slots:[], towers:{ [zone]:true } } } };
    const reason = drillStatus(g, 'krajok');
    assert.match(reason, /Tower cleared$/, zone);
  }
  assert.deepEqual(drillGateText('ฝึกผ่านที่หอแห่งนี้แล้ว / Tower cleared', true), { title:'ฝึกที่หอนี้ผ่านไปแล้ว', sub:'Tower Cleared' });
  const html = drillGateHtml('ฝึกผ่านที่หอแห่งนี้แล้ว / Tower cleared', true);
  assert.equal((html.match(/<button/g) || []).length, 1);
  assert.ok(!html.includes('Reflect the beam'));
  assert.ok(!html.includes('Lv'));
  assert.ok(html.includes('drill-gate-tick'));
});

test('R11: the other locks use the same window with their own words and no pass seal', () => {
  assert.deepEqual(drillGateText('ต้องมีตะเกียงวิเศษก่อน / Obtain the magic lamp first', false), { title:'ต้องมีตะเกียงวิเศษก่อน', sub:'Obtain the magic lamp first' });
  assert.ok(!drillGateHtml('ตะเกียงเลเวลสูงสุด / Lamp fully upgraded', false).includes('drill-gate-tick'));
  const ui = readFileSync(new URL('../src/ui.js', import.meta.url), 'utf8');
  const open = ui.slice(ui.indexOf('function openStationDrill()'), ui.indexOf('function openKrata('));
  assert.ok(open.indexOf('showDrillGate(') > 0 && open.indexOf('showDrillGate(') < open.indexOf("ov.innerHTML="));
  const gate = readFileSync(new URL('../src/drill-gate.js', import.meta.url), 'utf8');
  for (const part of ["addEventListener('cancel'", 'e.target === gate', 'back.focus', 'showModal()']) assert.ok(gate.includes(part), part);
});
