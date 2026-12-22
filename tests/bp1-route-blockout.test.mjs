import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {routeRow} from '../src/route-geometry.js';
import {junctionLayout} from '../src/route-blockout/layout.js';
import {junction} from '../src/route-blockout/th-asia.js';
import {mesh} from '../src/route-blockout/mesh.js';
import {baked} from '../src/route-blockout/baked.js';
import {stripPiece,compareSceneryDepth} from '../src/route-scenery.js';
import * as original from '../src/dungeon-view.js';

const row=routeRow('th:asia');
const baseline=structuredClone({walkMask:row.walkMask,layers:row.scenery.layers});
const patched=junctionLayout(row,'?blockout=1');
const location=globalThis.location;
globalThis.location={search:'?blockout=1'};
const view=await import('../src/dungeon-view.js?bp1');
if(location===undefined)delete globalThis.location;
else globalThis.location=location;
const nav=view.dungeonNavigation(),legacy=original.dungeonNavigation();
const [left,top,right,bottom]=junction.bounds;
const point=(x,y)=>[x/nav.cols,y/nav.rows];
const {solids}=mesh(junction);

test('BP1 is opt-in, retains the owner mask outside the frame and only clips crossing architecture',()=>{
  for(const query of ['', '?blockout=0','?blockout=true']){
    const off=junctionLayout(row,query);
    assert.deepEqual(off.walkMask,baseline.walkMask);
    assert.deepEqual(off.scenery.layers,baseline.layers);
  }
  for(const id of ['asia:west','west:cyberhell']){
    assert.equal(junctionLayout(routeRow(id),'?blockout=1'),routeRow(id));
  }
  assert.equal(patched.scenery.tiles,row.scenery.tiles);
  assert.deepEqual(patched.scenery.layers.filter(p=>p.exclude).map(p=>p.exclude),Array(3).fill(junction.bounds));
  let changed=0;
  for(let i=0;i<nav.cells.length;i++){
    if(nav.cells[i]===legacy.cells[i])continue;
    const x=i%nav.cols,y=Math.floor(i/nav.cols);
    assert.ok(x>=left&&x<right&&y>=top&&y<bottom,[x,y].join());
    changed++;
  }
  assert.ok(changed>0);
});

// Independent point-in-polygon oracle for ground bases and projected faces.
function inside(x,y,poly){
  let hit=false;
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const [a,b]=poly[i],[c,d]=poly[j];
    if((b>y)!==(d>y)&&x<a+(y-b)*(c-a)/(d-b))hit=!hit;
  }
  return hit;
}

function projected(x,y,face){
  if(inside(x,y,face))return true;
  return face.some(([a,b],i)=>{
    const [c,d]=face[(i+1)%face.length],dx=c-a,dy=d-b;
    const t=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy||1)));
    return Math.hypot(a+t*dx-x,b+t*dy-y)<=Math.SQRT2/3;
  });
}

test('BP1 every four units: foot clearance, floor coverage and follower placement',()=>{
  const bases=solids.flatMap(o=>o.bases);
  let count=0;
  for(let y=top;y<bottom;y+=4)for(let x=left;x<right;x+=4){
    const p=point(x+.5,y+.5);
    if(!nav.walkable(p))continue;
    count++;
    assert.ok(junction.floors.some(f=>inside(x+.5,y+.5,f.polygon)),[x,y].join());
    for(const dx of [-6,0,6])for(const dy of [-3,0,3]){
      assert.ok(!bases.some(b=>inside(x+.5+dx,y+.5+dy,b)),[x,y].join());
    }
  }
  assert.ok(count>1500);
  for(const p of [[989,324],[1002,329],[1028,327],[850,393],[827,389],[1033,311],[1104,331]]){
    const snapped=view.dungeonSnap(point(...p));
    assert.ok(nav.walkable(snapped));
    assert.ok(nav.walkable(view.dungeonFollowerRest(snapped)));
  }
});

