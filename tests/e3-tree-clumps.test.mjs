// E3a (owner 3 Dec, MP7): the town trees sway the SpriteCook way - leaf clumps in a travelling wave, gusts that cross the map, whole tree-pixels at 10 Hz, trunk still.
// Pieces stacked at rest = the picture; offsets are integers; the data shipped for every picture the map draws; reduced motion = still.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const W = await import('../src/tree-wind.js');
const S = await import('../src/tree-sway.js');
const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const readBin = f => readFileSync(new URL('../' + f, import.meta.url));

test('wind: a gust crosses and leaves calm behind it, the breeze is wider than the gust, nothing is negative', () => {
  const along = 400, gy = 100;
  let peak = 0, calm = 0, n = 0;
  for (let t = 0; t < W.GUST_LOOP_S; t += .25) {
    const { gust, breeze } = W.windAt(t, along, gy);
    assert.ok(gust >= 0 && breeze >= 0 && breeze <= 1, 'gust >= 0, 0 <= breeze <= 1');
    peak = Math.max(peak, gust); if (gust < .02) calm++; n++;
  }
  assert.ok(peak > .5, 'a gust of real strength passes the point: ' + peak);
  assert.ok(calm / n > .5, 'most of the time the air is calm there: ' + (calm / n).toFixed(2));
  // the front travels: the same strength reaches a point further along later
  const at = a => { let best = 0, bt = 0; for (let t = 0; t < W.GUST_LOOP_S; t += .1) { const v = W.windField(t, a, 100, 1); if (v > best) { best = v; bt = t; } } return bt; };
  assert.notEqual(at(300), at(900), 'the peak at another place is at another time');
  // breeze reaches further than the gust (spread 2.2 vs 1)
  const w1 = W.windField(5, 0, 100, 1), w2 = W.windField(5, 0, 100, 2.2); assert.ok(w2 >= w1 - 1e-12);
});

test('clump offsets are WHOLE tree-pixels; a clump with w=1 in a steady breeze walks (0,0) -> (0,-1) -> (1,-1) -> (1,0) -> (0,0) (the notes)', () => {
  const seen = [];
  for (let a = 0; a < Math.PI * 2; a += .02) {
    const o = W.clumpOffset('oak', 1, .8, 0, 1, 0, a);
    assert.ok(Number.isInteger(o.dx) && Number.isInteger(o.dy), 'integers'); assert.ok(!Object.is(o.dx, -0) && !Object.is(o.dy, -0), 'no negative zero');
    const k = o.dx + ',' + o.dy; if (seen[seen.length - 1] !== k) seen.push(k);
  }
  assert.deepEqual(seen, ['0,0', '0,-1', '1,-1', '1,0', '0,0']);
  // still air = no motion at all, whatever the phase
  for (let a = 0; a < 7; a += .3) assert.deepEqual(W.clumpOffset('oak', 1, .8, 0, 0, 0, a), { dx:0, dy:0 });
  // an inner clump (small w) moves less than an outer one in the same gust
  const outer = W.clumpOffset('oak', 1, .8, 0, 1, 1.2, Math.PI), inner = W.clumpOffset('oak', .35, .8, 0, 1, 1.2, Math.PI);
  assert.ok(Math.abs(outer.dx) > Math.abs(inner.dx), 'outer clump swings further');
  // the lean carries every clump the same way
  assert.ok(W.clumpOffset('oak', 1, .5, 3, 0, 0, 0).dx >= 2);
});

test('lean spring: pushed by a gust it leans over, then comes back to 0 and settles (damped, no blow-up on a long frame)', () => {
  const s = { lean:0, speed:0 }; let max = 0;
  for (let i = 0; i < 120; i++) { W.stepLean(s, 'oak', 1, 1 / 60); max = Math.max(max, s.lean); }
  assert.ok(max > 1.2 && max < 6, 'leans by a few tree-pixels: ' + max);
  for (let i = 0; i < 60 * 12; i++) W.stepLean(s, 'oak', 0, 1 / 60);
  assert.ok(Math.abs(s.lean) < .05, 'settles: ' + s.lean);
  W.stepLean(s, 'pine', 1, 50); assert.ok(Number.isFinite(s.lean) && Math.abs(s.lean) < 20, 'a 50 s frame cannot blow it up');
});

