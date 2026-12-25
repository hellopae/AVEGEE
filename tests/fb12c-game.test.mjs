// FB12-C (owner 25 Dec, evening): four fixes, one test each at least.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

globalThis.localStorage ??= { getItem:() => null, setItem() {}, removeItem() {} };

test('Y1: on the zone 3 and zone 4 dais Yama stands down and left of the throne; zones 1, 2 and the camera are as before', async () => {
  const { stagePlaces, DAIS_BACK, DAIS_HERO, DAIS_NIRA } = await import('../src/talk-stage.js');
  const { daisFloorAt, DAIS_GEOMETRY } = await import('../src/town-dais-geometry.js');
  const { TOWN_DAIS, applyTownZoneLayout } = await import('../src/town-layout.js');
  // floor = whose drawing is walked on; zone = whose own step for Yama is used ('' = the plain straight-back step every zone had)
  const at = (zone, floor = zone, ids = ['soul', 'nira']) => stagePlaces({ ids, hero:DAIS_HERO, nira:DAIS_NIRA, dais:true, zone,
    canStand:(applyTownZoneLayout(floor), (x, y) => daisFloorAt(x, y, floor, TOWN_DAIS) && y < 1000) });
  assert.deepEqual(at('asia').hero, { x:1823, y:961 }, 'zone 2 unchanged');
  assert.deepEqual(at('th').hero, { x:DAIS_HERO.x + DAIS_BACK.yama[0], y:DAIS_HERO.y + DAIS_BACK.yama[1] }, 'zone 1 unchanged');
  for (const [zone, spot, was] of [['west', { x:1815, y:960 }, { x:1840, y:962 }], ['cyberhell', { x:1818, y:950 }, { x:1840, y:942 }]]) {
    const places = at(zone), old = at('', zone);
    assert.deepEqual(old.hero, was, zone + ': where he stood before');
    assert.deepEqual(places.hero, spot, zone);
    assert.ok(daisFloorAt(spot.x, spot.y, zone, TOWN_DAIS), zone + ': on walkable floor');
    // his whole body (about 17 map units wide) is left of the throne's footprint on that drawing
    const scale = 1536 / TOWN_DAIS.w, throne = DAIS_GEOMETRY[zone].solids[0];
    assert.ok((spot.x + 8.5 - TOWN_DAIS.x) * scale + 768 < throne[0], zone + ': beside the throne, not on it');
    assert.deepEqual(places.framed, was, zone + ': the camera frames the spot it framed before');
    for (const p of places) {
      assert.ok(Math.hypot(p.x - spot.x, (p.y - spot.y) * 1.6) > 30, `${zone}: ${p.id} is not on him`);
      const before = old.find(one => one.id === p.id);
      assert.deepEqual([p.x, p.y], [before.x, before.y], `${zone}: ${p.id} keeps their place`);
    }
  }
});
