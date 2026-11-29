import test from 'node:test';
import assert from 'node:assert/strict';
import {mapActorHeight,routeCharacterScale} from '../src/character-scale.js';
import {FRONTIER_WORLD,frontierActorHeight,frontierCameraTarget,FRONTIER_CINEMATIC} from '../src/frontier-view-metrics.js';
test('frontier follow camera uses the approved cinematic close framing on phone and laptop, and scales up (never letterboxes) on a large display',()=>{
 for(const [w,h]of [[390,650],[1280,620]]){
  const cam=frontierCameraTarget(w,h,[.5,.5]);assert.equal(cam.scale,FRONTIER_CINEMATIC.scale);
  assert.equal(frontierActorHeight('yama',cam.scale),mapActorHeight('yama')*.8*.75*routeCharacterScale('th:asia')*cam.scale);
  assert.ok(cam.x<=0&&cam.x>=w-FRONTIER_WORLD.w*cam.scale);
 }
 // O1: the route fills the whole screen, so a display larger than the authored map zooms the map (actors scale with it).
 const big=frontierCameraTarget(2560,1440,[.5,.5]);assert.equal(big.scale,Math.max(2560/FRONTIER_WORLD.w,1440/FRONTIER_WORLD.h)*FRONTIER_CINEMATIC.scale);
 assert.ok(big.x<=1e-9&&big.y<=1e-9&&big.x+FRONTIER_WORLD.w*big.scale>=2560-1e-9&&big.y+FRONTIER_WORLD.h*big.scale>=1440-1e-9);
 assert.equal(frontierActorHeight('yama',big.scale),mapActorHeight('yama')*.8*.75*routeCharacterScale('th:asia')*big.scale);
});
test('overview contains the complete map and scales every actor with the terrain',()=>{
 for(const [w,h]of [[390,650],[1280,620],[2560,1440]]){
  const c=frontierCameraTarget(w,h,[.05,.9],true);
  assert.ok(c.x>=-1e-9&&c.y>=-1e-9);
  assert.ok(c.x+FRONTIER_WORLD.w*c.scale<=w+1e-9);
  assert.ok(c.y+FRONTIER_WORLD.h*c.scale<=h+1e-9);
  assert.equal(frontierActorHeight('nira',c.scale),mapActorHeight('nira')*.8*.75*routeCharacterScale('th:asia')*c.scale);
 }
});

test('frontier decoration trunks stay outside the walkable road',async()=>{
 const {routeRow}=await import('../src/route-geometry.js');
 const {dungeonWalkable}=await import('../src/dungeon-view.js');
 const {layers,size:[width,height]}=routeRow('th:asia').scenery;
 for(const p of layers.filter(p=>p.src.includes('/tree-'))){
  const root=[(p.x+p.w*.56)/width,p.depth/height];
  assert.equal(dungeonWalkable(root),false,`tree trunk ${p.src} at ${root}`);
 }
});
