// FB3-T10 (27 Nov 2026) - O3: the weather of the outside map inside the rooms of the four zones, only in the open parts of each picture.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { polygonContains } from './helpers/room-floor.mjs';
const fakeCanvas = () => { const c = { width:0, height:0, getContext:() => ctx2d(c) }; return c; };
const ctx2d = canvas => new Proxy({ canvas, filter:'none', getTransform:() => ({ a:1, d:1, b:0, c:0, e:0, f:0 }), createLinearGradient:() => ({ addColorStop(){} }), createRadialGradient:() => ({ addColorStop(){} }) }, { get:(t, k) => k in t ? t[k] : () => {}, set:(t, k, v) => { t[k] = v; return true; } });
globalThis.document = { documentElement:{}, createElement:() => fakeCanvas() };
globalThis.Image = class { set src(v) {} };
const { openAreasOf, roomPictureStem, ROOM_AREA_FAMILIES } = await import('../src/room-open-areas.js');
const { makeRoomFx, roomEffectsOf, roomLeafAt, ROOM_FX } = await import('../src/room-fx.js');
const { resetAfterGpuLoss } = await import('../src/gpu-budget.js');
const { roomWindAt } = await import('../src/room-tree-wind.js');
const src = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const ZONES = ['th', 'asia', 'west', 'cyberhell'];
const KEYS = ['krata', 'dab', 'lokan', 'ngiw', 'lan', 'sawan', 'tarang', 'sala', 'krajok'];
const pictures = zone => [...KEYS.map(k => ({ k, src:`img/rooms-wide/${zone}-${k}${zone === 'th' && ['krata', 'lan', 'tarang'].includes(k) ? '-v2' : k === 'lokan' ? '-ice-v2' : ''}.webp` })),
  { k:'tea', src:zone === 'th' ? 'img/tea-th-recovery-v2.webp' : `img/tea-${zone}-recovery.webp` }, { k:'canteen', src:zone === 'th' ? 'img/food-art/interior-th.webp' : 'img/food-art/interior.webp' }];

test('every room picture of every zone has open areas (data), well formed, and the roofs / building stay out of them', () => {
  for (const zone of ZONES) for (const { k, src: s } of pictures(zone)) {
    const a = openAreasOf(s); assert.ok(a, `${zone}/${k}: ${s}`);
    for (const poly of [a.floor, ...a.outside, ...(a.lava || [])].filter(Boolean)) { assert.ok(poly.length >= 3, `${zone}/${k} polygon`); for (const [u, v] of poly) assert.ok(u >= 0 && u <= 1 && v >= 0 && v <= 1, `${zone}/${k} point ${u},${v}`); }
    for (const [x0, y0, x1, y1] of a.leaves) { assert.ok(x0 < x1 && y0 < y1 && x0 >= 0 && y1 <= 1); }
    if (k !== 'tea' && k !== 'canteen') assert.ok(a.floor.every(([, v]) => v >= .45), `${zone}/${k}: the floor starts below the building at the back`);
  }
  assert.equal(openAreasOf('img/nowhere/unknown.webp'), null, 'a picture that is not in the table gets no weather');
  assert.equal(roomPictureStem('img/rooms-wide/th-krajok.webp?v=20261018-n1b'), 'th-krajok'); assert.equal(openAreasOf('img/rooms-wide/th-krajok.webp?v=20261018-n1b'), openAreasOf('th-krajok.webp'));
});

