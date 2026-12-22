import './helpers/old-town.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// N1 (owner 3 Dec, MP1 / MP2a / MP5 / MP9b): the owner's border walk areas, narrow places, city bridge decks, zone 1 shadow ground.
const manifest = JSON.parse(readFileSync(new URL('../img/manifest.json', import.meta.url)));
globalThis.fetch = async () => ({ ok:true, json:async () => ({ ...manifest, zones:{} }) });
const assetPath = src => fileURLToPath(new URL('../' + src, import.meta.url));
const sizes = new Map();
globalThis.Image = class {
  set src(src) {
    this._src = src;
    if (!existsSync(assetPath(src))) return this.onerror?.();
    if (!sizes.has(src)) sizes.set(src, JSON.parse(execFileSync('python3', ['-c', 'from PIL import Image; import json,sys; print(json.dumps(Image.open(sys.argv[1]).size))', assetPath(src)], { encoding:'utf8' })));
    [this.naturalWidth, this.naturalHeight] = sizes.get(src);
    this.onload?.();
  }
  get src() { return this._src; }
};
globalThis.document = { documentElement:{}, createElement:() => ({ getContext:() => {
  let source, width, height;
  return { drawImage(im, x, y, w, h) { source = im.src; width = w; height = h; },
    getImageData() { return { data:execFileSync('python3', ['-c', 'from PIL import Image; import sys; im=Image.open(sys.argv[1]).convert("RGBA"); sys.stdout.buffer.write(im.resize((int(sys.argv[2]),int(sys.argv[3])),Image.Resampling.BILINEAR).tobytes())', assetPath(source), String(width), String(height)], { maxBuffer:70_000_000 }) }; } };
} }) };

const { ROUTE_GEOMETRY } = await import('../src/route-geometry.js');
const dv = await import('../src/dungeon-view.js');
const { createGame } = await import('../src/game.js');
const { bindZone } = await import('../src/art.js');
const W = await import('../src/walk.js?v=k1d');
const TL = await import('../src/town-layout.js?v=k1d');
const { BRIDGE_RAILS } = await import('../src/town-bridge-rails.js');
const { shadowGroundAt, shadowFloorFor } = await import('../src/town-shadow-ground.js');
await new Promise(r => setImmediate(r));

const ROUTES = ['th:asia', 'asia:west', 'west:cyberhell'];
const px = ([x, y]) => [x * 1672, y * 941];
const len = pts => pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);

test('N1 1: the three border floors are the owner\'s w1 / w2 / w3 masks (layout files = art-src pictures)', () => {
  // the script encodes art-src/border-walkmask-n1/walkmask-*.png and --check fails if a layout file differs
  execFileSync('python3', ['scripts/build-border-walkmask-n1.py', '--check'], { cwd:fileURLToPath(new URL('..', import.meta.url)), stdio:'pipe' });
  for (const id of ROUTES) { const nav = dv.dungeonNavigation(id); assert.deepEqual([nav.cols, nav.rows], [1672, 941], id); }
});

test('N1 1: every key point of every border stands on the new floor and is reachable (spawn, vertices, checkpoints, exit, pavilion, camp, caves, boatman, merchant, colosseum)', () => {
  for (const id of ROUTES) {
    const r = ROUTE_GEOMETRY[id], nav = dv.dungeonNavigation(id), pts = {};
    r.corridor.forEach((p, i) => pts['corridor ' + i] = p);
    r.checkpointVertex.forEach((i, k) => pts['checkpoint ' + k] = r.corridor[i]);
    const add = (k, v) => { if (Array.isArray(v) && v.length === 2 && typeof v[0] === 'number') pts[k] = v; };
    add('rest', r.restPavilion?.position); add('rest companion', r.restPavilion?.companion); add('camp', r.challengeCamp?.position);
    add('captain cave', r.captainCave?.position); add('boatman', r.boatman?.position); add('merchant', r.merchantHouse?.position); add('colosseum', r.colosseum?.position);
    assert.ok(Object.keys(pts).length >= 30, id);
    for (const [k, p] of Object.entries(pts)) {
      assert.ok(nav.walkable(p), `${id} ${k} ${p} is off the floor`);
      assert.ok(nav.path(r.corridor[0], p).length || nav.clear(r.corridor[0], p), `${id} ${k} is not reachable from the spawn`);
    }
    for (let i = 1; i < r.corridor.length; i++) assert.ok(nav.clear(r.corridor[i - 1], r.corridor[i]), `${id} corridor segment ${i}`);
  }
});

