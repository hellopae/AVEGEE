// E6 (owner 3 Dec, "ต้นไม้ชายแดนให้ไหวด้วย"): the trees of border 1-2 (12 trees + 4 cliff maple masses + the bamboo grove) and border 2-3 (14 trees) sway like the town trees.
// Short checks: every file the layouts name exists (no 404), every swaying layer has its clump data, the bamboo switch, the world-unit -> artwork-unit scaling, reduced motion, the wind of a grove.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const exists = f => existsSync(new URL('../' + f, import.meta.url));
const { TREE_CLUMP_STEMS } = await import('../src/tree-clump-stems.js');
const { BORDER12_REDRAW, BORDER12_BAMBOO_SWAYS } = await import('../src/frontier-layout-th-asia.js');
const { BORDER23_LAYOUT } = await import('../src/frontier-layout-asia-west.js');
const W = await import('../src/tree-wind.js');
const S = await import('../src/tree-sway.js');
const sc12 = BORDER12_REDRAW.scenery, sc23 = BORDER23_LAYOUT.scenery;

test('border 1-2: 16 trees sway (the bamboo grove is a still picture since 3 Dec, 17 layers when its switch is on), each with clump data; the 10 cleared terrain squares are the -notrees ones; every file named exists', () => {
  const sway = sc12.layers.filter(l => l.sway);
  assert.equal(sway.length, BORDER12_BAMBOO_SWAYS ? 17 : 16, '12 trees + 4 masses (+ bamboo when its switch is on)');
  assert.equal(sc12.treeUnit, 3, 'border 1-2 is laid out in 1672-wide world units, 3 artwork px each');
  for (const l of sway) {
    assert.ok(TREE_CLUMP_STEMS.has(l.sway), l.sway + ' has clump data');
    const m = JSON.parse(read(`img/tree-clumps/${l.sway}.json`)); assert.ok(m.pieces.length >= 3, l.sway);
    assert.match(m.source, /zone1-2-v9\/tree-(\d\d|mass-\d\d)-only\.webp$/); assert.ok(l.src.endsWith(m.source.split('/').pop()), l.sway + ' reads its own picture');
    assert.ok(l.depth > l.y && l.depth <= l.y + l.h + 1, 'depth = the root, inside the frame: ' + l.sway);
  }
  const cleared = ['0-0', '0-1', '0-2', '1-0', '1-1', '1-2', '1-3', '2-0', '2-2', '2-3'];
  const terrain = sc12.tiles.filter(t => /terrain-/.test(t.src)); assert.equal(terrain.length, 12);
  for (const t of terrain) assert.equal(t.src.includes('-notrees'), cleared.includes(/terrain-(\d-\d)/.exec(t.src)[1]), t.src);
  for (const l of [...sc12.tiles, ...sc12.layers]) assert.ok(exists(l.src), l.src);
  assert.equal(BORDER12_BAMBOO_SWAYS, false, 'owner 3 Dec: the bamboo grove stays still');
});

test('border 1-2: the bamboo switch is one constant - off = the same picture, standing still (no sway key, so no clump data is asked for)', () => {
  const bamboo = sc12.layers.find(l => /tree-13-only/.test(l.src));
  assert.equal(bamboo.sway, BORDER12_BAMBOO_SWAYS ? 'border12-tree-13-only' : undefined, 'off = no sway key (owner 3 Dec)');
  assert.match(read('src/frontier-layout-th-asia.js'), /"sway":BORDER12_BAMBOO_SWAYS\?"border12-tree-13-only":undefined/);
  const m = JSON.parse(read('img/tree-clumps/border12-tree-13-only.json'));
  assert.equal(m.kind, 'bamboo'); assert.ok(m.slow > 1 && m.amp < 1 && m.jitter > 0 && m.res >= 2, 'a grove: slower, smaller, every clump on its own beat, finer steps');
  for (const n of ['01', '02', '03', '04']) assert.ok(JSON.parse(read(`img/tree-clumps/border12-tree-mass-${n}-only.json`)).amp < 1, 'a cliff maple mass sways less than a single tree');
});

