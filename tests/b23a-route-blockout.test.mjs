import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {routeRow} from '../src/route-geometry.js';
import {routeMerchant} from '../src/route-merchant.js';
import {RYUJIN} from '../src/z2b-ryujin.js';
import {initializeZoneTravel,beginDungeon} from '../src/zone-travel.js';
import {asiaWest} from '../src/route-blockout/asia-west.js';
import {mesh} from '../src/route-blockout/mesh.js';
import {baked,cover} from '../src/route-blockout/asia-west-baked.js';
import {heroSilhouette} from '../src/route-blockout/layout.js';
import {stripPiece,compareSceneryDepth} from '../src/route-scenery.js';

const id='asia:west',row=routeRow(id),start=row.corridor[0];
const baseline=structuredClone(row);
const before=await import('../src/dungeon-view.js');
const old=before.dungeonNavigation(id);
const location=globalThis.location,Image=globalThis.Image;
globalThis.location={search:'?blockout=1'};
const view=await import('../src/dungeon-view.js?b23a');
if(location===undefined)delete globalThis.location;
else globalThis.location=location;
const decoded=[];
globalThis.Image=class {async decode(){decoded.push(this.src);}};
assert.equal(view.prepareDungeonRoute('th:asia'),null);
assert.equal(view.prepareDungeonRoute('west:cyberhell'),null);
assert.equal(before.prepareDungeonRoute(id),null);
const original=view.dungeonNavigation(id);
assert.deepEqual(decoded,[]);
await Promise.all([view.prepareDungeonRoute(id),view.prepareDungeonRoute(id)]);
if(Image===undefined)delete globalThis.Image;
else globalThis.Image=Image;
const nav=view.dungeonNavigation(id);
const {cols,rows}=nav,point=(x,y)=>[x/cols,y/rows];
const {solids}=mesh(asiaWest);
const [,,right,bottom]=asiaWest.bounds;

test('B23a loads on route entry only, keeps the owner data and both seam crossings',()=>{
  assert.deepEqual(decoded,[baked.atlas]);
  assert.equal(view.prepareDungeonRoute(id),null);
  assert.deepEqual(original.cells,old.cells);
  assert.deepEqual(row,baseline);
  for(const route of ['th:asia','west:cyberhell']){
    assert.deepEqual(view.dungeonNavigation(route).cells,before.dungeonNavigation(route).cells);
  }
  const seen=new Uint8Array(cols*rows),queue=[nav.index(start)];
  seen[queue[0]]=1;
  for(const i of queue)for(const j of [i-1,i+1,i-cols,i+cols]){
    if(seen[j]||!nav.cells[j]||Math.abs(i%cols-j%cols)>1)continue;
    seen[j]=1;
    queue.push(j);
  }
  assert.deepEqual(seen,nav.cells);
  let changes=0;
  for(let i=0;i<nav.cells.length;i++){
    if(nav.cells[i]!==old.cells[i]){
      assert.ok(i%cols<right&&i/cols<bottom);
      changes++;
    }
    if(nav.cells[i])assert.ok(Number.isFinite(nav.cellProgress[i]));
  }
  assert.ok(changes>10000);
  for(let y=0;y<rows;y++)assert.equal(nav.cells[y*cols+869],old.cells[y*cols+870],String(y));
  assert.ok(nav.clear(point(862,367),point(892,367)));
  assert.ok(nav.clear(point(858,690),point(900,690)));
});

function inside(x,y,poly){
  let hit=false;
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const [a,b]=poly[i],[c,d]=poly[j];
    if((b>y)!==(d>y)&&x<a+(y-b)*(c-a)/(d-b))hit=!hit;
  }
  return hit;
}

test('B23a 4-unit survey of solid bases, full 12 × 6 foot and open stair treads',()=>{
  const bases=solids.flatMap(o=>o.bases);
  let samples=0;
  for(let y=.5;y<rows;y+=4){
    const band=bases.filter(b=>b.some(p=>p[1]>=y-3)&&b.some(p=>p[1]<=y+3));
    for(let x=.5;x<right;x+=4){
      if(!nav.walkable(point(x,y)))continue;
      samples++;
      assert.ok(asiaWest.floors.some(f=>inside(x,y,f.polygon)),[x,y].join());
      for(const base of band){
        if(base.every(p=>p[0]<x-6)||base.every(p=>p[0]>x+6))continue;
        // Separating axes of the convex plinth and the rectangular foot.
        assert.ok(base.some(([a,b],i)=>{
          const [c,d]=base[(i+1)%base.length],u=d-b,v=a-c;
          const dist=u*(x-a)+v*(y-b),radius=6*Math.abs(u)+3*Math.abs(v);
          return Math.abs(dist)>=radius&&base.every(([l,t])=>dist*((l-a)*u+(t-b)*v)<=0);
        }),[x,y,JSON.stringify(base)].join());
      }
    }
  }
  assert.ok(samples>5500);
  // Across the flight, including both outer lanes between the four newels.
  for(let i=0;i<=12;i++){
    const a=point(755+4*i,398+3*i),b=point(804+4*i,368+2.5*i);
    assert.ok(nav.clear(a,b),String(i));
    assert.deepEqual(nav.move(a,b),b);
    assert.deepEqual(nav.move(b,a),a);
  }
});