// the five narrow places of the brief, measured on the owner's masks: [route, name, width, A, B, geodesic A->B on the picture] (world units of the 1672x941 grid)
const NARROW = [
  ['th:asia', 'exit bridge to the east gate', 15, [1663, 852], [1439, 815], 239.3],
  ['asia:west', 'bow bridge to the pavilion', 12, [348, 493], [602, 487], 259.8],
  ['asia:west', 'bow bridge up to the Agura yard', 8, [1089, 308], [1321, 241], 259.8],
  ['west:cyberhell', 'descent to the pavilion', 12, [183, 310], [376, 313], 194.2],
  ['west:cyberhell', 'stair up to the merchant house', 8, [1260, 442], [1255, 364], 80.1],
];
for (const [id, name, width, A, B, ideal] of NARROW) for (const [from, to, dir] of [[A, B, 'forward'], [B, A, 'back']]) {
  test(`N1 2/4: ${id} narrow place "${name}" (${width} wide) - click path ${dir} goes straight over, no detour`, () => {
    const nav = dv.dungeonNavigation(id), a = [from[0] / 1672, from[1] / 941], b = [to[0] / 1672, to[1] / 941];
    assert.ok(nav.walkable(a) && nav.walkable(b));
    const path = nav.path(a, b);
    assert.ok(path.length, 'a route exists');
    const way = [from, ...path.map(px)];
    assert.ok(len(way) <= ideal * 1.06, `route ${len(way).toFixed(0)} vs geodesic ${ideal}`);
    // follow it the way the view does: small steps through dungeonMove (what a tapped route does every frame)
    let at = a;
    for (const p of path) { assert.ok(nav.clear(at, p)); const steps = Math.ceil(Math.hypot((p[0] - at[0]) * 1672, (p[1] - at[1]) * 941) / 1.5), f = at;
      for (let i = 1; i <= steps; i++) { const next = f.map((v, k) => v + (p[k] - v) * i / steps), moved = nav.move(at, next); assert.deepEqual(moved, next, 'no slide needed on a tapped route'); at = moved; } }
    assert.ok(Math.hypot((at[0] - b[0]) * 1672, (at[1] - b[1]) * 941) < 1);
  });
  test(`N1 2/4: ${id} narrow place "${name}" - keys held toward the next bend of the road never stick (${dir})`, () => {
    const nav = dv.dungeonNavigation(id), a = [from[0] / 1672, from[1] / 941], b = [to[0] / 1672, to[1] / 941];
    const KEYS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]].map(([x, y]) => { const n = Math.hypot(x, y); return [x / n, y / n]; });
    let at = a, stuck = 0, steps = 0;
    const way = nav.path(a, b);
    // a player steers: of the eight key directions, the one closest to the next waypoint; one frame = the view's own step (dt 16 ms: .00012 x, .00019 y of the world)
    for (let k = 0; k < way.length;) {
      const goal = way[k], dx = (goal[0] - at[0]) * 1672, dy = (goal[1] - at[1]) * 941, d = Math.hypot(dx, dy);
      if (d < 3) { k++; continue; }
      const key = KEYS.reduce((best, c) => (c[0] * dx + c[1] * dy > best[0] * dx + best[1] * dy ? c : best));
      const next = nav.move(at, [at[0] + key[0] * 16 * .00012, at[1] + key[1] * 16 * .00019]);
      if (Math.hypot((next[0] - at[0]) * 1672, (next[1] - at[1]) * 941) < .05) { if (++stuck > 3) break; } else stuck = 0;
      at = next; assert.ok(nav.walkable(at));
      if (++steps > 4000) break;
    }
    assert.ok(stuck <= 3, `stuck at ${at.map((v, i) => Math.round(v * [1672, 941][i]))}`);
    assert.ok(Math.hypot((at[0] - b[0]) * 1672, (at[1] - b[1]) * 941) < 6, `ended ${Math.hypot((at[0] - b[0]) * 1672, (at[1] - b[1]) * 941).toFixed(1)} from the goal`);
  });
}