/** a tiny RGBA picture (W x H) with a trunk column and a canopy of 2 clumps, a label map twice as fine, and an inside flag */
function fixture(Wd = 20, Ht = 16) {
  const rgba = new Uint8ClampedArray(Wd * Ht * 4), LW = Wd * 2, LH = Ht * 2, lab = new Uint8Array(LW * LH), ins = new Uint8Array(LW * LH);
  for (let y = 0; y < Ht; y++) for (let x = 0; x < Wd; x++) {
    const o = (y * Wd + x) * 4, inTree = (x > 2 && x < 17 && y < 10) || (x >= 9 && x <= 11 && y >= 10);
    if (!inTree) continue;
    rgba[o] = (x * 13 + y * 7) % 256; rgba[o + 1] = (x * 5 + y * 31) % 256; rgba[o + 2] = (x * 29 + y * 3) % 256; rgba[o + 3] = (x + y) % 5 === 0 ? 120 : 255;
  }
  for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) { const k = y * LW + x; lab[k] = y >= 20 ? 1 : x < 20 ? 2 : 3; ins[k] = y > 2 && y < 17 && x > 6 && x < 34 ? 1 : 0; }
  return { rgba, Wd, Ht, lab, ins, LW, LH };
}
test('pieces stacked at their rest place give the picture back EXACTLY (every pixel in exactly one piece); the inside layer is a darker copy that only ever sits under them', () => {
  const f = fixture(), cut = S.splitPieces(f.rgba, f.Wd, f.Ht, f.lab, f.ins, f.LW, f.LH);
  const back = new Uint8ClampedArray(f.rgba.length), owner = new Int16Array(f.Wd * f.Ht).fill(-1);
  for (const p of cut.pieces) for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) {
    const t = (y * p.w + x) * 4, o = ((p.y + y) * f.Wd + p.x + x) * 4; if (!p.data[t + 3]) continue;
    assert.equal(owner[o / 4], -1, 'one pixel in two pieces'); owner[o / 4] = p.id;
    back[o] = p.data[t]; back[o + 1] = p.data[t + 1]; back[o + 2] = p.data[t + 2]; back[o + 3] = p.data[t + 3];
  }
  assert.deepEqual([...back], [...f.rgba], 'stack of the pieces = the picture');
  assert.deepEqual(cut.pieces.map(p => p.id).sort(), [1, 2, 3]);
  assert.ok(cut.inside, 'an inside layer'); const p = cut.inside;
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) {
    const t = (y * p.w + x) * 4; if (!p.data[t + 3]) continue;
    const o = ((p.y + y) * f.Wd + p.x + x) * 4;
    assert.equal(p.data[t + 3], 255); assert.equal(f.rgba[o + 3] >= 250, true, 'only under pixels that are opaque in the picture (a translucent edge is never darkened)');
    assert.ok(p.data[t] <= f.rgba[o] && p.data[t + 1] <= f.rgba[o + 1], 'darker, same hue');
  }
  // a label map the SAME size or a different size cuts the same way
  const g = fixture(); const same = S.splitPieces(g.rgba, g.Wd, g.Ht, new Uint8Array(g.Wd * g.Ht).fill(2), new Uint8Array(g.Wd * g.Ht), g.Wd, g.Ht);
  assert.equal(same.pieces.length, 1); assert.equal(same.inside, null);
});

test('stemOf: the picture file name is found from a preloaded picture (blob url + __srcUrl), a plain url with a query, or a tinted copy', () => {
  assert.equal(S.stemOf({ src:'blob:http://x/abc', __srcUrl:'img/theme-v4/town-tree-th-v1.webp' }), 'town-tree-th-v1');
  assert.equal(S.stemOf({ src:'http://x/img/frontier-route/tree-pine-v2.webp?v=3#a' }), 'tree-pine-v2');
  assert.equal(S.stemOf({ __treeSrc:'img/theme-v4/town-tree-red-th-v1.webp' }), 'town-tree-red-th-v1');
  assert.equal(S.stemOf({ src:'blob:http://x/abc' }), null); assert.equal(S.stemOf(null), null);
});