function projects(x,y,face){
  if(inside(x,y,face))return true;
  return face.some(([a,b],i)=>{
    const [c,d]=face[(i+1)%face.length],dx=c-a,dy=d-b;
    const t=Math.min(1,Math.max(0,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy||1)));
    return Math.hypot(a+t*dx-x,b+t*dy-y)<=1;
  });
}

test('B23a WebP alpha follows the projected faces, with the right depth on both banks every 4 units',()=>{
  const pixels=execFileSync('python3',['-c',`
import sys
from PIL import Image
im=Image.open(sys.argv[1])
assert im.format=="WEBP"
sys.stdout.buffer.write(im.getchannel("A").tobytes())
`,baked.atlas],{maxBuffer:4000000});
  const alpha=(p,x,y)=>pixels[(p.source[1]+y-p.y)*right+p.source[0]+x-p.x];
  const painted=new Set();
  let front=0,behind=0;
  assert.deepEqual(baked.layers.map(p=>p.id),solids.map(s=>s.id));
  for(const [k,p] of baked.layers.entries()){
    const solid=solids[k],faces=solid.faces.map(f=>f.map(([x,y,z])=>[x,y-z]));
    const strips=p.stripDepth&&stripPiece(p,p.stripDepth,p.w,1);
    if(!strips)assert.equal(p.depth,solid.depth);
    let count=0;
    for(let x=p.x;x<p.x+p.w;x++){
      for(let y=p.y;y<p.y+p.h;y++){
        if(!alpha(p,x,y))continue;
        count++;
        painted.add(y*cols+x);
        if(x%4===0&&y%4===0)assert.ok(faces.some(f=>projects(x+.5,y+.5,f)),[p.id,x,y].join());
      }
      if(!strips||x%4)continue;
      const j=solid.line.findIndex(([a])=>a>x);
      if(j<1)continue;
      const [a,b]=solid.line[j-1],[c,d]=solid.line[j];
      const depth=b+(x-a)*(d-b)/(c-a);
      const strip=strips.find(s=>s.x<=x&&x<s.x+s.w);
      assert.ok(Math.abs(depth-strip.depth)<=2.001,p.id);
      for(let y=Math.floor(depth/4)*4-12;y<=depth+12;y+=4){
        if(Math.abs(y-depth)<=2.001)continue;
        if(!Array.from({length:32},(_,i)=>y-i).some(v=>v>=p.y&&v<p.y+p.h&&alpha(p,x,v)))continue;
        const covers=compareSceneryDepth(strip.depth,y,true,false)>0;
        assert.equal(covers,y<depth,[p.id,x,y].join());
        if(covers)behind++;else front++;
      }
    }
    assert.ok(count>0,p.id);
  }
  assert.ok(front>500&&behind>200);
  // Bare paving and definite occluders read independently from the V5 painting.
  for(const [x,y] of [[180,154],[220,202],[302,205],[267,235],[383,290],[450,310],[600,388],
    [693,428],[760,410],[800,395],[825,380],[695,244],[646,220],[242,422],[342,480],
    [480,477],[610,462],[802,696],[855,689]])assert.ok(!painted.has(y*cols+x),[x,y].join());
  for(const [x,y] of [[158,151],[143,229],[185,247],[225,255],[315,285],[352,328],[454,358],
    [555,422],[750,455],[807,437],[836,419],[697,259],[623,217],[263,437],[439,490],
    [480,490],[529,493],[760,730]])assert.ok(painted.has(y*cols+x),[x,y].join());
});

function travel(from,to,limit=1){
  const path=view.dungeonPath(from,to,id,limit);
  assert.ok(path.length,`no path ${from} → ${to}`);
  let at=from;
  for(const p of path){
    assert.ok(nav.clear(at,p,limit));
    at=nav.move(at,p,limit);
    assert.deepEqual(at,p);
  }
  assert.deepEqual(at,to);
}

