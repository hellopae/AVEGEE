import './helpers/old-town.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {
  TOWN_PROP_SITES,TOWN_HOUSE_SITES,TOWN_UPPER_BRIDGE_STAIRS,TOWN_UPPER_BRIDGE_LANDING,
  TOWN_LAVA_STAIRS,TOWN_LAVA_LOWER_ROAD,townFloorAt,townContains,townInPolygon
} from '../src/town-layout.js?v=map-review-v6';
import {STATIONS,syncSceneZone} from '../src/data.js';

test('owner map review: the upper bridge landing no longer has blocking tree roots',()=>{
  const removed=[[1421,455],[1482,480],[1540,493],[1584,493],[1436,691]];
  for(const [x,y] of removed)
    assert.equal(TOWN_PROP_SITES.some(p=>p.kind==='tree'&&Math.hypot(p.x-x,p.y-y)<8),false,`${x},${y}`);
  for(const poly of [TOWN_UPPER_BRIDGE_STAIRS,TOWN_UPPER_BRIDGE_LANDING]) {
    const cx=poly.reduce((n,p)=>n+p[0],0)/poly.length,cy=poly.reduce((n,p)=>n+p[1],0)/poly.length;
    assert.equal(townInPolygon(cx,cy,poly),true);
  }
  // Probe both edges and the centre of the complete painted flight.  townContains also checks
  // scenery roots, so this fails if a tree is ever put back over the route.
  for(const [x,y] of [[1055,680],[1080,690],[1140,704],[1250,610],[1360,530],[1390,500],[1450,500],[1470,520]]) {
    assert.equal(townFloorAt(x,y),true,`painted upper stair ${x},${y}`);
    assert.equal(townContains(x,y),true,`upper stair stays clear of props ${x},${y}`);
  }
});

test('owner map review: west-city bridge stairs and east-bank paving stay open without bridging lava',()=>{
  for(const poly of [TOWN_LAVA_STAIRS,TOWN_LAVA_LOWER_ROAD]){
    const cx=poly.reduce((n,p)=>n+p[0],0)/poly.length,cy=poly.reduce((n,p)=>n+p[1],0)/poly.length;
    assert.equal(townInPolygon(cx,cy,poly),true);
    assert.equal(townFloorAt(cx,cy),true,`${cx},${cy}`);
  }
  for(const [x,y]of [[1050,1000],[1100,1020],[1250,1035],[1445,1040],[1360,1190],[1410,1190]]) {
    assert.equal(townFloorAt(x,y),true,`visible paving ${x},${y}`);
    assert.equal(townContains(x,y),true,`visible paving has no hidden blocker ${x},${y}`);
  }
});

test('latest owner lava screenshot: the old lower-road patch cannot open the waterfall',()=>{
  syncSceneZone('th');
  for(const [x,y] of [[900,1150],[950,1150],[1000,1150],[1080,1155]])
    assert.equal(townContains(x,y),false,`lava below bridge ${x},${y}`);
});

test('owner arrows flip the requested Zone 1 facades and reserve the waterfall event clearing',()=>{
  syncSceneZone('th');
  assert.deepEqual(STATIONS.filter(s=>s.flip).map(s=>s.k),['krata','dab','lokan','tea','tarang']);
  assert.equal(TOWN_HOUSE_SITES.length,10);   // Q4-8: the house the canteen replaced is gone
  assert.equal(TOWN_HOUSE_SITES.some(h=>Math.hypot(h.x-3016,h.y-1607)<4),false,'waterfall residence removed');
  // G1 (owner 19 Nov, drawings 1 and 4): the circular arrows turn the house at 1551,1661 back (now false) and the one at 710,1204 round (now true)
  for(const [x,y,flip] of [[1551,1661,false],[2283,1588,true],[710,1204,true]])   // (1536,960) was the old canteen slot; Q4-8 moved the slot
    assert.equal(TOWN_HOUSE_SITES.find(h=>h.x===x&&h.y===y)?.flip,flip,`${x},${y}`);
});

test('map ambience uses shaped leaves, moving clouds, boiling lava and full building shadows',()=>{
  const night=readFileSync(new URL('../src/town-night-effects.js',import.meta.url),'utf8');
  const flow=readFileSync(new URL('../src/town-flow.js',import.meta.url),'utf8');
  const scenery=readFileSync(new URL('../src/town-scenery.js',import.meta.url),'utf8');
  const shade=readFileSync(new URL('../src/town-shade.js',import.meta.url),'utf8');
  const terrain=readFileSync(new URL('../src/town-terrain.js',import.meta.url),'utf8');
  assert.match(night,/export function drawTownClouds/);
  assert.match(night,/bezierCurveTo/,'falling foliage has pointed leaf contours');
  assert.match(flow,/T_BUBBLE/);assert.match(flow,/ellipse\(20,13,15,6\.5/);
  const skin=readFileSync(new URL('../src/zone-skin.js',import.meta.url),'utf8');   // M2: the flame frame names live in the zone skin table
  assert.match(skin,/fx-fire-flame-/,'torches use painted flame frames');
  assert.match(scenery,/flameFor\(activeTownSkin\(\)\.light\.flame\)/,'torch flame comes from the active skin');
  assert.match(scenery,/globalCompositeOperation='lighter'/,'black flame backing blends out');
  assert.match(shade,/\.92(,true)?\)/,'station shadows retain almost the complete facade height');
  assert.match(terrain,/visible\.every\(v=>v\.c\.state==='ready'\)/,'preview and sharp chunks switch atomically');
});

test('owner red overlay keeps lava, river, mountains and off-map ground blocked',()=>{
  for(const [x,y] of [[100,100],[900,1600],[1000,1800],[2800,1000],[800,800],[2800,1800],[3000,300]])
    assert.equal(townContains(x,y),false,`owner blocked ground ${x},${y}`);
});
