// E4 (3 Dec 2026): the effects inside the buildings - the rooms of the four zones (lamps that breathe, floors that follow the painted floor) and the border pavilions / caves.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const fakeCanvas = () => { const c = { width:0, height:0, style:{}, attrs:{}, setAttribute(k, v) { c.attrs[k] = v; }, remove() { c.removed = true; }, getContext:() => ctx2d(c) }; return c; };
const ctx2d = canvas => new Proxy({ canvas, filter:'none', getTransform:() => ({ a:1, d:1, b:0, c:0, e:0, f:0 }), createLinearGradient:() => ({ addColorStop(){} }), createRadialGradient:() => ({ addColorStop(){} }) }, { get:(t, k) => k in t ? t[k] : () => {}, set:(t, k, v) => { t[k] = v; return true; } });
const raf = []; globalThis.requestAnimationFrame = f => raf.push(f); globalThis.cancelAnimationFrame = () => {};
globalThis.document = { documentElement:{}, hidden:false, createElement:() => fakeCanvas() };
globalThis.Image = class { set src(v) {} };
const { openAreasOf, ROOM_AREA_FAMILIES } = await import('../src/room-open-areas.js');
const { makeRoomFx, roomEffectsOf, ROOM_FX, fogOffsets } = await import('../src/room-fx.js');
const { findLightsIn, lightKindOf, lightLevel, LIGHT_SCAN } = await import('../src/room-lights.js');
const { INTERIOR_FX, interiorFxOf, interiorKey, dropAt, glowLevel, mountInteriorFx } = await import('../src/border-interior-fx.js');
const src = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const ZONES = ['th', 'asia', 'west', 'cyberhell'];
const KEYS = ['krata', 'dab', 'lokan', 'ngiw', 'lan', 'sawan', 'tarang', 'sala', 'krajok'];
const pictures = zone => [...KEYS.map(k => ({ k, src:`img/rooms-wide/${zone}-${k}${zone === 'th' && ['krata', 'lan', 'tarang'].includes(k) ? '-v2' : k === 'lokan' ? '-ice-v2' : ''}.webp` })),
  { k:'tea', src:zone === 'th' ? 'img/tea-th-recovery-v2.webp' : `img/tea-${zone}-recovery.webp` }, { k:'canteen', src:zone === 'th' ? 'img/food-art/interior-th.webp' : 'img/food-art/interior.webp' }];

test('every room of every zone has effect data: open areas for the weather AND a zone effect list that lights its lamps', () => {
  for (const zone of ZONES) {
    assert.ok(roomEffectsOf(zone).includes('lights'), `${zone}: the lamps / torches / neon of its rooms breathe`);
    assert.ok(roomEffectsOf(zone).length >= 2, `${zone}: weather and lights`);
    for (const { k, src: s } of pictures(zone)) assert.ok(openAreasOf(s), `${zone}/${k} has open areas (${s})`);
  }
  assert.deepEqual(roomEffectsOf('th'), ['cloud', 'leaves', 'lava', 'lights']); assert.deepEqual(roomEffectsOf('asia'), ['cloud', 'lights']);
  assert.deepEqual(roomEffectsOf('west'), ['cloud', 'snow', 'fog', 'lights']); assert.deepEqual(roomEffectsOf('cyberhell'), ['cloud', 'rain', 'lights']);
});