test('border 2-3: 14 swaying trees on the README frames, clump data for each; the 8 cleared squares are -notrees; the old torch pieces stay static and the lower fir stands behind the rail', () => {
  const sway = sc23.layers.filter(l => l.sway);
  assert.equal(sway.length, 14);
  const READ = { '01':[724,72,319,373], '02':[2383,647,152,265], '03':[2488,621,102,144], '04':[1833,857,267,240], '05':[2101,1008,77,111], '06':[2358,1720,149,213], '07':[2502,1484,102,171],
    '08':[2607,1429,108,161], '09':[3199,1540,136,170], '10':[3463,1928,163,221], '11':[3949,2062,111,161], '12':[4491,2527,87,125], 'fir-bend':[2456,1397,42,68], 'fir-lower':[3609,2075,77,105] };
  for (const l of sway) {
    const id = /tree-(\d\d|fir-bend|fir-lower)-only/.exec(l.src)[1]; assert.deepEqual([l.x, l.y, l.w, l.h], READ[id], 'frame of 23-' + id);
    assert.equal(l.sway, `border23-tree-${id}-only`); assert.ok(TREE_CLUMP_STEMS.has(l.sway));
    assert.ok(l.depth > l.y && l.depth <= l.y + l.h + 2, 'depth = the root: ' + id);
  }
  const cleared = ['0-0', '0-1', '0-2', '1-1', '1-2', '2-1', '2-2', '2-3'];
  for (const t of sc23.tiles.filter(t => /terrain-/.test(t.src))) assert.equal(t.src.includes('-notrees'), cleared.includes(/terrain-(\d-\d)/.exec(t.src)[1]), t.src);
  const originalStatic = sc23.layers.filter(l => !l.sway && l.src.startsWith('img/frontier-route/zone2-3-v5/'));
  assert.deepEqual(originalStatic.map(l => l.src.split('/').pop()), ['stair-post.webp', 'snow-fir-bend.webp', 'snow-fir-lower.webp', 'fir-lower-rail-front.webp']);
  for (const t of sc23.tiles.filter(t => /fir-.*-backdrop/.test(t.src))) {
    const tree = sway.find(l => l.src.includes(t.src.split('/').pop().replace('-backdrop.webp', '-only.webp')));
    assert.deepEqual([t.x, t.y, t.w, t.h], [tree.x, tree.y, tree.w, tree.h]);
  }
  assert.ok(sc23.layers.find(l => l.src.endsWith('fir-lower-rail-front.webp')).depth > sway.find(l => l.sway.endsWith('fir-lower-only')).depth);
  for (const l of [...sc23.tiles, ...sc23.layers]) assert.ok(exists(l.src), l.src);
});

test('a plain old piece that held leaves is a -front piece (rail / roof pixels from the new terrain, the leaves cut out); none of the old tree-bearing files is named any more', () => {
  const plain = sc12.layers.filter(l => !l.sway), fronts = plain.filter(l => /zone1-2-v9\/.*-front\.webp$/.test(l.src));
  assert.equal(fronts.length, 7, 'newel, pool rail span, road rail, pool pavilion, pool road rail, east bridge pier, cave lintel');
  for (const f of fronts) assert.ok(!plain.some(l => l.src === f.src.replace('-front', '')), 'the original of ' + f.src + ' is not drawn too');
});

test('route-scenery: a layout with treeUnit gives its trees artwork-unit frames (the wind is tuned on the 5016 wide picture); no treeUnit = the layout units', async () => {
  const OldImage = globalThis.Image; globalThis.Image = class { decode() { return Promise.resolve(); } set src(v) { this._src = v; } get src() { return this._src; } };
  try {
    const R = await import('../src/route-scenery.js');
    const mk = unit => ({ size: [1672, 941], ...(unit ? { treeUnit: unit } : {}), tiles: [], layers: [{ src: 'img/x/tree-01-only.webp', x: 600, y: 136, w: 98, h: 71, depth: 205, sway: 'border12-tree-01-only' }] });
    const a = await R.loadRouteScenery(mk(3)); const t = a.foreground[0].tree;
    assert.deepEqual([t.x, t.y, t.w, t.h, t.mapW, t.mapH], [1800, 408, 294, 213, 5016, 2823]);
    assert.ok(Math.abs(a.foreground[0].x - 600 / 1672) < 1e-9, 'the walker layout fractions are unchanged');
    const b = await R.loadRouteScenery(mk(0)); assert.deepEqual([b.foreground[0].tree.mapW, b.foreground[0].tree.x], [1672, 600]);
  } finally { globalThis.Image = OldImage; }
});