test('N1 3: city bridge decks (zones 1-4, decks A-E): a click from either landing or from the deck itself crosses at most 1.5 x the deck - never round the map', () => {
  const g = createGame(); bindZone(() => g.zone);
  const decks = z => z === 'th' ? [...BRIDGE_RAILS.th, ...BRIDGE_RAILS.asia.slice(1)] : BRIDGE_RAILS[z];
  let pairs = 0;
  for (const zone of ['th', 'asia', 'west', 'cyberhell']) {
    TL.applyTownZoneLayout(zone, undefined, true); W.resetWalk(); W.setBlocks([], []); W.setNpcDiscs([]);
    for (const [bi, b] of decks(zone).entries()) {
      const P = b.path, unit = (p, q) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / d, (q[1] - p[1]) / d]; };
      const d0 = unit(P[1], P[0]), d1 = unit(P.at(-2), P.at(-1)), deck = [];
      for (let i = 1; i < P.length; i++) { const a = P[i - 1], e = P[i], l = Math.hypot(e[0] - a[0], e[1] - a[1]); for (let t = 0; t < l; t += 10) deck.push([a[0] + (e[0] - a[0]) * t / l, a[1] + (e[1] - a[1]) * t / l]); }
      deck.push(P.at(-1));
      const ends = [...[24, 48, 80].map(t => [P[0][0] + d0[0] * t, P[0][1] + d0[1] * t]), ...[24, 48, 80].map(t => [P.at(-1)[0] + d1[0] * t, P.at(-1)[1] + d1[1] * t])];
      const A = [...ends.slice(0, 3), ...deck.filter((_, i) => i % 3 === 1), ...ends.slice(3)];
      const near = q => deck.reduce((best, p, i) => { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); return d < best[1] ? [i, d] : best; }, [0, 1e9]);
      for (const s of A) for (const t of A) {
        if (s === t || !W.canWalk(...s) || !W.canWalk(...t)) continue;
        const [i, di] = near(s), [j, dj] = near(t); if (Math.abs(i - j) < 4) continue;
        const path = W.findPath(s[0], s[1], t[0], t[1]), L = path ? len([s, ...path]) : Infinity, ideal = Math.abs(j - i) * 10 + di + dj;
        pairs++;
        assert.ok(L <= ideal * 1.5, `${zone} deck ${bi}: (${s.map(Math.round)}) -> (${t.map(Math.round)}) ${path ? (L / ideal).toFixed(1) + 'x' : 'no path'}`);
      }
    }
  }
  assert.ok(pairs > 1500, 'pairs ' + pairs);
});

test('N1 5: zone 1 shadow ground - stone yards take a tree shadow, lava / the soul river / cliff faces do not; the walk floor always counts', () => {
  // (world units; read off the zone 1 ground picture, 2.56 px per unit)
  for (const [x, y, name] of [[1750, 2075, 'south plaza'], [1860, 1090, 'dais plaza'], [1950, 1700, 'bridge road at the river bank'], [3375, 1475, 'east plaza']]) assert.ok(shadowGroundAt(x, y), name);
  for (const [x, y, name] of [[1000, 1825, 'soul river'], [875, 1050, 'lava fall'], [2700, 1860, 'soul river east'], [1500, 1180, 'cliff face']]) assert.ok(!shadowGroundAt(x, y), name);
  assert.ok(!shadowGroundAt(-5, 10) && !shadowGroundAt(5000, 10));
  const walk = (x, y) => x === 1000 && y === 1825;
  assert.equal(shadowFloorFor('th', walk)(1000, 1825), true, 'zone 1 = ground OR walk floor');
  assert.equal(shadowFloorFor('asia', walk), walk, 'other zones use the walk floor only');
});

test('N1 3: city bridge decks (zones 1-4, decks A-E): arrow keys steered along the deck (stepTo, 5 units a frame) cross it - the key does not stick to the rail on a slanted deck', () => {
  const g = createGame(); bindZone(() => g.zone);
  const decks = z => z === 'th' ? [...BRIDGE_RAILS.th, ...BRIDGE_RAILS.asia.slice(1)] : BRIDGE_RAILS[z];
  const KEYS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]].map(([x, y]) => { const n = Math.hypot(x, y); return [x / n, y / n]; });
  let walks = 0;
  for (const zone of ['th', 'asia', 'west', 'cyberhell']) {
    TL.applyTownZoneLayout(zone, undefined, true); W.resetWalk(); W.setBlocks([], []); W.setNpcDiscs([]);
    for (const [bi, b] of decks(zone).entries()) for (const way of [b.path, [...b.path].reverse()]) {
      const P = { x:way[0][0], y:way[0][1] }, goal = way.at(-1);
      if (!W.canWalk(P.x, P.y) || !W.canWalk(goal[0], goal[1])) continue;
      let k = 1, steps = 0, still = 0;
      while (Math.hypot(goal[0] - P.x, goal[1] - P.y) > 8 && steps++ < 600) {
        while (k < way.length - 1 && Math.hypot(way[k][0] - P.x, way[k][1] - P.y) < 10) k++;
        const dx = way[k][0] - P.x, dy = way[k][1] - P.y;
        const key = KEYS.reduce((best, c) => (c[0] * dx + c[1] * dy > best[0] * dx + best[1] * dy ? c : best));
        const bx = P.x, by = P.y; W.stepTo(P, key[0] * 5.12, key[1] * 5.12, true);
        still = Math.hypot(P.x - bx, P.y - by) < .2 ? still + 1 : 0;
        if (still > 4) break;
      }
      walks++;
      assert.ok(Math.hypot(goal[0] - P.x, goal[1] - P.y) <= 8, `${zone} deck ${bi}: keys stuck at (${P.x.toFixed(0)},${P.y.toFixed(0)}) of ${goal.map(Math.round)}`);
    }
  }
  assert.ok(walks >= 30, 'walks ' + walks);
});