test('tea houses and canteens: the floor polygon follows the painted floor (inside 0..1, well formed, starts below the back wall, leaves the left rail out)', () => {
  for (const [name, a] of Object.entries({ TEA_TH:ROOM_AREA_FAMILIES.TEA_TH, TEA_ASIA:ROOM_AREA_FAMILIES.TEA_ASIA, TEA_CYBER:ROOM_AREA_FAMILIES.TEA_CYBER, CANTEEN_TH:ROOM_AREA_FAMILIES.CANTEEN_TH, CANTEEN_OTHER:ROOM_AREA_FAMILIES.CANTEEN_OTHER })) {
    assert.ok(a.floor.length >= 8, name + ' polygon'); for (const [u, v] of a.floor) assert.ok(u >= 0 && u <= 1 && v >= .38 && v <= .9, `${name} ${u},${v}`);
    for (const poly of a.outside) for (const [u, v] of poly) assert.ok(u >= 0 && u <= 1 && v >= 0 && v <= 1);
  }
  assert.equal(openAreasOf('img/tea-th-recovery-v2.webp'), ROOM_AREA_FAMILIES.TEA_TH); assert.equal(openAreasOf('img/food-art/interior.webp'), ROOM_AREA_FAMILIES.CANTEEN_OTHER);
  assert.equal(openAreasOf('img/tea-west-recovery.webp').floor, null, 'the closed log hall of zone 3 still has no floor to weather');
  // the old trapezoid reached the rails: no point of the new tea / canteen floors lies on the left rail line (the rail runs from (.04,.43) to (.40,.84) in the th tea picture)
  const railV = u => .43 + (u - .04) * (.84 - .43) / (.40 - .04);
  for (const [u, v] of ROOM_AREA_FAMILIES.TEA_TH.floor) if (u < .4) assert.ok(v <= railV(u) + .12 && v < railV(u) + .2, `th tea point ${u},${v} is on the floor, not on the rail`);
});

test('room-lights: a small bright glowing blob on a dark ground is a light; a field, a streak, a lit surround or a wrong colour is not', () => {
  const W = 60, H = 40, px = (x, y, rgb, a = 255) => { const i = (y * W + x) * 4; d[i] = rgb[0]; d[i + 1] = rgb[1]; d[i + 2] = rgb[2]; d[i + 3] = a; };
  const d = new Uint8ClampedArray(W * H * 4); for (let i = 0; i < d.length; i += 4) { d[i] = 20; d[i + 1] = 18; d[i + 2] = 30; d[i + 3] = 255; }
  const blob = (x0, y0, w, h, rgb) => { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) px(x, y, rgb); };
  blob(8, 8, 4, 5, [255, 225, 130]);        // a flame core (warm)
  blob(30, 8, 4, 4, [150, 245, 255]);       // a neon orb (cool)
  blob(45, 8, 3, 3, [230, 150, 255]);       // a violet lamp
  blob(5, 25, 30, 12, [255, 225, 130]);     // a field of bright (lava / a lit window): far too big
  blob(40, 20, 1, 14, [255, 225, 130]);     // a thin streak
  blob(45, 28, 40, 40, [255, 255, 255]);    // white (snow): no colour
  const warm = findLightsIn(d, W, H, ['warm']); assert.equal(warm.length, 1); assert.equal(warm[0].kind, 'warm');
  assert.ok(warm[0].u > .1 && warm[0].u < .25 && warm[0].v > .2 && warm[0].v < .4, 'at the blob: ' + JSON.stringify(warm[0]));
  assert.deepEqual(findLightsIn(d, W, H, ['cool', 'violet']).map(l => l.kind).sort(), ['cool', 'violet']);
  assert.deepEqual(findLightsIn(d, W, H, ['violet']).map(l => l.kind), ['violet'], 'only the kinds a zone lights');
  const lit = new Uint8ClampedArray(d); for (let i = 0; i < lit.length; i += 4) { lit[i] = lit[i + 1] = lit[i + 2] = 200; }   // the same blob in a bright surround (a blossom in a blossom tree, a lamp on lava): not a lamp
  for (let y = 8; y < 13; y++) for (let x = 8; x < 12; x++) { const i = (y * W + x) * 4; lit[i] = 255; lit[i + 1] = 225; lit[i + 2] = 130; }
  assert.equal(findLightsIn(lit, W, H, ['warm']).length, 0);
  assert.equal(lightKindOf(255, 255, 255), null); assert.equal(lightKindOf(200, 120, 40), null, 'not bright enough to glow'); assert.equal(lightKindOf(255, 225, 130), 'warm');
  assert.ok(findLightsIn(d, W, H, ['warm', 'cool', 'violet'], 2).length === 2, 'capped');
  for (const kind of ['warm', 'cool', 'violet']) for (let i = 0; i < 8; i++) for (let t = 0; t < 30000; t += 337) { const v = lightLevel(kind, i, t); assert.ok(v >= .3 && v <= 1.05, `${kind} level ${v}`); }
  assert.ok(LIGHT_SCAN.cap.cyberhell >= 12 && LIGHT_SCAN.kinds.cyberhell.every(k => k !== 'warm'), 'zone 4: neon only (zone 3: warm; its cool = ice), its lava is not a lamp');
});

