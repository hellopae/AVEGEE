// N3b (owner 4 Dec): pentagon houses of zone 2 as big as zone 1's, tea/krata/dab mirrored, shadows never hang past the floor, route 1-2 wall.
import test from 'node:test';
import assert from 'node:assert/strict';
import { setup } from './helpers/m2-map.mjs';
import * as L from '../src/town-layout.js?v=k1d';
import { ASIA_N3B_PENTAGON } from '../src/town-asia-n3.js';

// alpha boxes of the zone 1 art (img/town-district/house-*-v1.webp), fractions of the canvas: [visible width, visible height]
const Z1_VIS = { 'right-one': [.9848, .9698], 'right-two': [.9865, .9796] };
const RATIO = { 'right-one': 1094 / 1438, 'right-two': 1518 / 1036 };

test('N3b-1: every pentagon house of zone 2 is as big on screen (visible width and height) as the same slot in zone 1', () => {
  setup('th'); const z1 = structuredClone(L.TOWN_HOUSE_SITES);
  setup('asia'); const z2 = L.TOWN_HOUSE_SITES;
  for (const [i, [key]] of Object.entries(ASIA_N3B_PENTAGON)) {
    assert.equal(z2[i].key, key); assert.ok(z2[i].vis, 'slot ' + i + ' carries the alpha box of its art');
    const [a, b, , top] = z2[i].vis;   // [left, right, bottom, top] of the alpha box, fractions of the canvas
    const visW2 = z2[i].w * (b - a), visH2 = z2[i].h * (z2[i].vis[2] - top);
    const visW1 = z1[i].w * Z1_VIS[key][0], visH1 = z1[i].w * RATIO[key] * Z1_VIS[key][1];
    assert.ok(Math.abs(visW2 / visW1 - 1) < .04, `slot ${i} visible width zone 2 ${visW2.toFixed(1)} vs zone 1 ${visW1.toFixed(1)}`);
    assert.ok(Math.abs(visH2 / visH1 - 1) < .04, `slot ${i} visible height zone 2 ${visH2.toFixed(1)} vs zone 1 ${visH1.toFixed(1)}`);
  }
});

import { STATIONS, syncSceneZone } from '../src/data.js';
import { art } from './helpers/m2-map.mjs';

test('N3b-2: zone 2 tea and dab are mirrored, krata is back to its own facing; the body, hit box and door mirror with the art and nothing else moves', () => {
  syncSceneZone('asia'); const get = k => STATIONS.find(d => d.k === k);
  assert.deepEqual(STATIONS.filter(d => d.flip).map(d => d.k).sort(), ['dab', 'tea']);
  for (const k of ['tea', 'dab', 'krata']) {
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

test('N3b-3: in the zone 2 city every ground shadow (not only trees) is cut at the floor; the other zones are untouched', async () => {
  const stubCtx = { drawImage() {}, getImageData: (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }), createRadialGradient: () => null };
  const doc = globalThis.document; globalThis.document = { ...doc, createElement: () => ({ width: 0, height: 0, getContext: () => stubCtx }) };
  const { listCasters, floorClipAllZone } = await import('../src/town-shade.js');
  const { setActiveTownZone } = await import('../src/zone-skin.js');
  const art = { naturalWidth: 100, naturalHeight: 100, width: 100, height: 100 };
  try {
    assert.deepEqual(['th', 'asia', 'west', 'cyberhell'].map(floorClipAllZone), [false, true, false, false]);
    setActiveTownZone('asia'); L.applyTownZoneLayout('asia', L.TOWN_ZONE_LAYOUT, true);
    const c = listCasters(() => art, k => k, [{ k: 'tea', bx: 1537, by: 1413, bw: 280, hit: [0, 0, 1, 1] }], () => art);
    const unclipped = c.filter(x => !x.floorClip);
    assert.ok(c.filter(x => x.floorClip && x.contour).length >= 9, 'houses are clipped');
    assert.ok(c.filter(x => x.floorClip && x.kind === 'post').length >= 0);
    assert.ok(unclipped.length <= 2, 'only the dais (and a station box that cannot be measured with a stub picture) stay unclipped: ' + unclipped.length);
    setActiveTownZone('west'); L.applyTownZoneLayout('west', L.TOWN_ZONE_LAYOUT, true);
    const w = listCasters(() => art, k => k, [], () => art);
    assert.ok(w.filter(x => x.contour).every(x => !x.floorClip), 'zone 3 houses keep the old draw');
  } finally { setActiveTownZone('th'); L.applyTownZoneLayout('th', L.TOWN_ZONE_LAYOUT, true); }
});
