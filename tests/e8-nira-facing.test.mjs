// E8-fix: Nira's standing pictures are drawn facing left, her walk follows face > 0 = looks right - so she turned round when she started to walk.
// The standee now flips her pictures (stand / work / build-work) so that stand -> walk -> stand never changes the way she looks.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
globalThis.matchMedia = () => ({matches: false});
globalThis.Image = class { constructor() { this.complete = true; this.naturalWidth = 512; this.naturalHeight = 512; } set src(v) { this._s = v; queueMicrotask(() => this.onload?.()); } get src() { return this._s; } };
const {drawStandee, drawCrewWalk, NIRA_STANDS_LEFT} = await import('../src/art.js');
const {niraRigSign} = await import('../src/nira-rig-walk.js');
const rec = () => { const calls = []; return {calls, ctx: new Proxy({}, {get: (o, k) => k in o ? o[k] : (...a) => calls.push([k, ...a]), set: (o, k, v) => (o[k] = v, true)})}; };
for (const k of ['crew-nira', 'crew-nira-work', 'crew-guard', 'crew-kan', 'crew-dam']) drawStandee(rec().ctx, k, 0, 0, 100, 0, '', 1, false, 'th', false);   // start the picture loads
await new Promise(r => setTimeout(r, 10));
/** +1 = the picture ends up as it was drawn, -1 = mirrored by the standee (the standee mirrors with scale(-1, 1)) */
const mirrored = (key, face) => { const r = rec(); drawStandee(r.ctx, key, 100, 200, 100, 0, '', face, false, 'th', false); return r.calls.some(c => c[0] === 'scale' && c[1] === -1); };

test('E8-fix which pictures count as "Nira stands facing left": her stand / work / build-work, nobody else', () => {
  for (const k of ['crew-nira', 'crew-nira-work', 'crew-nira-build-work']) assert.match(k, NIRA_STANDS_LEFT);
  for (const k of ['crew-guard', 'crew-kan', 'crew-nira-walk', 'crew-nira-profile', 'ferry-nira-sit', 'hero-yama', 'crew-dam']) assert.doesNotMatch(k, NIRA_STANDS_LEFT);
});
test('E8-fix Nira standing, face +1 (looks right) = her left-facing picture mirrored; face -1 = as drawn', () => {
  for (const k of ['crew-nira', 'crew-nira-work']) { assert.equal(mirrored(k, 1), true, k + ' face +1'); assert.equal(mirrored(k, -1), false, k + ' face -1'); }
});
test('E8-fix every other crew picture is untouched (face +1 as drawn, -1 mirrored)', () => {
  for (const k of ['crew-guard', 'crew-kan', 'crew-dam']) { assert.equal(mirrored(k, 1), false, k); assert.equal(mirrored(k, -1), true, k); }
});
test('E8-fix stand -> walk -> stand: for every face and every region the standing picture and the walk look the same way', () => {
  // the walk: rig sign (+1 = as the sheet is drawn). Sheet look direction: th/asia/west left, cyberhell right. Walk looks right when (as drawn looks right) === (sign +1).
  const REGIONS = {th: false, asia: false, west: false, cyberhell: true};
  for (const [region, rightFacing] of Object.entries(REGIONS)) for (const face of [1, -1]) {
    const walkLooksRight = (niraRigSign(region, face) === 1) === rightFacing;
    assert.equal(walkLooksRight, face > 0, `${region} walk face ${face}`);
    const standLooksRight = mirrored('crew-nira', face) ? true : false;   // drawn facing left: mirrored = looks right
    assert.equal(standLooksRight, walkLooksRight, `${region} stand vs walk, face ${face}`);
  }
});
test('E8-fix the v2 sheet walk (fallback while the rig loads) still looks the way she moves: sheets face left and are mirrored for face +1', () => {
  const art = readFileSync('src/art.js', 'utf8');
  assert.match(art, /ctx\.scale\(-face, 1\);\s*\n\s*ctx\.drawImage\(im, frame \* frameW/);
});
test('E8-fix the town idle atlas (drawn facing left) gets the flipped face; the frontier camp spot keeps the way she has always looked', () => {
  assert.match(readFileSync('src/scene.js', 'utf8'), /drawAnimatedSprite\(cx,'nira:'\+g\.zone,'idle',c\.x,c\.y,crewHeight,t,-motion\.face\)/);
  assert.match(readFileSync('src/frontier.js', 'utf8'), /characterScale\('nira'\), t, '📋', -1\)/);
});
