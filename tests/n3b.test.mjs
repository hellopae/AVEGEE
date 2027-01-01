// N3b: zone 2 houses and stations, clipped shadows and route 1-2 wall.
import test from 'node:test';
import assert from 'node:assert/strict';
import { setup } from './helpers/m2-map.mjs';
import * as L from '../src/town-layout.js?v=k1d';
import { ASIA_N3B_PENTAGON } from '../src/town-asia-n3.js';

// alpha boxes of the zone 1 art (img/town-district/house-*-v1.webp), fractions of the canvas: [visible width, visible height]
const Z1_VIS = { 'right-one': [.9848, .9698], 'right-two': [.9865, .9796] };
const RATIO = { 'right-one': 1094 / 1438, 'right-two': 1518 / 1036 };

test('N3b-1: zone 2 pentagon houses match zone 1 except for enlarged slot 7', () => {
  setup('th'); const z1 = structuredClone(L.TOWN_HOUSE_SITES);
  setup('asia'); const z2 = L.TOWN_HOUSE_SITES;
  for (const [i, [key]] of Object.entries(ASIA_N3B_PENTAGON)) {
    assert.equal(z2[i].key, key); assert.ok(z2[i].vis, 'slot ' + i + ' carries the alpha box of its art');
    const [a, b, , top] = z2[i].vis;   // [left, right, bottom, top] of the alpha box, fractions of the canvas
    const visW2 = z2[i].w * (b - a), visH2 = z2[i].h * (z2[i].vis[2] - top);
    const visW1 = z1[i].w * Z1_VIS[key][0], visH1 = z1[i].w * RATIO[key] * Z1_VIS[key][1];
    // e17 รอบ 2: ขยายบ้านช่อง 7 จากกรอบเดิม 170.5 เป็น 229 ทั้งสองแกนตามสัดส่วน
    const scale = i === '7' ? 229 / 170.5 : 1;
    assert.ok(Math.abs(visW2 / visW1 - scale) < .04, `slot ${i} visible width zone 2 ${visW2.toFixed(1)} vs zone 1 ${visW1.toFixed(1)}`);
    assert.ok(Math.abs(visH2 / visH1 - scale) < .04, `slot ${i} visible height zone 2 ${visH2.toFixed(1)} vs zone 1 ${visH1.toFixed(1)}`);
  }
});

import { STATIONS, syncSceneZone } from '../src/data.js';
import { art } from './helpers/m2-map.mjs';

test('N3b-2: zone 2 mirrors tea, dab, lokan and tarang and keeps krata facing as drawn', () => {
  syncSceneZone('asia'); const get = k => STATIONS.find(d => d.k === k);
  // e2, e14 รอบ 2: ตรวจกรอบอาคารของ lokan และ tarang ด้วย
  assert.deepEqual(STATIONS.filter(d => d.flip).map(d => d.k).sort(), ['dab', 'lokan', 'tarang', 'tea']);
  for (const k of ['tea', 'dab', 'lokan', 'tarang', 'krata']) {
    const d = get(k), plain = { ...d, flip: false }, mir = { ...d, flip: true };
    const a = art.footOf(plain), b = art.footOf(mir);
    assert.ok(a && b, k + ': both bodies measured from the art');
    // the same body, seen in a mirror whose axis is the foot x (bx): left edge <-> right edge
    const cx = (a[0] + a[2]) / 2, cm = (b[0] + b[2]) / 2;
    assert.ok(Math.abs((cx - d.bx) + (cm - d.bx)) <= 6, `${k}: body centre mirrors about the foot (${(cx - d.bx).toFixed(1)} vs ${(cm - d.bx).toFixed(1)})`);
    assert.ok(Math.abs((a[2] - a[0]) - (b[2] - b[0])) <= 3 && Math.abs(a[3] - b[3]) <= 3, k + ': same size and same ground line');
    assert.equal(get(k).flip, k !== 'krata');
  }
  // the door / sign point and the click box stay where the layout put them (they sit on the foot axis)
  syncSceneZone('th'); const th = Object.fromEntries(STATIONS.map(d => [d.k, [d.x, d.y, ...d.hit]])); syncSceneZone('asia');
  assert.equal(get('tea').flip, true);
  syncSceneZone('th'); assert.deepEqual(Object.fromEntries(STATIONS.map(d => [d.k, [d.x, d.y, ...d.hit]])), th, 'a round trip restores zone 1');
});

test('N3b/N3c: the Eastern and Western cities clip prop and building shadows to the floor', async () => {
  const stubCtx = { clearRect() {}, drawImage() {}, getImageData: (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }), createRadialGradient: () => null };
  const doc = globalThis.document; globalThis.document = { ...doc, createElement: () => ({ width: 0, height: 0, getContext: () => stubCtx }) };
  const { listCasters, floorClipAllZone } = await import('../src/town-shade.js');
  const { setActiveTownZone } = await import('../src/zone-skin.js');
  const art = { naturalWidth: 100, naturalHeight: 100, width: 100, height: 100 };
  try {
    assert.deepEqual(['th', 'asia', 'west', 'cyberhell'].map(floorClipAllZone), [false, true, true, false]);
    for (const zone of ['asia', 'west']) {
      setActiveTownZone(zone); L.applyTownZoneLayout(zone, L.TOWN_ZONE_LAYOUT, true);
      const casters = listCasters(() => art, k => k, [{ k: 'tea', bx: 1537, by: 1413, bw: 280, hit: [0, 0, 1, 1] }], () => art);
      const buildings = casters.filter(c => c.contour);
      assert.ok(buildings.length > 0 && buildings.every(c => c.floorClip), zone + ': houses and station shadows are clipped');
      assert.ok(casters.filter(c => !c.floorClip).length <= 2, zone + ': the dais stays unclipped');
    }
  } finally {
    setActiveTownZone('th'); L.applyTownZoneLayout('th', L.TOWN_ZONE_LAYOUT, true);
    globalThis.document = doc;
  }
});

