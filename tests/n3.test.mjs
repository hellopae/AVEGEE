import './helpers/old-town.mjs';
// N3 (owner 3 Dec): empty plots can be walked through (MP6), the purple stall box (MP8), the zone 2 tester deva (MP11) and the canteen (MP9a).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { STATIONS, SPOTS, syncSceneZone } from '../src/data.js';
import { setup, walk, art } from './helpers/m2-map.mjs';
import { DEVA_MAP } from '../src/deva-map.js';
import { TOWN_PROP_SITES, TOWN_HOUSE_SITES } from '../src/town-layout.js?v=k1d';
import { solidRects } from '../src/slot-open.js';

const cells = (def) => { const out = []; for (const r of solidRects(art.blockRectsOf(def))) for (let y = r[1] + 4; y < r[3]; y += 8) for (let x = r[0] + 4; x < r[2]; x += 8) out.push([x, y]); return out; };

test('MP6: in every zone an empty plot is open floor, a built one blocks again, and a player inside is pushed out when it is finished', () => {
  for (const zone of ['th', 'asia', 'west', 'cyberhell']) {
    const { g } = setup(zone); let gained = 0;
    for (const d of STATIONS.filter(s => s.k !== 'frontier')) {
      g.stations = STATIONS.filter(s => s.k !== 'frontier' && s.k !== d.k).map(def => ({ def, slots: [], build: 0, fire: 0, intensity: 3 }));
      g.syncBlocks(true);
      const pts = cells(d), openNow = pts.filter(p => walk.canWalk(...p)).length;
      g.stations.push({ def: d, slots: [], build: 0, fire: 0, intensity: 3 });
      g.syncBlocks(true);
      const openBuilt = pts.filter(p => walk.canWalk(...p)).length;
      assert.ok(openNow >= openBuilt, `${zone}/${d.k}: an empty plot is never less walkable than the built one`);
      if (openNow > openBuilt) gained++;
      assert.ok(openBuilt <= pts.length * .05, `${zone}/${d.k}: built, the body blocks again (${openBuilt} of ${pts.length} cells open)`);
    }
    assert.ok(gained >= 8, zone + ': most plots (' + gained + ' of 11) gain walkable ground while empty');
    // a player standing in an empty plot when it is finished is moved to open ground
    const d = STATIONS.find(s => s.k === 'krata');
    g.stations = []; g.syncBlocks(true);
    const mid = cells(d).find(p => walk.canWalk(...p) && walk.canWalk(p[0] + 40, p[1]) && walk.canWalk(p[0] - 40, p[1]));
    assert.ok(mid, zone + ': a free cell inside the empty krata plot');
    g.player.x = mid[0]; g.player.y = mid[1];
    g.stations = [{ def: d, slots: [], build: 0, fire: 0, intensity: 3 }]; g.syncBlocks(true);
    assert.equal(walk.canWalk(g.player.x, g.player.y), true, zone + ': pushed onto open ground');
    assert.ok(Math.hypot(g.player.x - mid[0], g.player.y - mid[1]) > 8, zone + ': and really moved');
    // path across the empty plot is straighter than around the built one
    g.stations = []; g.syncBlocks(true);
    const r = art.blockOf(d), a = [r[0] - 30, (r[1] + r[3]) / 2 + 20], b = [r[2] + 30, (r[1] + r[3]) / 2 + 20];
    if (walk.canWalk(...a) && walk.canWalk(...b)) {
      const len = p => p.slice(1).reduce((s, v, i) => s + Math.hypot(v[0] - p[i][0], v[1] - p[i][1]), 0);
      const pe = walk.findPath(...a, ...b); g.stations = [{ def: d, slots: [], build: 0, fire: 0, intensity: 3 }]; g.syncBlocks(true); const pb = walk.findPath(...a, ...b);
      assert.ok(pe && pb && len(pe) <= len(pb) + 1, `${zone}: crossing the empty plot is not longer than going round the building`);
    }
  }
  syncSceneZone('th');
});

test('MP6: the build sign / prompt still sees an empty plot (the plot is only floor now - its click box and door are unchanged)', () => {
  for (const zone of ['th', 'asia']) {
    const { g } = setup(zone);
    g.stations = []; g.syncBlocks(true);
    for (const d of STATIONS.filter(s => s.k !== 'frontier')) assert.equal(walk.canWalk(d.x, d.y), true, `${zone}/${d.k}: door point walkable while empty`);
  }
  syncSceneZone('th');
});

test('MP8: no purple box at the closed merchant stall; the tag stays until he arrives and the standee shows after', () => {
  const src = readFileSync(new URL('../src/scene.js', import.meta.url), 'utf8');
  assert.equal(src.includes('#675c72'), false, 'the placeholder polygon colour is gone');
  assert.ok(/!merchantAvailable\(g\)\)at\(MERCHANT\.y,\(\)=>\{\s*tag\(ctx,MERCHANT\.x,MERCHANT\.y-65,t,\['แผงปิด · รอพ่อค้าควันทอง'/.test(src), 'only the tag is drawn before the merchant arrives');
  assert.ok(/merchantAvailable\(g\) && !runningMerchant\) \{\s*spot_\(MERCHANT\.x/.test(src), 'the standee branch for an arrived merchant is untouched');
});

test('MP11: the zone 2 tester deva stands on open floor, clear of every tree crown, and can be reached', () => {
  const { g } = setup('asia');
  const { x, y } = DEVA_MAP.asia;
  assert.equal(walk.canWalk(x, y), true, 'walkable');
  for (const p of TOWN_PROP_SITES.filter(p => p.kind === 'tree')) {
    const w = p.w * .62, top = p.y - p.w * 1.1, bottom = p.y - p.w * .22;   // the crown: a box above the trunk foot, about 60% of the sprite width
    assert.equal(x > p.x - w / 2 && x < p.x + w / 2 && y > top && y < bottom, false, `no crown over the deva (${p.id})`);
  }
  const path = walk.findPath(SPOTS.bench.x, SPOTS.bench.y, x, y), end = path?.at(-1);
  assert.ok(end && Math.hypot(end[0] - x, end[1] - y) < 100, 'inside the 100 px talk reach');
  syncSceneZone('th');
});

test('MP9a: the zone 2 canteen is lower and 1.3-1.5x larger than before, and its door is walkable and reached exactly', () => {
  const { g } = setup('asia');
  const c = STATIONS.find(s => s.k === 'canteen');
  assert.ok(c.bw / 118 >= 1.3 && c.bw / 118 <= 1.55, 'width ' + c.bw + ' = ' + (c.bw / 118).toFixed(2) + 'x the old 118');
  assert.ok(c.by - 646 >= 40, 'moved down ' + (c.by - 646) + ' units (about half the old building height)');
  assert.equal(walk.canWalk(c.x, c.y), true, 'door walkable');
  const path = walk.findPath(SPOTS.bench.x, SPOTS.bench.y, c.x, c.y), end = path?.at(-1);
  assert.ok(end && Math.hypot(end[0] - c.x, end[1] - c.y) < 2, 'exact arrival at the door ' + JSON.stringify(end));
  assert.equal(TOWN_HOUSE_SITES[3].doorDx, 24);
  syncSceneZone('th');
});