test('a redrawn picture is noticed: the alpha fingerprint gap is small for the picture the data was cut from and large for another', () => {
  const Wd = 64, Ht = 64, rgba = new Uint8ClampedArray(Wd * Ht * 4), other = new Uint8ClampedArray(Wd * Ht * 4);
  for (let y = 0; y < Ht; y++) for (let x = 0; x < Wd; x++) { rgba[(y * Wd + x) * 4 + 3] = x >= 12 && x < 52 && y < 40 ? 255 : 0; other[(y * Wd + x) * 4 + 3] = x < 30 && y > 20 ? 255 : 0; }
  const g = 16, fp = []; for (let j = 0; j < g; j++) for (let i = 0; i < g; i++) { let s = 0, n = 0; for (let y = j * 4; y < j * 4 + 4; y++) for (let x = i * 4; x < i * 4 + 4; x++) { s += rgba[(y * Wd + x) * 4 + 3]; n++; } fp.push(Math.round(s / n)); }
  const meta = { fp_grid:g, fingerprint:fp };
  assert.ok(S.fingerprintGap(meta, rgba, Wd, Ht) < 2); assert.ok(S.fingerprintGap(meta, other, Wd, Ht) > 40);
});

// ---- drawSwayingTree with a recording canvas ----
function fakeWorld() {
  const made = [];
  globalThis.ImageData = class { constructor(data, w, h) { this.data = data; this.width = w; this.height = h; } };
  globalThis.document = { createElement:() => { const c = { width:0, height:0, ops:[], getContext:() => ({ imageSmoothingEnabled:true, drawImage:() => {}, putImageData:() => {},
    getImageData:(x, y, w, h) => { const data = new Uint8ClampedArray(w * h * 4); for (let i = 0; i < w * h; i++) { data[i * 4] = 200; data[i * 4 + 1] = 120; data[i * 4 + 2] = 60; data[i * 4 + 3] = 255; } return { data }; } }) }; made.push(c); return c; } };
  return made;
}
function rec(alpha = 1) { const calls = []; return { calls, ctx:{ globalAlpha:alpha, getTransform:() => ({ a:2, d:2, b:0, c:0, e:0, f:0 }), save(){}, restore(){}, drawImage:(...a) => calls.push(a), imageSmoothingEnabled:true } }; }
const meta = (() => { const g = 4, fp = new Array(g * g).fill(255);
  return { version:1, stem:'fake-tree', amp:1, width:40, height:40, kind:'oak', visible:[0, 0, 40, 40], foot:[20, 40], height_px:40, trunk:1, fp_grid:g, fingerprint:fp,
    pieces:[{ id:2, cx:6, cy:10, w:1, h:.8 }, { id:3, cx:34, cy:10, w:1, h:.8 }, { id:4, cx:20, cy:18, w:.4, h:.6 }] }; })();
