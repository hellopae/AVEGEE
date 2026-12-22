import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TH_CANTEEN_ROOM as room, canteenServerPoint, walkSegmentInside } from '../src/room.js';
import { canteenCookPose } from '../src/canteen.js';
import { openAreasOf } from '../src/room-open-areas.js';
import { nearRoomExit } from '../src/proximity.js';
import { onRoomFloor, polygonContains } from './helpers/room-floor.mjs';

const uv=(x,y)=>[x/832,y/468];
const floor=(x,y)=>onRoomFloor(room.walk,[x,y]);
test('CT1 terrace connects staff, cook, service and stairs without crossing a counter',()=>{
  const [{poly,holes}]=room.walk;
  assert.ok(poly.length<=40);
  const cook=canteenCookPose({zone:'th',stations:[{def:{k:'canteen'}}]},
    {homeZone:'th',job:{kind:'cook'},arrived:true});
  for(const p of [room.me,...room.spots,cook.point,canteenServerPoint(0),uv(184,224),uv(205,318),uv(682,289)]) {
    assert.ok(walkSegmentInside(...room.act,...p,floor),String(p));
  }
  for(const [i,p] of [uv(488,227),uv(683,249)].entries()){
    assert.ok(polygonContains(poly,p)&&polygonContains(holes[i],p));
    assert.ok(!floor(...p));
  }
  for(const p of [[480,160],[57,280],[725,350],[435,466]])assert.ok(!floor(...uv(...p)));
  for(let d=0;d<110;d++)assert.ok(walkSegmentInside(...canteenServerPoint(d),...canteenServerPoint(d+1),floor),String(d));
  assert.ok(nearRoomExit(canteenServerPoint(110),room.exit));
  assert.ok(!nearRoomExit(room.me,room.exit));
});
test('CT1 cloud stays on the roof, terrace and steps',()=>{
  const [ring]=openAreasOf('img/food-art/interior-th.webp').cloud;
  for(const p of [[490,36],[322,128],[481,305],[721,447]])assert.ok(polygonContains(ring,uv(...p)));
  for(const p of [[144,80],[153,372],[796,353]])assert.ok(!polygonContains(ring,uv(...p)));
});
test('training spot keeps reach detection without a ring or caption',()=>{
  const code=readFileSync(new URL('../src/room.js',import.meta.url),'utf8');
  assert.doesNotMatch(code,/fillText\s*\(\s*['"`]จุดฝึก/);
  assert.match(code,/inReach, inTrainingReach,/);
  assert.doesNotMatch(code,/ready = inTrainingReach\(\)/);
});
