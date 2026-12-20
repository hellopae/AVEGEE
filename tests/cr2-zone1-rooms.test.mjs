import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TH_TERRACES, WIDE_ROOM_ART, wideStationRoom } from '../src/room-art-assets.js';
import { openAreasOf } from '../src/room-open-areas.js';
import { walkSegmentInside } from '../src/room.js';
import { nearRoomExit, roomExit } from '../src/proximity.js';
import { onRoomFloor, polygonContains } from './helpers/room-floor.mjs';

const uv = ([x,y]) => [x/1000,y/535];
// Independent samples on the painted bases, roof and exterior of each room.
const cases = {
  ngiw:{
    bases:[[368,250],[638,250],[76,301],[855,280],[936,300],[793,319],
      [736,331],[905,310],[845,361]],
    roof:[77,94], outside:[500,140], crossing:[[793,295],[793,340]],
  },
  dab:{
    bases:[[442,265],[556,265],[820,315],[365,264],[465,264],[535,264],[635,264]],
    roof:[202,88], outside:[500,100], crossing:[[820,296],[820,335]],
  },
  krajok:{
    bases:[[238,235],[764,232],[119,346],[882,312],[735,329]],
    roof:[322,104], outside:[844,127], crossing:[[735,306],[735,356]],
  },
  sawan:{
    bases:[[330,240],[670,240],[443,245],[558,245],[980,346],[850,311]],
    roof:[127,112], outside:[500,138], crossing:[[443,231],[443,265]],
  },
  lokan:{
    bases:[[732,263],[768,256],[783,256],[711,269],[754,267],[805,264],[672,278],
      [721,306],[751,307],[792,311],[850,310],[922,310],[686,334]],
    roof:[251,79], outside:[60,96], crossing:[[849,295],[849,329]],
  },
  sala:{
    bases:[[740,342]], roof:[500,68], outside:[170,43], crossing:[[740,311],[740,380]],
  },
};

for (const [key,{bases,roof,outside,crossing}] of Object.entries(cases)) {
  const art = WIDE_ROOM_ART.th[key], room = wideStationRoom('th',key);
  const [{poly,holes}] = room.walk;
  const floor = (x,y) => onRoomFloor(room.walk,[x,y]);
  test(`CR2 ${key} connects the entrance, action, crew, training, soul pads and lower exit`,()=>{
    assert.ok(poly.length <= 40);
    const exit = roomExit(key,'th',room);
    assert.ok(!nearRoomExit(room.me,exit));
    const points = [room.me,room.act,room.crew,art.crew,art.trainingApproach,...room.souls,...art.displaySlots];
    if (key === 'lokan') points.push([.432,.54]);
    if (key === 'ngiw') points.push(art.trainingProp, ...[400,500,600].map(x=>uv([x,230])));
    if (key === 'dab' || key === 'sawan' || key === 'ngiw') points.push([room.crew[0]+.13,room.crew[1]]);
    for (const p of points) assert.ok(walkSegmentInside(.5,.67,...p,floor),String(p));
    assert.ok(walkSegmentInside(...room.me,exit.x,exit.y,floor));
    assert.ok(nearRoomExit([.5,.95],exit));
    for (const p of [[.5,.26],[.2,.95],[.8,.95],[.01,.58]]) assert.ok(!floor(...p));
    for (const zone of ['asia','west','cyberhell']) assert.ok(!wideStationRoom(zone,key).walk[0].holes);
  });

  test(`CR2 ${key} blocks each painted base and registers matching depth cutouts`,()=>{
    assert.equal(holes.length,bases.length);
    holes.forEach((ring,i)=>{
      assert.ok(ring.every(p=>polygonContains(poly,p)),String(i));
      assert.ok(polygonContains(ring,uv(bases[i])),String(i));
      assert.ok(!floor(...uv(bases[i])));
    });
    const [a,b] = crossing.map(uv);
    assert.ok(floor(...a) && floor(...b));
    assert.ok(!walkSegmentInside(...a,...b,floor));
    const {front,layers} = TH_TERRACES[room.image];
    for (const {y} of layers) assert.ok(holes.some(h=>Math.max(...h.map(p=>p[1]))===y));
    for (const path of [front,...layers.map(l=>l.src)]) {
      const bytes = readFileSync(new URL('../'+path,import.meta.url));
      assert.equal(bytes.toString('ascii',8,12),'WEBP');
      assert.match(path,new RegExp(`/th-${key}-.*-v[0-9]+\\.webp$`));
    }
  });

  test(`CR2 ${key} casts cloud shadows over the building, floor and steps only`,()=>{
    const {cloud} = openAreasOf(room.image);
    const shaded = p=>cloud.filter(ring=>polygonContains(ring,uv(p))).length%2===1;
    assert.ok(cloud[0].length>20);
    for (const p of [roof,[500,333],[500,511]]) assert.ok(shaded(p),String(p));
    for (const p of [outside,[116,514],[912,515]]) assert.ok(!shaded(p),String(p));
  });
}

test('NG1 the two pavilion roofs receive shadows while the window gaps, cliff and lava stay clear',()=>{
  const {image,walk} = wideStationRoom('th','ngiw');
  const {cloud} = openAreasOf(image);
  const shaded = p=>cloud.filter(ring=>polygonContains(ring,p)).length%2===1;
  for (const p of [[.05,.18],[.96,.16],[.08,.6],[.93,.67],[.5,.97]]) assert.ok(shaded(p),String(p));
  for (const p of [[.06,.32],[.92,.32],[.22,.15],[.5,.2],[.2,.94],[.92,.94]]) {
    assert.ok(!shaded(p),String(p));
    assert.ok(!onRoomFloor(walk,p),String(p));
  }
});