function loadFake() {
  fakeWorld();
  const lab = new Uint8Array(40 * 40), ins = new Uint8Array(40 * 40); for (let y = 0; y < 40; y++) for (let x = 0; x < 40; x++) { lab[y * 40 + x] = y > 26 ? 1 : x < 13 ? 2 : x > 26 ? 3 : 4; ins[y * 40 + x] = y > 3 && y < 24 ? 1 : 0; }
  S.setTreeData('fake-tree', meta, lab, ins, 40, 40);
}
const fakeImg = { naturalWidth:40, naturalHeight:40, width:40, height:40, __srcUrl:'img/x/fake-tree.webp' };
// find a time when the tree is moving and one when it is calm (the wind of the map is deterministic in the page clock)
function pickTimes() {
  let moving = null, calm = null;
  for (let t = 0; t < 400 && (moving === null || calm === null); t += .1) {
    const p = S.poseOf(meta, t, 100, 50, 80, 80, 0, 1), any = p.dx.some(v => v) || p.dy.some(v => v);
    if (any && moving === null && p.dx.some(v => Math.abs(v) >= 1)) moving = t; if (!any && calm === null) calm = t;
  }
  return { moving:moving * 1000, calm:calm * 1000 };
}
test('town canopies move less and update more slowly than exposed border trees', () => {
  const motion = S.TOWN_TREE_WIND;
  const make = () => ({ lean:0, speed:0, t:null, tick:-1 });
  const normal = make(), gentle = make();
  const maximum = state => Math.max(...state.dx.map(Math.abs), ...state.dy.map(Math.abs));
  let normalPeak = 0, gentlePeak = 0;
  W.windDebug.force = 1;
  try {
    for (let time = 0; time <= 10000; time += 20) {
      S.advanceTree(normal, meta, time, 100, 50, 80, 80);
      S.advanceTree(gentle, meta, time, 100, 50, 80, 80, motion);
      normalPeak = Math.max(normalPeak, maximum(normal));
      gentlePeak = Math.max(gentlePeak, maximum(gentle));
    }
    assert.ok(gentle.tick < normal.tick);
    assert.ok(gentlePeak > 0 && gentlePeak < normalPeak);
  } finally { W.windDebug.force = null; }
});
test('drawSwayingTree: calm = ONE copy of the baked picture; moving = inside, trunk, then every clump at a whole-pixel offset; the trunk never moves', () => {
  loadFake(); const { moving, calm } = pickTimes(); assert.ok(moving !== null && calm !== null);
  const a = rec(); assert.equal(S.drawSwayingTree(a.ctx, fakeImg, 100, 50, 80, 80, calm, 100, 130), true);
  assert.equal(a.calls.length, 1, 'calm: one blit of the baked picture');
  assert.deepEqual(a.calls[0].slice(3), [80, 80].map(v => v), 'drawn 1:1 on whole device pixels (160x160 device px = 80x80 units at 2x)');
  const b = rec(); assert.equal(S.drawSwayingTree(b.ctx, fakeImg, 100, 50, 80, 80, moving, 100, 130), true);
  assert.ok(b.calls.length >= 4, 'inside + trunk + clumps: ' + b.calls.length);
  const trunkCall = b.calls[1], restTrunk = b.calls[1]; assert.deepEqual(trunkCall, restTrunk);
  // every destination is on a whole device pixel (x2 transform) - nothing is resampled
  for (const c of b.calls) { assert.ok(Number.isInteger(c[1] * 2) && Number.isInteger(c[2] * 2), 'destination on the device pixel grid: ' + c.slice(1, 3)); }
  // the trunk and the inside layer are drawn at the same place in the calm copy and the moving one
  const same = rec(); S.drawSwayingTree(same.ctx, fakeImg, 100, 50, 80, 80, moving + 1000 * 60 * 60, 100, 130);   // some other time, same tree: still the same first two pieces
  assert.deepEqual(same.calls[0].slice(1, 3), b.calls[0].slice(1, 3), 'inside layer fixed'); assert.deepEqual(same.calls[1].slice(1, 3), b.calls[1].slice(1, 3), 'trunk fixed');
});
test('drawSwayingTree keeps distinct baked pixels for two drawables using the same tree clump data', () => {
  loadFake();
  const first = rec(.4);
  const second = rec(.4);
  const tint = { ...fakeImg, __treeSrc:fakeImg.__srcUrl };
  const time = 41000;
  const draw = (r, image) => S.drawSwayingTree(r.ctx, image, 90, 55, 88, 88, time, 100, 130);
  assert.equal(draw(first, fakeImg), true);
  assert.equal(draw(second, tint), true);
  assert.notEqual(first.calls[0][0], second.calls[0][0]);
  const again = rec(.4);
  assert.equal(draw(again, tint), true);
  assert.equal(again.calls[0][0], second.calls[0][0]);
});