test('SL2 tea cloud mask includes the pavilion and excludes the sky, mountain and view through the curtains', () => {
  const bgSrc = pictures('th').find(({k}) => k === 'tea').src;
  const {cloud} = openAreasOf(bgSrc);
  const inMask = point => cloud.filter(ring => polygonContains(ring, point)).length % 2 === 1;
  for (const [name, point] of Object.entries({
    roof:[.59,.083], deck:[.53,.68], nearRail:[.19,.64], farRail:[.20,.414],
    post:[.73,.334], curtain:[.73,.27], bed:[.70,.442], table:[.27,.44], pot:[.30,.90],
  })) assert.equal(inMask(point), true, name);
  for (const [name, point] of Object.entries({
    sky:[.17,.055], mountain:[.235,.205], cliff:[.11,.74], betweenCurtains:[.82,.34],
    aboveRightRoof:[.87,.035],
  })) assert.equal(inMask(point), false, name);
  assert.equal(openAreasOf('img/tea-th-recovery.webp').cloud, undefined);
  assert.equal(openAreasOf('img/food-art/interior.webp').cloud, undefined);

  const paths = [], fills = [], createElement = document.createElement;
  document.createElement = () => {
    const cv = fakeCanvas();
    const c = cv.getContext();
    cv.getContext = () => c;
    c.moveTo = (...point) => paths.push(point);
    c.fill = mode => fills.push(mode);
    return cv;
  };
  try {
    const fx = makeRoomFx({ zone:'th', bgSrc, room:{crop:[.1,.2,.8,.6]}, mirror:true, enabled:() => true });
    fx.update({ox:0, oy:0, w:800, h:450}, 0);
    const {width, height} = fx.layers().sky.mask;
    assert.equal(fills[0], 'evenodd');
    for (const [i, [[u, v]]] of cloud.entries()) {
      assert.ok(Math.abs(paths[i][0] / width - (.9 - u) / .8) < 1e-12);
      assert.ok(Math.abs(paths[i][1] / height - (v - .2) / .6) < 1e-12);
    }
    fx.destroy();
  } finally { document.createElement = createElement; }
});

test('RS1 Asia shafts are composited across the whole station after masking the shadows', () => {
  const original = document.createElement;
  const draws = [];
  document.createElement = () => {
    const cv = fakeCanvas(), c = cv.getContext();
    cv.getContext = () => c;
    c.createImageData = (w,h) => ({data:new Uint8ClampedArray(w*h*4)});
    c.drawImage = (image,...args) => draws.push({target:cv, image, args});
    return cv;
  };
  try {
    const fx = makeRoomFx({zone:'asia', bgSrc:'asia-dab.webp', enabled:() => true});
    fx.update({ox:0,oy:0,w:800,h:450}, 0);
    const rays = draws.filter(({image}) => image.width === 384 && image.height === 512);
    assert.equal(rays.length, 2);
    assert.ok(rays.every(({target}) => target === fx.surface()));
    assert.deepEqual(rays[0].args, [0,0,fx.surface().width,fx.surface().height]);
    const maskAt = draws.findIndex(d => d.image === fx.layers().sky.mask);
    assert.ok(maskAt >= 0 && maskAt < draws.indexOf(rays[0]));
    fx.destroy();
  } finally { document.createElement = original; }
});

test('the effect of each zone: 1 cloud shadows + leaves + lava + 2 light and shade + 3 snow + 4 rain', () => {
  assert.deepEqual(roomEffectsOf('th'), ['cloud', 'leaves', 'lava', 'lights']); assert.deepEqual(roomEffectsOf('asia'), ['cloud', 'lights']); assert.deepEqual(roomEffectsOf('west'), ['cloud', 'snow', 'fog', 'lights']);   // E4 added 'lights', E7 the floor fog
  assert.deepEqual(roomEffectsOf('cyberhell'), ['cloud', 'rain', 'lights']);
  assert.deepEqual(roomEffectsOf('nowhere'), []);
  assert.ok(ROOM_FX.maxPixels <= 300000 && ROOM_FX.frameMs >= 40, 'a small canvas, ~30 fps');
  assert.ok(ROOM_FX.maxParticles.west <= 220 && ROOM_FX.maxParticles.cyberhell <= 240, 'room particle caps');
});