test('makeRoomFx with lights: the glow layer exists for every zone, covers the whole picture, nothing is drawn when reduced / switched off, destroy frees it', () => {
  const box = { ox:0, oy:0, w:800, h:450 }, draws = [];
  const ctx = new Proxy({ canvas:{ width:1000, height:600 }, getTransform:() => ({ a:1, d:1, b:0, c:0 }) }, { get:(t, k) => k in t ? t[k] : (...a) => { if (k === 'drawImage') draws.push(a); }, set:() => true });
  for (const zone of ZONES) for (const { k, src: s } of pictures(zone)) {
    const fx = makeRoomFx({ zone, bgSrc:s, reduced:() => false, enabled:() => true }); assert.equal(fx.active, true, `${zone}/${k}`);
    assert.ok(fx.effects.includes('lights')); fx.draw(ctx, box, 1000, { bg:{ naturalWidth:100, naturalHeight:60 } }); assert.ok(fx.layers().glow, `${zone}/${k} glow layer`);
    draws.length = 0; fx.draw(ctx, box, 1100, { bg:{ naturalWidth:100, naturalHeight:60 } });
    for (const [, , , , , x, y, w, h] of draws) assert.ok(x >= 0 && y >= 0 && x + w <= box.w + .001 && y + h <= box.h + .001, 'inside the picture box');
    fx.destroy(); assert.equal(fx.layers().glow, null);
    draws.length = 0; const still = makeRoomFx({ zone, bgSrc:s, reduced:() => true, enabled:() => true }); still.draw(ctx, box, 1000, {}); assert.equal(draws.length, zone === 'west' && still.layers().fog ? 1 : 0, `${zone}/${k} reduced motion: nothing (E7: only the still floor fog of zone 3, painted into the room once)`);
    draws.length = 0; const off = makeRoomFx({ zone, bgSrc:s, reduced:() => false, enabled:() => false }); off.draw(ctx, box, 1000, {}); assert.equal(draws.length, 0, 'weather switch off: nothing');
  }
  assert.ok(ROOM_FX.glowFrameMs >= 40 && ROOM_FX.maxPixels <= 300000, 'the glow is one small layer repainted ~14 Hz');
});