test('BP1 real PNG alpha stays on projected solids, and each railing sorts on both sides of its base',()=>{
  // Read the shipped alpha channels, not the polygons as a proxy for the cutouts.
  const pixels=execFileSync('python3',['-c',`
from PIL import Image
import sys
for path in sys.argv[1:]:
    with Image.open(path) as image:
        sys.stdout.buffer.write(image.getchannel("A").tobytes())
`,...baked.layers.map(l=>l.src)],{maxBuffer:4_000_000});
  let start=0,covered=0,front=0;
  const alpha=[];
  assert.deepEqual(baked.layers.map(p=>p.id),solids.map(o=>o.id));
  for(const layer of baked.layers){
    const {id,x,y,w,h,stripDepth}=layer;
    const end=start+w*h*9,mask=pixels.subarray(start,end);
    start=end;
    assert.ok(mask.includes(255),id);
    assert.ok(x>=left&&y>=top&&x+w<=right&&y+h<=bottom,id);
    const opaque=(u,v)=>u>=x&&v>=y&&u<x+w&&v<y+h&&
      mask[Math.floor(3*(v-y))*3*w+Math.floor(3*(u-x))]>0;
    alpha.push(opaque);
    const obj=solids.find(o=>o.id===id);
    const faces=obj.faces.map(face=>face.map(([gx,gy,z])=>[gx,gy-z]));
    const strips=stripDepth&&stripPiece({x,w},stripDepth,w,1);
    for(let u=left;u<right;u+=4)for(let v=top;v<bottom;v+=4){
      if(opaque(u,v)){
        // Up to one artwork pixel at polygon edges due to integer rasterization.
        assert.ok(faces.some(f=>projected(u,v,f)),[id,u,v].join());
      }
      if(!strips||u<x||u>=x+w)continue;
      const i=obj.line.findIndex(([gx])=>gx>u);
      if(i<1)continue;
      const [a,b]=obj.line[i-1],[c,d]=obj.line[i],base=b+(u-a)*(d-b)/(c-a);
      const strip=strips.find(s=>s.x<=u&&u<s.x+s.w);
      assert.ok(Math.abs(strip.depth-base)<=2.1,id);
      if(Math.abs(v-base)<=2.1||Math.abs(v-base)>12)continue;
      // A standing sprite spans [feet-32,feet]. Check actual overlap with
      // an opaque rail pixel before testing the game's painter order.
      const hit=Array.from({length:33},(_,j)=>opaque(u,v-j)).some(Boolean);
      if(!hit)continue;
      const drawsOver=compareSceneryDepth(strip.depth,v,true,false)>0;
      assert.equal(drawsOver,v<base,[id,u,v].join());
      if(drawsOver)covered++;else front++;
    }
  }
  assert.equal(start,pixels.length);
  assert.ok(covered>100&&front>100);
  // Bare paving measured from the source image, including both sides of the
  // lotus finial, the old diagonal tower margin, and the medallion on the deck.
  for(const [x,y] of [[827,389],[809,393],[823,394],[833,396],[850,388],[899,366],
    [986,307],[1022,310],[1033,273],[1036,285],[1043,262],[1104,331],[1118,352],[1142,370]]){
    assert.ok(!alpha.some(has=>has(x,y)),[x,y].join());
  }
  for(const [x,y] of [[815,399],[851,396],[934,371],[1006,314],[1032,326],[1067,291]]){
    assert.ok(alpha.some(has=>has(x,y)),[x,y].join());
  }
});

test('BP1 paths reach the gate and cross all three junction seams in both directions',()=>{
  const west=point(765,383),east=point(1165,370),north=point(858,54);
  for(const [from,to] of [[view.dungeonPoint(0),view.dungeonPoint(1)],[west,east],[east,west],
    [west,north],[north,west],[north,east],[east,north]]){
    const path=view.dungeonPath(from,to);
    assert.ok(path.length>0);
    let at=from;
    for(const next of path){
      assert.ok(view.dungeonSegmentClear(at,next));
      at=view.dungeonMove(at,next);
      assert.deepEqual(at,next);
    }
    assert.deepEqual(at,to);
  }
});