test('Zone 1 leaves blow in the same gusts as the front trees: inside their box, pushed to the right by roomWindAt, still between gusts', () => {
  const box = [.88, .45, 1, .95];
  let peak = 0, pv = 0; for (let t = 0; t < 7400; t += 20) { const w = roomWindAt(t, .94); const v = w.strength * (1 + w.wave * .5); if (v > pv) { pv = v; peak = t; } }
  for (let i = 0; i < 30; i++) for (const t of [0, 1500, peak, 12000]) { const L = roomLeafAt(i, t, box); assert.ok(L.x >= box[0] && L.x <= box[2] && L.y >= box[1] && L.y <= box[3], `leaf ${i} at ${t}`); assert.ok(L.size >= 3 && L.size <= 5.6); }
  let calm = null; for (let t = 0; t < 7400; t += 10) if (roomWindAt(t, .94).strength === 0 && roomWindAt(t, .90).strength === 0) { calm = t; break; }
  assert.notEqual(calm, null);
  const shifted = [...Array(20).keys()].filter(i => Math.abs(roomLeafAt(i, peak, [0, 0, 1, 1]).x - roomLeafAt(i, calm, [0, 0, 1, 1]).x) > .01).length;
  assert.ok(shifted >= 8, 'a gust carries most leaves sideways: ' + shifted);
});

test('makeRoomFx: nothing when reduced motion or the weather switch is off, nothing for a picture without areas, draws only inside the box, destroy frees the layers', () => {
  const box = { ox:100, oy:50, w:800, h:450 };
  const draws = []; const ctx = new Proxy({ canvas:{ width:1000, height:600 }, getTransform:() => ({ a:1, d:1, b:0, c:0 }) }, { get:(t, k) => k in t ? t[k] : (...a) => { if (k === 'drawImage') draws.push(a); if (k === 'rect') draws.rect = a; } , set:() => true });
  const off = makeRoomFx({ zone:'th', bgSrc:'img/rooms-wide/th-krata-v2.webp', reduced:() => true, enabled:() => true }); draws.length = 0; off.draw(ctx, box, 1000, {}); assert.equal(draws.length, 0, 'reduced motion: nothing');
  const sw = makeRoomFx({ zone:'th', bgSrc:'img/rooms-wide/west-krata.webp', reduced:() => false, enabled:() => false }); sw.draw(ctx, box, 1000, {}); assert.equal(draws.length, 0, 'weather switch off: nothing');
  const none = makeRoomFx({ zone:'th', bgSrc:'img/unknown.webp' }); assert.equal(none.active, false); none.draw(ctx, box, 1000, {}); assert.equal(draws.length, 0);
  const on = makeRoomFx({ zone:'th', bgSrc:'img/rooms-wide/th-krata-v2.webp', reduced:() => false, enabled:() => true }); assert.equal(on.active, true); on.draw(ctx, box, 1000, {});
  assert.ok(draws.length >= 1, 'weather is laid on the picture');
  for (const [, , , , , x, y, w, h] of draws) {
    assert.ok(x >= box.ox && y >= box.oy && x + w <= box.ox + box.w && y + h <= box.oy + box.h, 'weather stays within the picture');
    assert.ok(w <= box.w + .001 && h <= box.h + .001, 'one layer at most the size of the picture (E4: a lamp can hang anywhere, so with lights the layer covers the whole box; without them it is still cropped to the open areas)');
  }
  draws.length = 0; on.draw(ctx, box, 1016, { paused:true }); assert.equal(draws.length, 0, 'a modal over the room pauses weather');
  // FX2: the drawn lava frames now stand in for the old colour-keyed glints (?scenefx=0 brings the glints back).
  assert.ok(on.fluid && on.layers().sky && on.layers().air && !on.layers().lava, 'zone 1: shadows, leaves; lava is the drawn frames'); on.destroy(); assert.equal(on.layers().air, null);
  assert.deepEqual(makeRoomFx({ zone:'th', bgSrc:'img/rooms-wide/th-krata-v2.webp', reduced:() => false, enabled:() => true }).effects, ['cloud', 'leaves', 'lava', 'lights']);
  globalThis.location = { search:'?scenefx=0' };
  try {
    const old = makeRoomFx({ zone:'th', bgSrc:'img/rooms-wide/th-krata-v2.webp', reduced:() => false, enabled:() => true }); old.draw(ctx, box, 1000, {});
    assert.equal(old.fluid, null); assert.ok(old.layers().lava, 'switched off: the old glints'); old.destroy();
  } finally { delete globalThis.location; }
});