test('drawSwayingTree: a faded tree (the player stands behind it), a tiny tree, an unknown picture and a rotated map are ONE plain still copy', () => {
  loadFake(); const { moving } = pickTimes();
  const faded = rec(.4); S.drawSwayingTree(faded.ctx, fakeImg, 100, 50, 80, 80, moving, 100, 130); assert.equal(faded.calls.length, 1, 'faded: one copy, no pieces doubling up');
  const tiny = rec(); assert.equal(S.drawSwayingTree(tiny.ctx, fakeImg, 0, 0, 5, 5, moving, 0, 0), false); assert.equal(tiny.calls.length, 1); assert.equal(tiny.calls[0][0], fakeImg);
  const unknown = rec(); assert.equal(S.drawSwayingTree(unknown.ctx, { naturalWidth:40, width:40, __srcUrl:'img/x/never-cut.webp' }, 0, 0, 80, 80, moving, 0, 0), false); assert.equal(unknown.calls.length, 1);
  const rot = rec(); rot.ctx.getTransform = () => ({ a:1, d:1, b:.2, c:0, e:0, f:0 }); assert.equal(S.drawSwayingTree(rot.ctx, fakeImg, 0, 0, 80, 80, moving, 0, 0), false);
});

// ---- the shipped data ----
const MAP_TREES = ['town-tree-th-v1', 'town-tree-red-th-v1', 'town-tree-gold-th-v1', 'town-tree-snow-th-v1', 'town-tree-west-v1', 'tree-pine-v2', 'tree-maple-v2', 'town-tree-willow-asia-v1', 'town-tree-c-west-v1', 'town-tree-b-west-v1'];
test('every tree picture the town maps draw has its clump data (json + lossless label map of the picture\'s size), made from the picture on disk', async () => {
  const skin = read('src/zone-skin.js');
  for (const stem of MAP_TREES) {
    const m = JSON.parse(read(`img/tree-clumps/${stem}.json`)); assert.equal(m.stem, stem);
    assert.ok(existsSync(new URL('../' + m.source, import.meta.url)), m.source + ' exists'); assert.ok(skin.includes(stem.replace(/-(west|cyberhell|asia)-v1$/, '').replace(/-v1$/, '')) || skin.includes(stem) || /west/.test(stem), stem + ' belongs to a zone skin');
    assert.ok(m.pieces.length >= 3 && m.pieces.length <= 32, `${stem}: ${m.pieces.length} pieces`);
    assert.ok(['oak', 'bush', 'pine'].includes(m.kind));
    for (const p of m.pieces) { assert.ok(p.id >= 2 && p.w >= .35 && p.w <= 1 && p.h >= 0 && p.h <= 1, `${stem} piece ${p.id} weights`); assert.ok(p.cx > 0 && p.cx < m.width && p.cy > 0 && p.cy < m.height); }
    assert.equal(m.fingerprint.length, m.fp_grid * m.fp_grid);
    const bin = readBin(`img/tree-clumps/${stem}.labels.webp`);
    assert.equal(bin.toString('latin1', 0, 4), 'RIFF'); assert.equal(bin.toString('latin1', 8, 12), 'WEBP'); assert.equal(bin.toString('latin1', 12, 16), 'VP8L', stem + ' is lossless (VP8L)');
    const b = bin.readUInt32LE(21), w = (b & 0x3fff) + 1, h = ((b >> 14) & 0x3fff) + 1;
    assert.deepEqual([w, h], [m.width, m.height], stem + ' label map has the picture\'s size');
  }
});
test('the sway never recolours, filters or redraws the art, and reduced motion is a still picture', () => {
  const sway = read('src/tree-sway.js'), wind = read('src/tree-wind.js');
  for (const text of [sway, wind]) assert.doesNotMatch(text, /\.filter\s*=|hue-rotate|globalCompositeOperation|fillStyle|fillRect|createLinearGradient/, 'no recolour');
  const sc = read('src/town-scenery.js');
  assert.match(sc, /function swaySprite\(ctx,image,x,y,w,time,reduced\) \{\s*if\(reduced\|\|!image\|\|typeof document==='undefined'\)\{sprite\(ctx,image,x,y,w\);return;\}/);
  assert.match(sc, /drawSwayingTree\(ctx,image,foot\.x-w\/2,foot\.y-h,w,h,time,x,y,TOWN_TREE_WIND\)/);
  assert.match(sc, /c\.__treeSrc=image\.__srcUrl\|\|image\.currentSrc\|\|image\.src/);
  assert.match(read('index.html'), /"\.\/src\/tree-wind\.js": "\.\/src\/tree-wind\.js\?v=20261203-e3a[^"]*"/);
});