test('reduced motion: the route view hands the reduced flag to the scenery, which then draws the plain picture and never calls the sway system', async () => {
  const view=read('src/dungeon-view.js');
  assert.match(view, /const sceneryFx=\{time:t,reduced:reduced\.matches\|\|!settledScale\}/);
  assert.match(view, /drawSceneryPiece\(ctx,a\.piece,mapRect,viewport,hero,sceneryFx\)/);
  const R = await import('../src/route-scenery.js'); const ops = [];
  const ctx = { globalAlpha: 1, save() {}, restore() {}, translate: (...a) => ops.push(['translate', ...a]), scale() {}, getTransform: () => ({ a: 1, d: 1, b: 0, c: 0, e: 0, f: 0 }), drawImage: (...a) => ops.push(['draw', ...a.slice(1)]) };
  const piece = { image: { naturalWidth: 590, width: 590, __treeSrc: 'border12-tree-01-only.webp' }, x: 1796 / 5016, y: 408 / 2823, w: 295 / 5016, h: 214 / 2823, depth: 616 / 2823, rootX: null, tree: { x: 1796, y: 408, w: 295, h: 214, mapW: 5016, mapH: 2823 } };
  S.swayStats.t = -1; R.drawSceneryPiece(ctx, piece, { x: 0, y: 0, w: 2508, h: 1411 }, { width: 1440, height: 900 }, null, { time: 5000, reduced: true });
  assert.equal(ops.some(o => o[0] === 'translate'), false); assert.equal(ops.filter(o => o[0] === 'draw').length, 1); assert.equal(S.swayStats.t, -1, 'the sway system was not called');
});

test('wind of a grove: bends from the root like a conifer, a slower wave and a beat of its own per clump; a tree without the new fields moves exactly as before', () => {
  assert.ok(W.KINDS.bamboo && W.KINDS.bamboo.period > W.KINDS.oak.period, 'a grove swings slower than a maple');
  assert.deepEqual(W.clumpOffset('oak', 1, .8, 0, 1, 1.2, Math.PI), W.clumpOffset('oak', 1, .8, 0, 1, 1.2, Math.PI, 1, 1), 'res 1 = the original whole tree-pixels');
  const half = W.clumpOffset('oak', 1, .8, 0, 1, 1.2, Math.PI, 1, 2); assert.equal(half.dx * 2, Math.round(half.dx * 2), 'res 2 = steps of half a tree-pixel');
  const top = W.clumpOffset('bamboo', .6, 1, 3, 0, 0, 0), foot = W.clumpOffset('bamboo', .6, .1, 3, 0, 0, 0); assert.ok(top.dx > foot.dx, 'the top leans further than the foot');
  const base = { kind: 'bamboo', width: 100, height: 100, visible: [0, 0, 100, 100], height_px: 100, pieces: [{ id: 2, cx: 30, cy: 20, w: 1, h: .8 }, { id: 3, cx: 30, cy: 20, w: 1, h: .8 }] };
  const same = S.poseOf(base, 3, 0, 0, 100, 100, 0, 1); assert.equal(same.dx[0], same.dx[1], 'no jitter: two equal clumps move alike');
  W.windDebug.force = 1;
  try {
    let apart = 0; for (let t = 0; t < 8; t += .1) { const p = S.poseOf({ ...base, jitter: 1.4, slow: 1.7, res: 2 }, t, 0, 0, 100, 100, 0, .5); if (p.dx[0] !== p.dx[1]) apart++; }
    assert.ok(apart > 10, 'with jitter every clump keeps its own beat (differs on ' + apart + ' of 80 poses)');
  } finally { W.windDebug.force = null; }
});

test('cache ids of the touched modules are bumped (e6) so a browser that cached the old layout / sway module fetches the new one', () => {
  const html = read('index.html');
  for (const m of ['route-scenery', 'tree-sway', 'tree-wind', 'tree-clump-stems', 'frontier-layout-th-asia', 'frontier-layout-asia-west']) assert.match(html, new RegExp(`"\\./src/${m}\\.js": "\\./src/${m}\\.js\\?v=[^"]*e6`), m);
  assert.equal([...html.matchAll(/"\.\/src\/dungeon-view\.js(?:\?v=l5)?": "[^"]*e6(?:-[a-z0-9]+)*"/g)].length, 2, 'both dungeon-view entries');
});
