import assert from 'node:assert/strict';
import {routeRow} from '../../../../src/route-geometry.js';
import {routeMerchant} from '../../../../src/route-merchant.js';
import {junctionLayout} from '../../../../src/route-blockout/layout.js';
import {createGame} from '../../../../src/game.js';
import {beginDungeon,initializeZoneTravel} from '../../../../src/zone-travel.js';
import {regions} from '../../../../src/route-blockout/regions.js';
import {patches} from '../../../../src/route-blockout/baked.js';
globalThis.location={search:'?blockout=1'};
const v=await import('../../../../src/dungeon-view.js');
const n=v.dungeonNavigation(),row=routeRow('th:asia'),g=createGame();
g.save=()=>{};g.onChange=()=>{};g.bossCleared.th=true;
initializeZoneTravel(g);beginDungeon(g,'asia');
const pt=(x,y)=>[x/n.cols,y/n.rows];
const start=v.dungeonPoint(0);
const pos=p=>p.map((x,i)=>+(x*(i?n.rows:n.cols)).toFixed(3));
function travel(a,b){
 let at=a;
 const route=v.dungeonPath(a,b);
 for(const end of route){
  assert.ok(n.clear(at,end));
  const begin=at,dx=end[0]-at[0],dy=end[1]-at[1];
  const count=Math.ceil(Math.hypot(dx*1672,dy*941)/1.5);
  for(let k=1;k<=count;k++){
   const next=k===count?end:[begin[0]+dx*k/count,begin[1]+dy*k/count];
   at=v.dungeonMove(at,next);
   assert.deepEqual(at,next);
  }
 }
 assert.deepEqual(at,b);
 return route.length
}
console.log('from',pos(start),'to and back, steps <=1.5');
for(const [name,p] of [['Gate',v.dungeonPoint(1)],['Camp',row.challengeCamp.position],['Rest',row.restPavilion.position],['Nira',row.restPavilion.companion],['Guide',v.dungeonGuideAnchor(g)],['Merchant',routeMerchant(row.id)],...v.dungeonEnemyPositions(g).map(e=>[e.id,e.anchor]),['West court',pt(312,450)],['North road',pt(895,65)],['Dock',pt(823,896)],['Cave',pt(829,648)],['Bridge end',pt(1663,852)]])console.log(name,pos(p),travel(start,p),travel(p,start))
for(const dir of [row.corridor,[...row.corridor].reverse()])for(let i=1;i<dir.length;i++)travel(dir[i-1],dir[i]);
console.log(row.corridor.length,'centerline vertices both directions');
let samples=0;
for(let y=.5;y<n.rows;y+=4)for(let x=.5;x<n.cols;x+=4)if(n.walkable(pt(x,y)))samples++;
console.log({samples});
const before=structuredClone(row),on=junctionLayout(row,'?blockout=1'),off=junctionLayout(row,'?blockout=0');
assert.deepEqual(before.scenery.layers,off.scenery.layers);assert.deepEqual(before.walkMask,off.walkMask)
console.log('flag off identical',off.scenery.layers.length,off.walkMask.runs.length)
console.log('active layers',on.scenery.layers.length,'background details',on.scenery.detail.length);
for(const l of on.scenery.detail)console.log('detail',l.src.split('/').pop(),l.x,l.y,l.x+l.w,l.y+l.h)
for(const [name,r] of Object.entries(regions))console.log(name,r.floors.length,r.rails.length,r.posts.length,patches.find(p=>p.name===name).layers.length);