test('B23a round trips to the two branches, game anchors, guards and successive encounter limits',()=>{
  const g={zone:'asia',bossCleared:{asia:true},zoneEvents:{}};
  initializeZoneTravel(g);assert.ok(beginDungeon(g,'west'));
  for(let i=1;i<row.corridor.length;i++)assert.ok(nav.clear(row.corridor[i-1],row.corridor[i]),String(i));
  const anchors=[view.dungeonGuideAnchor(g),row.restPavilion.position,row.restPavilion.companion,
    row.boatman.position,[.3797,.2271],routeMerchant(id),row.challengeCamp.position,row.captainCave.position,
    ...row.checkpointVertex.map(i=>row.corridor[i]),...row.patrolProgress.map(k=>view.dungeonPoint(k,id)),
    point(700,429),point(800,396),point(925,345),row.corridor.at(-1)];
  assert.equal(row.checkpointVertex[RYUJIN.checkpoint],27);
  for(const at of anchors){
    assert.ok(nav.walkable(at),String(at));
    travel(start,at);
    travel(at,start);
    assert.ok(nav.walkable(view.dungeonFollowerRest(at,id)));
  }
  for(let t=0;t<60000;t+=333){
    for(const e of view.dungeonEnemyPositions(g,t))assert.ok(nav.clear(e.anchor,e.position),e.id);
  }
  for(const progress of view.dungeonCheckpointProgress(id)){
    const gate=view.dungeonPoint(progress,id),limit=progress-view.DUNGEON_GATE_GAP;
    const near=nav.snap(gate,limit);
    assert.ok(Math.hypot(gate[0]-near[0],gate[1]-near[1])<.045);
    travel(start,near,limit);
    travel(near,start,limit);
    const third=progress===view.dungeonCheckpointProgress(id)[2];
    assert.equal(nav.walkable(gate,limit),third);
    assert.ok(!nav.walkable(row.corridor.at(-1),limit));
  }
});

test('B23a an old save on a plinth recovers to the closest allowed cell, silhouette fades only on the hero',()=>{
  for(const p of [point(224,265),point(313,293),point(552,435)]){
    assert.ok(old.walkable(p)&&!nav.walkable(p),String(p));
    const q=view.dungeonSnap(p,id);
    assert.ok(nav.walkable(q));
    const distance=a=>((a[0]-p[0])*cols)**2+((a[1]-p[1])*rows)**2;
    let min=Infinity;
    for(let i=0;i<nav.cells.length;i++)if(nav.cells[i])min=Math.min(min,distance(nav.point(i)));
    assert.equal(distance(q),min);
  }
  const hero=heroSilhouette({heroCover:cover,walkMask:row.walkMask});
  for(let t=0;t<=200;t+=50)hero(point(145,233),t);
  assert.equal(hero(point(145,233),250),.55);
  for(let t=300;t<=500;t+=50)hero(start,t);
  assert.equal(hero(start,550),0);
});

test('B23a mask draw uses backing pixels, stays on an isolated actor and leaves front feet clear',async t=>{
  const {prepareWest}=await import('../src/route-blockout/asia-west-view.js');
  globalThis.Image=class {async decode(){}};
  t.after(()=>{if(Image===undefined)delete globalThis.Image;else globalThis.Image=Image;});
  const {layout}=await prepareWest(row,old);
  const {clip}=layout.actorMasks();
  const map={x:-30,y:-70,w:cols*2,h:rows*2};
  const bowl=baked.layers.find(p=>p.id==='front-gate');
  for(const y of [233,bowl.depth,bowl.depth+1]){
    const draws=[];
    const ctx={
      save(){},restore(){},resetTransform(){},getTransform:()=>({a:2,d:2,e:-15,f:-20}),
      drawImage(image,u,v,...rest){
        assert.equal(this.globalCompositeOperation,'destination-out');
        if(u===bowl.source[0]&&v===bowl.source[1])draws.push(rest);
      }
    };
    let painted=0;
    const paint=()=>painted++;
    (clip(point(145,y),65,paint,map,true,0)??paint)(ctx);
    assert.equal(painted,1);
    assert.deepEqual(draws,y>bowl.depth?[]:[[bowl.w,bowl.h,4*bowl.x-75,4*bowl.y-160,4*bowl.w,4*bowl.h]]);
  }
  assert.equal(layout.scenery.tiles,row.scenery.tiles);
  for(const p of row.scenery.layers)if(p.x>=870*3||p.sway)assert.ok(layout.scenery.layers.includes(p));
  for(let y=.5;y<bottom;y+=4)for(let x=.5;x<right;x+=4){
    const p=point(x,y);
    assert.equal(layout.snowFloor(x,y),old.walkable(p));
    if(nav.walkable(p)&&old.walkable(p))assert.equal(layout.weatherProgress(p),old.progress(p));
  }
});
