// E3b (owner 3 Dec, MP9b): a tree's shadow is cut at the edge of the floor.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const { floorGrid, shadowBox, shadowKept } = await import('../src/tree-shadow-clip.js');
const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');

test('floorGrid: 1 where there is floor, 0 over a cliff / the air, and the floor is grown by the allowed overhang only', () => {
  const floor = (x, y) => x < 50;                         // floor on the left half, a cliff edge at x = 50
  const g = floorGrid(floor, 0, 0, 20, 4, 5, 0);          // 20 cells of 5 units: x 0..100
  for (let i = 0; i < 20; i++) assert.equal(g[i], i * 5 + 2.5 < 50 ? 1 : 0, 'cell ' + i);
  const grown = floorGrid(floor, 0, 0, 20, 4, 5, 10);     // may reach 10 units (2 cells) past the edge
  for (let i = 0; i < 20; i++) assert.equal(grown[i], i < 12 ? 1 : 0, 'grown cell ' + i);
  assert.equal(grown[3 * 20 + 11], 1); assert.equal(grown[3 * 20 + 12], 0, 'rows behave the same');
  // an island of floor grows in every direction by the same amount
  const isle = floorGrid((x, y) => x > 40 && x < 50 && y > 40 && y < 50, 0, 0, 20, 20, 5, 5);
  assert.equal(isle[8 * 20 + 7], 1); assert.equal(isle[8 * 20 + 10], 1); assert.equal(isle[7 * 20 + 8], 1); assert.equal(isle[10 * 20 + 8], 1);
  assert.equal(isle[8 * 20 + 6], 0); assert.equal(isle[8 * 20 + 11], 0); assert.equal(isle[6 * 20 + 8], 0); assert.equal(isle[11 * 20 + 8], 0);
});

test('shadowBox: the sheared hull of the sprite - lower right of the foot, as long as the sun (kx .42, ky .3) makes it', () => {
  const c = { x:100, y:200, left:-50, top:-100, w:100, h:100, lift:1 };
  const b = shadowBox(c, .42, .3);
  assert.equal(b.x, 100 - 50 + 0);                                  // the foot-level left corner (v = 0 at the bottom: top + h = 0)
  assert.ok(Math.abs((b.x + b.w) - (100 + 50 + .42 * 100)) < 1e-9, 'the top of the sprite lands 42 units to the right');
  assert.ok(Math.abs(b.y - 200) < 1e-9 && Math.abs((b.y + b.h) - (200 + .3 * 100)) < 1e-9, 'and 30 units below the foot');
});

test('shadowKept: the share of the shadow that stands on floor', () => {
  const alpha = new Uint8Array(10 * 10).fill(100);
  assert.equal(shadowKept(alpha, 10, 10, new Uint8Array(4).fill(1), 2, 2), 1);
  assert.equal(shadowKept(alpha, 10, 10, new Uint8Array([1, 0, 1, 0]), 2, 2), .5);
  assert.equal(shadowKept(new Uint8Array(100), 10, 10, new Uint8Array(4), 2, 2), 1, 'no shadow = nothing lost');
});

test('town-shade: flagged casters are baked against the floor with the original drawing path as fallback', () => {
  const src = read('src/town-shade.js');
  assert.match(src, /import \{[^}]*townFloorAt[^}]*\} from '\.\/town-layout\.js\?v=k1d'/);
  assert.match(src, /if \(p\.kind === 'tree' \? floorClipZone\(activeTownZone\(\)\) : floorClipAllZone\(activeTownZone\(\)\)\) out\[out\.length - 1\]\.floorClip = true;/);   // N3b: zone 2 cuts every prop sprite
  assert.match(src, /floorGrid\(shadowFloorFor\(activeTownZone\(\), townFloorAt\), bx, by, cols, rows, CLIP_CELL, CLIP_GROW\)/);   // N1: zone 1 = painted ground + walk floor
  assert.match(src, /globalCompositeOperation = 'destination-in'/);
  assert.match(src, /if \(c\.floorClip\) continue;/, 'the old loop leaves clipped trees to the new one');
  assert.match(src, /if \(!k\) \{ paintShadowLayers\(ctx, c\); continue; \}/, 'a caster that cannot be baked is drawn the old way');
  // same two silhouettes at the same alphas as the unclipped path (soft .3, tight .38)
  assert.match(src, /ctx\.globalAlpha = level === 'soft' \? \.3 : \.38;/);
  assert.match(src, /p\.globalAlpha = level === 'soft' \? \.3 : \.38; paintTinted\(p, c, level\)/);
  // the contact shade of the trees (AO) is not part of the clip: it is drawn by town-scenery's contactShadow and is untouched
  assert.doesNotMatch(src, /drawContactAO\([^)]*floor/);
  assert.match(read('index.html'), /"\.\/src\/tree-shadow-clip\.js": "\.\/src\/tree-shadow-clip\.js\?v=20261203-e3b"/);
});

test('E3b decision 1 (N1: zone 1 now has its own ground mask): every zone clips its tree shadows; the flag follows the active zone when the zone changes', async () => {
  const stubCtx = { clearRect(){}, drawImage(){}, getImageData:(x, y, w, h) => ({ data:new Uint8ClampedArray(w * h * 4) }), createRadialGradient:() => null };
  globalThis.document = { documentElement:{}, createElement:() => ({ width:0, height:0, getContext:() => stubCtx }) };
  const { listCasters, floorClipZone } = await import('../src/town-shade.js');
  const { TOWN_PROP_SITES } = await import('../src/town-layout.js');
  const { setActiveTownZone, activeTownZone } = await import('../src/zone-skin.js');
  assert.equal(floorClipZone('th'), true);   // N1: zone 1 has its own ground mask (town-shadow-ground.js)
  for (const z of ['th', 'asia', 'west', 'cyberhell']) assert.equal(floorClipZone(z), true, z);
  const art = { naturalWidth:100, naturalHeight:100, width:100, height:100 };
  const flagged = zone => { setActiveTownZone(zone); return listCasters(() => art, k => k, [], () => art).filter(c => c.floorClip).length; };
  const nTrees = TOWN_PROP_SITES.filter(p => p.kind === 'tree').length;
  try {
    assert.equal(flagged('th'), nTrees, 'zone 1: every tree is clipped (N1: against the painted-ground mask)');
    // N3b: zone 2 cuts every caster but the judgement dais (houses, stations, lamps, torches, rocks, trees)
    setActiveTownZone('asia'); const all = listCasters(() => art, k => k, [], () => art);
    assert.equal(flagged('asia'), all.length - 1, 'zone 2: every caster except the dais is clipped');
    assert.ok(all.filter(c => c.floorClip).length > nTrees + 15, 'zone 2: far more than the trees (N3b)');
    assert.equal(flagged('th'), nTrees, 'back in zone 1 the same');
    assert.equal(flagged('west'), all.length - 1, 'zone 3: every caster except the dais is clipped');
    assert.equal(flagged('cyberhell'), nTrees, 'zone 4 clips the trees');
    // the shade signature carries the zone, so a zone switch rebuilds the casters
    assert.match(read('src/town-shade.js'), /let s = activeTownZone\(\) \+ '\|'/);
  } finally { setActiveTownZone('th'); }
  assert.equal(activeTownZone(), 'th');
});
