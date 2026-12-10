// E5 (owner 3 Dec 08:40, "ต้นไม้ชายแดนให้ไหวด้วย"): the 12 firs of border 3-4 are sprites of their own that sway like the town trees; the old occluder rectangles no longer hold a tree;
// and tree-sway.js asks for NO clump file that does not exist (E3 left a 404 for town-landmark-west-v1.json).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';

const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const readBin = f => readFileSync(new URL('../' + f, import.meta.url));
const { TREE_CLUMP_STEMS } = await import('../src/tree-clump-stems.js');
const S = await import('../src/tree-sway.js');
const { BORDER34_LAYOUT } = await import('../src/frontier-layout-west-cyberhell.js');
const sc = BORDER34_LAYOUT.scenery, D = 'img/frontier-route/zone3-4-v3/';
const SWAY = sc.layers.filter(l => l.sway);

test('tree-clump-stems.js lists exactly the pictures that have data (json + label map) in img/tree-clumps - so no 404 is ever asked for', () => {
  const onDisk = readdirSync(new URL('../img/tree-clumps/', import.meta.url)).filter(n => n.endsWith('.json')).map(n => n.slice(0, -5)).sort();
  assert.deepEqual([...TREE_CLUMP_STEMS].sort(), onDisk, 'run scripts/art/split-tree-clumps.py --index');
  for (const s of onDisk) assert.ok(existsSync(new URL(`../img/tree-clumps/${s}.labels.webp`, import.meta.url)), s + ' has its label map');
});

test('a picture without data (the landmark that 404ed in E3, a new tree) stands still and asks for NO file', () => {
  const asked = []; const oldFetch = globalThis.fetch; globalThis.fetch = u => { asked.push(String(u)); return Promise.reject(new Error('404')); };
  const oldImage = globalThis.Image, oldDoc = globalThis.document; globalThis.Image = class {}; globalThis.document = { createElement: () => ({ getContext: () => ({}) }) };
  try {
    const calls = [];
    const ctx = { globalAlpha: 1, getTransform: () => ({ a: 2, d: 2, b: 0, c: 0, e: 0, f: 0 }), save() {}, restore() {}, drawImage: (...a) => calls.push(a) };
    for (const stem of ['town-landmark-west-v1', 'town-tree-cyberhell-v1', 'some-new-tree']) {
      const img = { naturalWidth: 40, width: 40, __srcUrl: `img/x/${stem}.webp` };
      assert.equal(S.drawSwayingTree(ctx, img, 0, 0, 80, 80, 1000, 0, 0), false, stem + ' is one plain copy');
      assert.equal(S.treeDataState(stem), 'off');
    }
    assert.equal(calls.length, 3); assert.deepEqual(asked, [], 'no request for a clump file that does not exist');
  } finally { globalThis.fetch = oldFetch; globalThis.Image = oldImage; globalThis.document = oldDoc; }
});

test('border 3-4: 12 swaying tree layers, each with clump data from the picture on disk, each placed on the README frame; the terrain tiles of the 6 cleared squares are the -notrees ones', () => {
  assert.equal(SWAY.length, 12);
  const READ = { 3:[2419,1087,121,173], 6:[1701,1157,127,179], 8:[913,416,114,162], 11:[2752,706,130,187], 12:[2596,953,202,218], 13:[1715,854,136,194], 14:[2603,716,124,176], 15:[1115,516,129,183], 19:[1544,796,115,162], 25:[801,674,130,185], 27:[1090,842,112,173], 28:[1214,850,113,177] };
  for (const l of SWAY) {
    const n = Number(/tree-(\d+)-only/.exec(l.src)[1]); assert.deepEqual([l.x, l.y, l.w, l.h], READ[n], 'frame of tree ' + n);
    assert.equal(l.sway, `border34-tree-${n}-only`); assert.ok(TREE_CLUMP_STEMS.has(l.sway), l.sway + ' has data');
    const m = JSON.parse(read(`img/tree-clumps/${l.sway}.json`)); assert.equal(m.source, D + `tree-${n}-only.webp`); assert.ok(m.pieces.length >= 3);
    const bin = readBin(m.source); assert.equal(bin.toString('latin1', 0, 4), 'RIFF'); assert.equal(bin.toString('latin1', 8, 12), 'WEBP');
    assert.ok(l.depth > l.y && l.depth <= l.y + l.h + 2, 'depth = the root, inside the frame: ' + n);
  }
  const cleared = ['0-0', '0-1', '0-2', '1-0', '1-1', '1-2'];
  for (const t of sc.tiles) { const k = /terrain-(\d-\d)/.exec(t.src)[1]; assert.equal(t.src.includes('-notrees'), cleared.includes(k), t.src); assert.ok(existsSync(new URL('../' + t.src, import.meta.url)), t.src); }
});

