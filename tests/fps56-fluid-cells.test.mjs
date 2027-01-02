// FPS56: the drawn fluid layers only fill, mask and copy the cells that can show something.
import test from 'node:test';
import assert from 'node:assert/strict';
import { inkTable, inked, cellRuns, worthCutting, cutEdge, drawRuns } from '../src/fluid-ink.js';

const rgba = (w, h, points, channel) => { const d = new Uint8ClampedArray(w * h * 4); for (const [x, y] of points) d[(y * w + x) * 4 + channel] = 1; return d; };

test('a single faint texel is never reported as empty, in the asked channel only', () => {
  const map = inkTable(rgba(40, 24, [[17, 9]], 2), 40, 24, 2);
  assert.equal(inked(map, 17, 9, 17.5, 9.5), true);
  assert.equal(inked(map, 0, 0, 40, 24), true);
  assert.equal(inked(map, 32, 16, 40, 24), false);
  assert.equal(inked(map, -20, -20, -1, -1), false);
  assert.equal(inkTable(rgba(40, 24, [[17, 9]], 2), 40, 24, 3), null, 'nothing read = unknown, the caller draws everything');
});

test('cell runs never overlap and cover exactly the wanted cells', () => {
  const want = (x, y) => (x < 128 && y < 128) || (x >= 192 && y >= 64 && y < 192);
  const runs = cellRuns(300, 200, 64, (x0, y0) => want(x0, y0));
  const hits = new Uint8Array(300 * 200);
  for (const [x, y, w, h] of runs) for (let v = y; v < y + h; v++) for (let u = x; u < x + w; u++) hits[v * 300 + u]++;
  for (let v = 0; v < 200; v++) for (let u = 0; u < 300; u++)
    assert.equal(hits[v * 300 + u], want(u - u % 64, v - v % 64) ? 1 : 0, u + ',' + v);
  assert.ok(runs.length <= 3, 'equal rows are joined');
  assert.deepEqual(cellRuns(100, 100, 64, () => false), []);
});

test('a layer that is nearly all liquid is drawn in one piece', () => {
  assert.deepEqual(worthCutting([[0, 0, 100, 90]], 100, 100), [[0, 0, 100, 100]]);
  assert.deepEqual(worthCutting([[0, 0, 100, 40]], 100, 100), [[0, 0, 100, 40]]);
});

test('neighbouring runs share one destination edge at any scale', () => {
  for (const [full, at, size] of [[300, 12.4, 517], [1000, -3.7, 1999.5], [64, 0, 64]]) {
    for (let u = 64; u < full; u += 64) assert.equal(cutEdge(u, full, at, size), Math.round(at + u * size / full));
    assert.ok(cutEdge(0, full, at, size) < at);
    assert.ok(cutEdge(full, full, at, size) > at + size);
  }
});

test('drawRuns clips once per run and not at all for the whole layer', () => {
  const calls = [];
  const ctx = { save() {}, restore() {}, beginPath() {}, clip() { calls.push('clip'); }, rect(...r) { calls.push(r); } };
  drawRuns(ctx, [[0, 0, 100, 100]], 100, 100, 5, 5, 200, 200, () => calls.push('draw'));
  assert.deepEqual(calls, ['draw']);
  calls.length = 0;
  drawRuns(ctx, [[0, 0, 64, 64], [64, 64, 36, 36]], 100, 100, 0, 0, 200, 200, () => calls.push('draw'));
  assert.deepEqual(calls.filter(c => c === 'draw').length, 2);
  assert.deepEqual(calls[0], [-1, -1, 129, 129]);
  assert.deepEqual(calls[3], [128, 128, 73, 73]);
});
