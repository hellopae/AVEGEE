// E8-2: Nira's 8-frame rig walk in all four regions (th, asia, west, cyberhell); cyberhell's sheet is drawn facing right, the others face left.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
const loaded = [];
globalThis.Image = class { constructor() { this.complete = true; this.naturalWidth = 1600; } set src(v) { this._s = v; loaded.push(v); } get src() { return this._s; } };
const {NIRA_RIG_WALK} = await import('../src/nira-rig-assets.js');
const {drawNiraRigWalk, niraRigFrame, niraRigRegion, niraRigSign} = await import('../src/nira-rig-walk.js');
const REGIONS = ['th', 'asia', 'west', 'cyberhell'];
const rec = () => { const calls = []; return {calls, ctx: new Proxy({}, {get: (o, k) => k in o ? o[k] : (...a) => calls.push([k, ...a]), set: (o, k, v) => (o[k] = v, true)})}; };

test('E8-2 every region embeds its hybrid rig JSON: 8 frames each way, the atlas file exists', () => {
  for (const r of REGIONS) {
    const json = JSON.parse(readFileSync(`img/nira-rig-v1/${r}/nira-${r}-hybrid.json`, 'utf8')), w = NIRA_RIG_WALK[r];
    assert.equal(w.src, json.src); assert.ok(existsSync(w.src), r + ' atlas');
    assert.deepEqual(w.clips['walk-left'], json.clips['walk-left']); assert.deepEqual(w.clips['walk-right'], json.clips['walk-right']);
    assert.equal(w.clips['walk-left'].length, 8); assert.equal(w.clips['walk-right'].length, 8); assert.ok(niraRigRegion(r));
  }
  assert.equal(niraRigRegion('hell'), false); assert.equal(niraRigRegion(undefined), false);
});
test('E8-2 the generated module is up to date with the JSON (scripts/gen-nira-rig-assets.mjs)', () => {
  const src = readFileSync('src/nira-rig-assets.js', 'utf8');
  for (const r of REGIONS) assert.ok(src.includes(`NIRA_${r.toUpperCase()}_WALK`));
});
test('E8-2 direction: th / asia / west sheets face left, cyberhell faces right - the mirror flips for the other way only', () => {
  assert.deepEqual(REGIONS.map(r => NIRA_RIG_WALK[r].rightFacing), [false, false, false, true]);
  for (const r of ['th', 'asia', 'west']) { assert.equal(niraRigSign(r, -1), 1, r + ' walking left = native'); assert.equal(niraRigSign(r, 1), -1, r + ' walking right = mirrored'); }
  assert.equal(niraRigSign('cyberhell', 1), 1, 'cyberhell walking right = native'); assert.equal(niraRigSign('cyberhell', -1), -1, 'cyberhell walking left = mirrored');
});
test('E8-2 each region draws its own atlas at the foot point, scaled by h, with the right mirror, 7 units per frame', () => {
  for (const r of REGIONS) {
    for (const face of [1, -1]) {
      const c = rec(); assert.equal(drawNiraRigWalk(c.ctx, 100, 200, 50, 0, face, r), true);
      assert.deepEqual(c.calls.find(x => x[0] === 'translate').slice(1), [100, 200]);
      assert.deepEqual(c.calls.find(x => x[0] === 'scale').slice(1), [niraRigSign(r, face) * 50, 50], `${r} face ${face}`);
      assert.ok(c.calls.filter(x => x[0] === 'drawImage').length >= 2);
    }
    const a = rec(), b = rec(); drawNiraRigWalk(a.ctx, 0, 0, 50, 0, 1, r); drawNiraRigWalk(b.ctx, 0, 0, 50, 7, 1, r); assert.notDeepEqual(a.calls, b.calls, r + ' next frame after 7 units');
    const c0 = rec(), c8 = rec(); drawNiraRigWalk(c0.ctx, 0, 0, 50, 0, 1, r); drawNiraRigWalk(c8.ctx, 0, 0, 50, 56, 1, r); assert.deepEqual(c0.calls, c8.calls, r + ' cycle = 56 units');
  }
  for (const r of REGIONS) assert.ok(loaded.includes(NIRA_RIG_WALK[r].src + '?v=dr1b1-rigs'), r + ' versioned atlas requested');
  assert.equal(niraRigFrame(55.9), 7); assert.equal(niraRigFrame(56), 0);
});
test('E8-2 standing <-> walking: every frame of every region stands on the foot line (y = 0) and is as tall as the standing rig', () => {
  for (const r of REGIONS) {
    const clips = JSON.parse(readFileSync(`img/nira-rig-v1/${r}/nira-${r}-hybrid.json`, 'utf8')).clips;
    const ext = f => ({bottom: Math.max(...f.map(p => p[5] + p[7] + (p[9] || 0))), top: Math.min(...f.map(p => p[5] + (p[9] || 0)))});
    const idle = clips.idle.map(ext), walk = clips['walk-left'].map(ext);
    for (const w of walk) { assert.ok(Math.abs(w.bottom) < .012, `${r} foot ${w.bottom}`); assert.ok(Math.abs(w.top + 1) < .02, `${r} top ${w.top}`); }
    for (const i of idle) for (const w of walk) assert.ok(Math.abs(i.top - w.top) < .03 && Math.abs(i.bottom - w.bottom) < .012, `${r} stand/walk height`);
  }
});
test('E8-2 art.js asks the rig for every region and passes the zone', () => {
  const art = readFileSync('src/art.js', 'utf8');
  assert.match(art, /niraRigRegion\(zoneOf\(\)\) && drawNiraRigWalk\(ctx, x, y, h, distance, face, zoneOf\(\)\)/);
});