test('border interiors: the three pavilions and the three caves have an effect table that stays inside the picture; the pictures it names are the ones the game opens', () => {
  const ui = src('src/ui.js');
  for (const key of ['zone1-2-v8/rest-pavilion-interior-three', 'zone2-3-v5/rest-interior', 'zone3-4-v3/rest-interior', 'z1-events/bg-cave-th', 'z1-events/bg-cave-asia', 'z1-events/bg-cave-west']) {
    const spec = INTERIOR_FX[key]; assert.ok(spec, key);
    for (const poly of spec.windows) { assert.ok(poly.length >= 3); for (const [u, v] of poly) assert.ok(u >= 0 && u <= 1 && v >= 0 && v <= 1, `${key} window ${u},${v}`); }
    assert.ok(spec.glow.length >= 3, key + ' lamps'); for (const [u, v, r, kind] of spec.glow) { assert.ok(u > 0 && u < 1 && v > 0 && v < 1 && r > 0 && r < .1, `${key} lamp ${u},${v}`); assert.ok(['warm', 'cool'].includes(kind)); }
    assert.ok(Object.keys(spec.air).length >= 1, key + ' has something moving');
    assert.equal(interiorFxOf('img/frontier-route/' + key + '.webp?v=1'), spec);
  }
  assert.equal(interiorKey('img/z1-events/bg-cave-th.webp'), 'z1-events/bg-cave-th'); assert.equal(interiorFxOf('img/nowhere.webp'), null);
  // pavilion pictures: walls stay out of the windows (the middle pillars at u .29-.35 and .65-.71, the roof above v .2, the low wall below v .52)
  for (const key of ['zone1-2-v8/rest-pavilion-interior-three', 'zone2-3-v5/rest-interior', 'zone3-4-v3/rest-interior']) for (const poly of INTERIOR_FX[key].windows) for (const [u, v] of poly) { assert.ok(v >= .2 && v <= .52, `${key} window v ${v}`); assert.ok(!(u > .65 && u < .705), 'no window on the pillar'); }
  assert.match(ui, /interior=snowRoute\?snowDir\+'rest-interior\.webp':dir\+'rest-pavilion-interior-three\.webp'/);
  assert.match(ui, /mountInteriorFx\(scene,scene\.querySelector\('\.pavilion-interior-bg'\),interior\)/); assert.match(ui, /mountInteriorFx\(d\.querySelector\('\.cave-interior-scene'\), d\.querySelector\('\.cave-interior-bg'\), bg\)/);
  const html = src('index.html'); assert.ok(html.includes('"./src/border-interior-fx.js": "./src/border-interior-fx.js?v=') && html.includes('"./src/room-lights.js": "./src/room-lights.js?v='));
  assert.match(src('src/border-interior-fx.js'), /mixBlendMode:blend/); assert.doesNotMatch(src('src/border-interior-fx.js') + src('src/room-lights.js'), /\.filter\s*=\s*`?(brightness|hue|saturate|sepia)/, 'the pictures are never recoloured');
});

test('border interiors: a falling leaf / flake never leaves its opening; lamps breathe within range; reduced motion and the weather switch mount nothing; destroy removes the canvases', () => {
  for (const box of [[.35, .235, .645, .515], [.71, .2, .826, .515]]) for (let i = 0; i < 40; i++) for (let t = 0; t < 40000; t += 1733) {
    const L = dropAt(i, t, box); assert.ok(L.x >= box[0] - 1e-9 && L.x <= box[2] + 1e-9 && L.y >= box[1] - 1e-9 && L.y <= box[3] + 1e-9, `drop ${i} at ${t}: ${L.x},${L.y}`);
  }
  for (const kind of ['warm', 'cool']) for (let i = 0; i < 8; i++) for (let t = 0; t < 20000; t += 313) { const v = glowLevel(kind, i, t); assert.ok(v >= .3 && v <= 1.05, `${kind} ${v}`); }
  // E7: the air canvas is appended to the scene (over the figures), the glow stays behind them (bg.after)
  const mkScene = () => { const kids = []; const scene = { isConnected:true, getBoundingClientRect:() => ({ width:900, height:506 }), append(...n) { kids.push(...n); } }; const bg = { after(...n) { kids.push(...n); } }; return { scene, bg, kids }; };
  const key = 'img/frontier-route/zone2-3-v5/rest-interior.webp';
  let m = mkScene(); assert.equal(mountInteriorFx(m.scene, m.bg, key, { reduced:() => true, enabled:() => true }).active, false); assert.equal(m.kids.length, 0, 'reduced motion: no canvas at all, the picture stays as drawn');
  m = mkScene(); assert.equal(mountInteriorFx(m.scene, m.bg, key, { reduced:() => false, enabled:() => false }).active, false); assert.equal(m.kids.length, 0, 'weather switch off');
  m = mkScene(); assert.equal(mountInteriorFx(m.scene, m.bg, 'img/unknown.webp', { reduced:() => false, enabled:() => true }).active, false);
  m = mkScene(); const fx = mountInteriorFx(m.scene, m.bg, key, { reduced:() => false, enabled:() => true }); assert.equal(fx.active, true); assert.equal(m.kids.length, 2, 'a glow layer and an air layer');
  assert.equal(m.kids[0].style.mixBlendMode, 'screen', 'the glow only adds light'); assert.equal(m.kids[0].attrs['aria-hidden'], 'true');
  raf.length = 0; globalThis.performance ??= { now:() => 0 }; fx.canvases[0].width = 0;
  fx.destroy(); assert.ok(m.kids.every(c => c.removed), 'destroy takes the canvases off'); fx.destroy();
});

test('E7 (owner 3 Dec): the snow / rain of a zone 3 / 4 room is its own surface (laid over the people by the room); sun / leaves / lamps of the other zones stay on the base surface', () => {
  const box = { ox:0, oy:0, w:800, h:450 };
  const ctx = new Proxy({ canvas:{ width:1000, height:600 }, getTransform:() => ({ a:1, d:1, b:0, c:0 }) }, { get:(t, k) => k in t ? t[k] : () => {}, set:() => true });
  for (const zone of ZONES) for (const { k, src: s } of pictures(zone)) {
    const fx = makeRoomFx({ zone, bgSrc:s, reduced:() => false, enabled:() => true }); fx.update(box, 1000, { bg:{ naturalWidth:100, naturalHeight:60 } });
    const top = fx.topSurface(), wet = zone === 'west' || zone === 'cyberhell';
    assert.equal(!!top, wet, `${zone}/${k}: top surface only for snow / rain`);
    if (wet) { assert.notEqual(top, fx.surface(), `${zone}/${k}: not mixed into the base (lamp glow) surface`); assert.equal(top, fx.layers().air.cv); }
    fx.destroy(); assert.equal(fx.topSurface(), null);
  }
  const off = makeRoomFx({ zone:'west', bgSrc:pictures('west')[0].src, reduced:() => true, enabled:() => true }); off.update(box, 1000, {}); assert.equal(off.topSurface(), null, 'reduced motion: no snow');
  const room = src('src/room.js'); assert.match(room, /topLayer/); assert.match(room, /cv\.after\(top\)/, 'the snow canvas sits right after the actor canvas, above it (same z-index, later in the page)');
  assert.match(room, /if \(!backdropCtx\) roomFx\.drawTop\(ctx, box\)/, 'a room without the DOM backdrop blits the snow last');
  assert.match(src('src/border-interior-fx.js'), /scene\.append\(airCv\)/, 'pavilion / cave: the air layer is appended over the figures');
});

test('E7 (owner 3 Dec): zone 3 rooms get a thin floor fog - one baked picture slid across the floor mask; reduced motion keeps only sheltered still fog; the weather switch = none; no floor = no fog', () => {
  const box = { ox:0, oy:0, w:800, h:450 }, calls = [];
  const ctx = new Proxy({ canvas:{ width:1000, height:600 }, getTransform:() => ({ a:1, d:1, b:0, c:0 }) }, { get:(t, k) => k in t ? t[k] : (...a) => { calls.push(k); }, set:() => true });
  const west = pictures('west'), withFloor = west.filter(({ src: s }) => openAreasOf(s)?.floor), noFloor = west.filter(({ src: s }) => !openAreasOf(s)?.floor);
  assert.ok(withFloor.length >= 8 && noFloor.length >= 1, 'most rooms have a floor, the closed tea hall does not');
  for (const { k, src: s } of withFloor) {
    const fx = makeRoomFx({ zone:'west', bgSrc:s, reduced:() => false, enabled:() => true }); fx.update(box, 1000, { bg:{ naturalWidth:100, naturalHeight:60 } }); assert.ok(fx.layers().fog, `west/${k} fog layer`);
    fx.destroy(); assert.equal(fx.layers().fog, null);
    const calm = makeRoomFx({ zone:'west', bgSrc:s, reduced:() => true, enabled:() => true }); calm.update(box, 1000, {}); assert.equal(!!calm.surface(), k === 'canteen', `west/${k} reduced: still fog only at the canteen`); assert.equal(calm.topSurface(), null, 'reduced: no snow');
    const off = makeRoomFx({ zone:'west', bgSrc:s, reduced:() => false, enabled:() => false }); off.update(box, 1000, {}); assert.equal(off.surface(), null, 'weather switch off: no fog');
  }
  for (const { k, src: s } of noFloor) { const fx = makeRoomFx({ zone:'west', bgSrc:s, reduced:() => false, enabled:() => true }); fx.update(box, 1000, {}); assert.equal(fx.layers().fog, null, `west/${k}: no floor, no fog`); }
  for (const zone of ['th', 'asia', 'cyberhell']) assert.ok(!roomEffectsOf(zone).includes('fog'), zone + ' keeps its own weather');
  assert.ok(ROOM_FX.fog.alpha <= .4 && ROOM_FX.fogFrameMs >= 80, 'thin and repainted slowly');
  const a = fogOffsets(0), b = fogOffsets(20000); assert.ok(a.every(n => n >= 0 && n < 1) && b.every(n => n >= 0 && n < 1), 'wrapped'); assert.notEqual(a[0], b[0], 'it drifts'); assert.ok(Math.abs(b[0] - a[0]) < .5, 'slowly');
});
