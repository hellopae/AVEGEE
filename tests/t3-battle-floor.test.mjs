// T3 / BT2 (owner 17 Dec 2569): nobody stands above the floor of a battle picture - on the fence, on the wall - in any battle scene of any zone.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { BATTLE_FLOORS, floorEntry, floorLine, minDy } from '../src/battle-floor.js';
import { battleBackground, BATTLE_BIOMES, COLOSSEUM_BACKGROUND } from '../src/battle-background.js';
import { themeBackground, THEME_ZONES } from '../src/theme-assets.js';
import { roomBackground } from '../src/zone-rooms.js';
import { planTurnStep } from '../src/battle-turn-step.js';
import { planDash } from '../src/battle-dash.js';

const ZONES = ['th', 'asia', 'west', 'cyberhell'];

/** every picture the game can put behind a fight */
function allBattleBackgrounds() {
  const set = new Set([COLOSSEUM_BACKGROUND, 'img/z1-events/bg-cave-asia.webp']);   // colosseum bouts, the water cave
  for (const zone of ZONES) {
    for (const kind of ['mob', 'zoneBoss', 'frontier', 'frontierBreach', 'zoneEvent', 'soul', 'yama'])
      for (const extra of [{}, { sceneBiome:'cave' }, { sceneBiome:'border' }, { dungeonToken:'x:y:0' }, ...BATTLE_BIOMES.map(sceneBiome => ({ sceneBiome }))])
        set.add(battleBackground(zone, { kind, ...extra }, { x:600, y:600 }));
    set.add(battleBackground(zone, { kind:'mob' }, { x:550, y:600 }));
    set.add(battleBackground(zone, { kind:'mob' }, { x:3480, y:740 }));
    set.add(battleBackground(zone, { kind:'mob' }, { x:3450, y:1830 }));
    set.add(battleBackground(zone, { kind:'mob' }, { x:1920, y:1250 }));
    for (const kind of ['arena', 'frontier']) set.add(themeBackground(zone, kind));
    set.add(roomBackground(zone, 'dab'));                                           // sword practice (room.practice is only in the dab yard)
  }
  // challenge camps carry their own picture (frontier-layout-*.js: challengeCamp.battleBackground)
  for (const f of readdirSync(new URL('../src/', import.meta.url)).filter(n => /^frontier-layout-.*\.js$/.test(n)))
    for (const m of readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8').matchAll(/"battleBackground":"([^"]+)"/g)) set.add(m[1]);
  set.delete(undefined); set.delete(null);
  return [...set];
}

test('T3 BT2: every battle background the game can pick has a floor line (a new picture without a row fails here)', () => {
  const all = allBattleBackgrounds();
  assert.ok(all.length >= 18, `found ${all.length} backgrounds`);
  for (const bg of all) assert.ok(floorEntry(bg), `no floor row for ${bg} - add it to src/battle-floor.js`);
});

test('T3 BT2: the table matches the real files (size) and holds sane numbers', () => {
  for (const [url, e] of Object.entries(BATTLE_FLOORS)) {
    assert.ok(existsSync(new URL(`../${url}`, import.meta.url)), `${url} exists`);
    assert.ok(e.top > .1 && e.top < .7, `${url} top ${e.top} is a floor edge, not a corner of the picture`);
    assert.ok(e.w > 0 && e.h > 0);
  }
});

test('T3 BT2: floorLine follows how the stage draws the picture (cover + centre) at desktop, wide, tall and phone sizes', () => {
  const url = 'img/map-zone1/arena-v1.webp', e = BATTLE_FLOORS[url];
  // the picture's own aspect: the line is simply top * height
  assert.ok(Math.abs(floorLine(url, 1672, 941) - e.top * 941) < 1e-6);
  // taller than the picture (phone, 390x844): scaled by height, cropped left / right -> the line stays at top * height
  assert.ok(Math.abs(floorLine(url, 390, 844) - e.top * 844) < 1e-6);
  // wider than the picture: scaled by width, top / bottom cropped equally -> the line moves down the stage by the crop
  const wide = floorLine(url, 1792, 760), s = 1792 / e.w, drawn = e.h * s;
  assert.ok(Math.abs(wide - ((760 - drawn) / 2 + e.top * drawn)) < 1e-6);
  assert.equal(floorLine('img/not-a-battle-picture.webp', 800, 450), null);
  assert.equal(floorLine(url, 0, 0), null);
  assert.equal(floorEntry(`url("${url}")`), e, 'reads the computed style form too');
  // the colosseum: enlarged 210 % and shifted (ui.js arenaCrop)
  const col = BATTLE_FLOORS[COLOSSEUM_BACKGROUND];
  assert.ok(Math.abs(floorLine(COLOSSEUM_BACKGROUND, 1000, 500) - (500 * (1 - 2.1) * .51 + col.top * 2.1 * 500)) < 1e-6);
});

test('T3 BT2: the turn step never lifts the feet above the floor line, even when only a high row is free of obstacles', () => {
  const active = { l:100, r:140, t:200, b:300 };                         // feet at 300
  const wall = { l:100, r:260, t:240, b:330 };                           // blocks the low rows, the player would be sent up
  for (const floorY of [null, 250, 280, 300, 320]) {
    const step = planTurnStep({ active, others:[wall], foes:[], base:{ x:20, y:-30 }, gap:6, bounds:{ l:0, t:0, r:1000, b:1000 }, floorY });
    if (floorY != null) assert.ok(300 + step.y >= floorY - 1e-9, `floorY ${floorY}: feet ${300 + step.y}`);
  }
  // free stage: the old behaviour (a base step up by 30) is kept when it is above the floor line already
  const free = planTurnStep({ active, base:{ x:20, y:-30 }, bounds:{ l:0, t:0, r:1000, b:1000 }, floorY:250 });
  assert.deepEqual([free.x, free.y], [20, -30]);
  // the same slot with a floor line just under its feet: the step goes sideways only
  const flat = planTurnStep({ active, base:{ x:20, y:-30 }, bounds:{ l:0, t:0, r:1000, b:1000 }, floorY:300 });
  assert.equal(flat.y, 0); assert.equal(flat.x, 20);
  // no floorY = exactly what it was
  const old = planTurnStep({ active, others:[wall], base:{ x:20, y:-30 }, bounds:{ l:0, t:0, r:1000, b:1000 } });
  assert.ok(old.y < 0);
});

test('T3 BT2: a dash / rush never ends with the runner\'s feet above the floor line (tall target, combo lift, a target standing high)', () => {
  const runner = { l:100, r:140, t:300, b:400 };
  const tallFoe = { l:600, r:700, t:140, b:420 };                         // 280 tall: the combo lift would raise the runner by (280-100)*.4 = 72
  const combo = { kind:'yama', zone:'th', combo:true, targetSrc:'img/z1-events/boss-khunphaen-th.webp' };
  const free = planDash(runner, tallFoe, 8, combo);
  assert.ok(400 + free.y < 400, 'unclamped, the combo lifts him (the reason for the clamp)');
  for (const floorY of [380, 395, 400, 410]) {
    const d = planDash(runner, tallFoe, 8, combo, floorY);
    assert.ok(400 + d.y >= floorY - 1e-9, `floor ${floorY}: feet ${400 + d.y}`);
    assert.equal(d.x, free.x, 'x is not changed');
  }
  // an enemy rush at a teammate who stands high on the stage: the foe's feet may go as high as the floor line and no higher
  const foe = { l:900, r:1000, t:300, b:420 }, mate = { l:300, r:340, t:150, b:250 };
  const rush = planDash(foe, mate, 6, null, 300);
  assert.ok(420 + rush.y >= 300);
  assert.equal(planDash(foe, mate, 6).y, 250 - 420, 'no floor given = the old maths');
  assert.equal(minDy(400, 390), -10); assert.equal(minDy(400, null), -Infinity);
});

test('T3 BT2: ui.js reads the floor line for every run of a character, battle-scale.js writes it on the stage', () => {
  const ui = readFileSync(new URL('../src/ui.js', import.meta.url), 'utf8'), scale = readFileSync(new URL('../src/battle-scale.js', import.meta.url), 'utf8');
  assert.match(ui, /const battleFloorY = \(\) =>/);
  assert.equal((ui.match(/planDash\([^;]*battleFloorY\(\)\)/g) || []).length, 3, 'foe rush + first and second measurement of the dash');
  assert.match(ui, /dash\.stop\.minY \?\? -Infinity/, 'alignCombo respects the line too');
  assert.match(scale, /floorLine\(stageBackground\(stage\), sr\.width, sr\.height\)/);
  assert.match(scale, /stage\.dataset\.floorY/);
  assert.match(scale, /floorY \}\)\);/, 'planTurnStep gets the line');
});