test('wiring: room.js lays the weather over the picture, before the characters; stops with the room; survives a GPU loss', () => {
  const room = src('src/room.js'), fx = src('src/room-fx.js');
  assert.match(room, /import \{ makeRoomFx \} from '\.\/room-fx\.js'/); assert.match(room, /const roomFx = makeRoomFx\(\{ zone:g\.zone, bgSrc, room, mirror:!!room\.mirror, reduced:prefersReducedMotion \}\)/);
  const at = room.indexOf('roomFx.draw(ctx, box, t, { bg, paused:locked, gamePaused:g.paused })'); assert.ok(at > room.indexOf('const drawRoomLayer') && at < room.indexOf('const U = unit();'), 'right after the picture, before anything stands on it');
  assert.match(room, /dead = true;\s*roomFx\.destroy\(\);/);
  assert.match(fx, /gpuLossEpoch\(\)/); assert.match(fx, /reduced\(\) \|\| !enabled\(\)/);
  const html = src('index.html'); assert.ok(html.includes('"./src/room-fx.js": "./src/room-fx.js?v=') && html.includes('"./src/room-open-areas.js": "./src/room-open-areas.js?v='));
  assert.doesNotMatch(fx, /\.filter\s*=\s*`?(brightness|hue|saturate|sepia)/, 'the pictures are never recoloured');
});

test('Zone 3: snow in the open air only - the closed tea hall has no floor to snow on, roofless stations get full snow', () => {
  const tea = openAreasOf('img/tea-west-recovery.webp'); assert.equal(tea.floor, null); assert.ok(tea.outside.length >= 1, 'only the window looks out');
  const cx = new Proxy({ canvas:{ width:1000, height:600 }, getTransform:() => ({ a:1, d:1, b:0, c:0 }) }, { get:(t, k) => k in t ? t[k] : () => {}, set:() => true }), box = { ox:0, oy:0, w:800, h:450 };
  const fx = makeRoomFx({ zone:'west', bgSrc:'img/tea-west-recovery.webp', reduced:() => false, enabled:() => true }); fx.draw(cx, box, 1000, {}); assert.deepEqual(fx.effects, ['snow', 'fog', 'lights']); assert.ok(fx.layers().air && !fx.layers().sky && !fx.layers().fog, 'the closed hall has no floor: no floor fog');
  assert.ok(fx.layers().air.mask && tea.outside.every(ring => ring.every(([,v]) => v <= .21)), 'snow is clipped to the window above the floor');
  const krata = makeRoomFx({ zone:'west', bgSrc:'img/rooms-wide/west-krata.webp', reduced:() => false, enabled:() => true }); krata.draw(cx, box, 1000, {}); assert.ok(krata.layers().air);
  assert.ok(ROOM_FX.maxParticles.west <= 220);
});

test('Zone 3 and 4 reuse the precipitation layer separately from cloud shadows', () => {
  const ctx = ctx2d({width:800, height:450});
  const box = { ox:0, oy:0, w:800, h:450 };
  for (const zone of ['west', 'cyberhell']) {
    const fx = makeRoomFx({ zone, bgSrc:`img/rooms-wide/${zone}-krata.webp`, enabled:() => true });
    fx.draw(ctx, box, 1000);
    const { air, sky } = fx.layers();
    assert.ok(air);
    assert.ok(sky?.mask);
    assert.equal(air.mask, null);
    fx.draw(ctx, box, 1016);
    assert.equal(fx.layers().air, air, zone);
    fx.draw(ctx, {...box, w:390}, 1100);
    const resized = fx.layers().air;
    assert.notEqual(resized, air, zone);
    resetAfterGpuLoss();
    fx.draw(ctx, {...box, w:390}, 1116);
    assert.notEqual(fx.layers().air, resized, zone);
  }
});

test('RS1 station silhouettes follow the actual room asset stems and have independent rings', async t => {
  const { WIDE_ROOM_ART } = await import('../src/room-art-assets.js');
  const shapes = new Set();
  for (const [zone, rooms] of Object.entries(WIDE_ROOM_ART)) {
    assert.equal(Object.keys(rooms).length, 9);
    for (const {image} of Object.values(rooms)) {
      const areas = openAreasOf(image);
      assert.equal(areas.station, true, image);
      assert.ok(roomEffectsOf(zone).includes('cloud'), zone);
      // SL5 owns this single painting. Validate its rings too once SL5 is present.
      if (roomPictureStem(image) === 'th-lan-v2' && !areas.cloud) {
        t.diagnostic('th-lan-v2 still awaits the separate SL5 silhouette');
        continue;
      }
      assert.notEqual(areas, ROOM_AREA_FAMILIES.WIDE, image);
      const [outline] = areas.cloud;
      assert.ok(outline.length > 12 && outline.some(([,v]) => v < .4), image);
      for (const ring of areas.cloud) {
        assert.ok(ring.length >= 3 && ring.every(([u,v]) => u >= 0 && u <= 1 && v >= 0 && v <= 1), image);
      }
      const shape = JSON.stringify(areas.cloud);
      assert.ok(!shapes.has(shape), image);
      shapes.add(shape);
      const inside = point => areas.cloud.filter(r => polygonContains(r, point)).length % 2 === 1;
      assert.ok(inside([.5,.65]), image);
      assert.ok(!inside([.04,.98]), image);
    }
  }
  for (const [stem, point] of Object.entries({
    'th-sawan':[.50,.25], 'asia-krajok':[.50,.17], 'west-dab':[.47,.12], 'cyberhell-sawan':[.53,.27],
  })) {
    assert.equal(openAreasOf(stem).cloud.filter(r => polygonContains(r, point)).length % 2, 0, stem);
  }
});

test('RS1 lightning lights the full top surface, drops on pause or lock and never reaches covered rooms', () => {
  const box = {ox:0, oy:0, w:800, h:450};
  for (const bgSrc of ['cyberhell-krata.webp', 'tea-cyberhell-recovery.webp', 'interior.webp']) {
    const station = bgSrc.startsWith('cyberhell-');
    const fx = makeRoomFx({zone:'cyberhell', bgSrc, enabled:() => true});
    fx.update(box, 0);
    const {air, sky} = fx.layers();
    assert.equal(!!sky, station);
    assert.equal(!!air.mask, !station);
    const flashes = [];
    air.ctx.fillRect = (...rect) => {
      if (air.ctx.fillStyle === '#d7eaff') flashes.push(rect);
    };
    let time = 0;
    while (!flashes.length && time < 4200) fx.update(box, time += 60);
    assert.equal(!!flashes.length, station, bgSrc);
    if (station) {
      assert.deepEqual(flashes[0], [0, 0, air.cv.width, air.cv.height]);
      for (const pause of [{gamePaused:true}, {paused:true}]) {
        fx.update(box, ++time, pause);
        assert.equal(fx.topSurface(), null);
        assert.equal(fx.surface(), null);
        fx.update(box, ++time);
        assert.equal(fx.topSurface(), air.cv);
        assert.equal(flashes.length, 1, 'interrupted strike is not replayed');
      }
      for (let end = time + 5500; time < end; time += 60) fx.update(box, time);
      assert.ok(flashes.length > 1, 'future strikes still fire');
    }
    fx.destroy();
  }
});
