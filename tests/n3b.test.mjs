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