test('no layer still carries a tree that is also a sprite: the 13 old rectangles are rebuilt as -front pieces (rails, torches, rock stay in front of the walker); every file exists', () => {
  const plain = sc.layers.filter(l => !l.sway && /tree-\d+-front\.webp$/.test(l.src));
  assert.equal(plain.length, 13, 'tree 3 6 8 11 12 13 14 15 19 24 25 27 28');
  for (const l of plain) { assert.match(l.src, /tree-\d+-front\.webp$/, 'old tree-N.webp is not used any more: ' + l.src); assert.ok(existsSync(new URL('../' + l.src, import.meta.url))); }
  assert.ok(sc.layers.every(l => !/tree-\d+\.webp$/.test(l.src)), 'removed combined tree sprites are never used');
  for (const l of sc.layers) assert.ok(existsSync(new URL('../' + l.src, import.meta.url)), l.src);
});

test('route-scenery: a tree layer is drawn through drawSwayingTree in the map\'s own units unless motion is reduced; other layers are untouched', async () => {
  const R = await import('../src/route-scenery.js');
  const ops = [];
  const ctx = { globalAlpha: 1, save() { ops.push('save'); }, restore() { ops.push('restore'); }, translate: (...a) => ops.push(['translate', ...a]), scale: (...a) => ops.push(['scale', ...a]),
    getTransform: () => ({ a: 1, d: 1, b: 0, c: 0, e: 0, f: 0 }), drawImage: (...a) => ops.push(['draw', ...a.slice(1)]) };
  const image = { naturalWidth: 226, width: 226, __treeSrc: 'border34-tree-3-only.webp' };
  const piece = { image, x: 2419 / 5016, y: 1087 / 2823, w: 121 / 5016, h: 173 / 2823, depth: 1259 / 2823, rootX: null, tree: { x: 2419, y: 1087, w: 121, h: 173, mapW: 5016, mapH: 2823 } };
  const map = { x: -100, y: -50, w: 5016 * .5, h: 2823 * .5 }, view = { width: 1440, height: 900 };
  R.drawSceneryPiece(ctx, piece, map, view, null, { time: 5000, reduced: true });
  assert.equal(ops.some(o => o[0] === 'translate'), false, 'reduced motion: the plain picture, no sway transform');
  assert.equal(ops.filter(o => o[0] === 'draw').length, 1);
  ops.length = 0; R.drawSceneryPiece(ctx, piece, map, view, null, null);
  assert.equal(ops.some(o => o[0] === 'translate'), false, 'no fx: plain');
  ops.length = 0; R.drawSceneryPiece(ctx, piece, map, view, null, { time: 5000, reduced: false });
  assert.deepEqual(ops.slice(0, 3), ['save', ['translate', -100, -50], ['scale', .5, .5]], 'drawn in map units');
  assert.equal(ops.at(-1), 'restore');
  assert.ok(ops.some(o => o[0] === 'draw' && o[1] === 2419 && o[2] === 1087 && o[3] === 121 && o[4] === 173), 'the tree on its frame (a plain copy while the clump data of a test image is not loaded)');
});

test('the view hands the scenery its clock and the reduced-motion flag; cache ids of the touched modules are bumped', () => {
  const view=read('src/dungeon-view.js');
  assert.match(view, /const sceneryFx=\{time:t,reduced:reduced\.matches\|\|!settledScale\}/);
  assert.match(view, /drawSceneryPiece\(ctx,a\.piece,mapRect,viewport,hero,sceneryFx\)/);
  const html = read('index.html');
  for (const m of ['route-scenery', 'tree-sway', 'dungeon-view', 'frontier-layout-west-cyberhell', 'tree-clump-stems']) assert.match(html, new RegExp(`"\\./src/${m}\\.js": "\\./src/${m}\\.js\\?v=[^"]*e[56]`), m);
  assert.equal([...html.matchAll(/"\.\/src\/dungeon-view\.js(?:\?v=l5)?": "[^"]*e[56](?:-[a-z0-9]+)*"/g)].length, 2, 'both dungeon-view entries');
});