import { BORDER12_REDRAW } from '../src/frontier-layout-th-asia.js';
import { BORDER12_WALL_BANDS, withWallBands } from '../src/border12-wall-bands.js';
import { ROUTE_GEOMETRY } from '../src/route-geometry.js';
const decode = ({ cols, rows, runs }) => { const c = new Uint8Array(cols * rows); let at = 0, on = 0; for (const n of runs) { if (on) c.fill(1, at, at + n); at += n; on ^= 1; } return c; };

test('N3b-4: border 1-2, long wall north of the garden plot - the floor reaches the wall\'s base (not its top), only there, and the wall layer that draws over Yama is the one that exists', () => {
  const owner = BORDER12_REDRAW.walkMask, mine = ROUTE_GEOMETRY['th:asia'].walkMask, a = decode(owner), b = decode(mine);
  assert.deepEqual([mine.cols, mine.rows], [1672, 941]);
  let added = 0, lost = 0;
  for (let i = 0; i < a.length; i++) { if (!a[i] && b[i]) added++; if (a[i] && !b[i]) lost++; }
  assert.equal(lost, 0, 'nothing the owner opened is closed');
  assert.equal(added, BORDER12_WALL_BANDS.reduce((s, [, y0, y1]) => s + y1 - y0, 0), 'exactly the bands are added');
  assert.ok(added > 1500 && added < 4000, 'a thin strip along the wall (' + added + ' cells)');
  for (const [x, y0, y1] of BORDER12_WALL_BANDS) {
    assert.ok(x >= 490 && x <= 905 && y1 - y0 <= 26, 'band inside the wall layer: ' + [x, y0, y1]);
    assert.equal(a[(y0 - 1) * 1672 + x], 1, 'the band starts right under the plaza floor, column ' + x);
    assert.equal(b[(y0) * 1672 + x], 1); assert.equal(b[y1 * 1672 + x], 0, 'and stops above the cliff / garden below, column ' + x);
  }
  // the pure function: nothing to add = the same cells
  assert.deepEqual(decode(withWallBands(owner, [])), a);
  // the layer that hides his lower body is a real foreground piece with a depth below the base of every band
  const wall = BORDER12_REDRAW.scenery.layers.find(l => l.src.endsWith('pool-road-rail-front.webp'));
  assert.ok(wall && wall.depth >= Math.max(...BORDER12_WALL_BANDS.map(b => b[2])), 'Yama (y < depth) is drawn behind the wall picture at every band row');
});

test('N3b/FN1: slanted rails of border 1-2 carry a depth per strip measured from their own pictures', () => {
  const layers = BORDER12_REDRAW.scenery.layers, striped = layers.filter(l => l.stripDepth);
  assert.deepEqual(striped.map(l => l.src.split('/').pop()).sort(), [
    'bridge-near-rail.webp', 'jade-bridge-near-rail.webp', 'landing-near-rail.webp',
    'pool-rail-west-span-front.webp', 'pool-road-rail-front.webp', 'th-road-near-rail-front.webp',
    'western-terrace-end-rail.webp',
  ]);
  for (const l of striped) {
    const { unit, depths } = l.stripDepth;
    assert.equal(depths.length, Math.ceil(l.w / unit), l.src + ': one depth per strip, strips cover the picture');
    assert.ok(depths.every(d => d >= l.y && d <= l.y + l.h), l.src + ': every strip depth lies inside the picture');
    assert.ok(Math.max(...depths) - Math.min(...depths) > 10, l.src + ': it really is slanted');
  }
  const src = readFileSync(new URL('../src/route-scenery.js', import.meta.url), 'utf8');
  assert.match(src, /piece\.stripDepth\?stripPiece\(/); assert.match(src, /foreground:foreground\.flat\(\)/);
});
import { readFileSync } from 'node:fs';

test('N3b-1b: visible centres follow the owner frames, including the new position and facing of slot 7', () => {
  setup('asia'); const h = L.TOWN_HOUSE_SITES;
  const vc = i => { const [a, b] = h[i].flip ? [1 - h[i].vis[1], 1 - h[i].vis[0]] : h[i].vis; return h[i].x - h[i].w / 2 + (a + b) / 2 * h[i].w; };
  assert.ok(Math.abs(vc(9) - 672.46) < 1.5, 'slot 9 stays in the owner\'s frame: ' + vc(9));
  assert.ok(Math.abs(vc(6) - 1558) < 1.5, 'slot 6: ' + vc(6));
  assert.ok(Math.abs(vc(4) - 2239) < 1.5, 'slot 4 = zone 1 x: ' + vc(4));
  // e17 รอบ 2: หมุนและขยายอาคารช่อง 7 จุดกึ่งกลางภาพอยู่ซ้ายของฐาน
  assert.deepEqual([h[7].x, h[7].y, h[7].w, h[7].flip], [2331, 1588, 229, false]);
  assert.ok(Math.abs(vc(7) - 2285) < 1.5, 'slot 7: ' + vc(7));
  assert.ok(L.TOWN_HOUSES[4][2] < 2330, 'slot 4 body ends before the bridge D landing (x 2337): ' + L.TOWN_HOUSES[4][2]);
});
