import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {routeRow} from '../src/route-geometry.js';
import {junctionLayout,heroSilhouette} from '../src/route-blockout/layout.js';
import {junction} from '../src/route-blockout/th-asia.js';
import {mesh} from '../src/route-blockout/mesh.js';
import {patches,baked} from '../src/route-blockout/baked.js';
import {stripPiece,compareSceneryDepth,loadRouteScenery,visibleScenery,railRuns,sceneryFaded,sceneryOpacity} from '../src/route-scenery.js';

import {createFrontierNavigation} from '../src/dungeon-navigation.js';
import {regions} from '../src/route-blockout/regions.js';
import {createGame} from '../src/game.js';
import {beginDungeon,initializeZoneTravel} from '../src/zone-travel.js';
import {routeMerchant} from '../src/route-merchant.js';

const row=routeRow('th:asia');
const baseline=structuredClone({walkMask:row.walkMask,layers:row.scenery.layers});
const combined=junctionLayout(row,'?blockout=1');
const location=globalThis.location;
globalThis.location={search:'?blockout=0'};
const original=await import('../src/dungeon-view.js?legacy');
globalThis.location={search:''};   // the shipped default
const view=await import('../src/dungeon-view.js?bp1');
if(location===undefined)delete globalThis.location;
else globalThis.location=location;
const nav=view.dungeonNavigation(),legacy=original.dungeonNavigation();
const [left,top,right,bottom]=junction.bounds;
const point=(x,y)=>[x/nav.cols,y/nav.rows];
const {solids}=mesh(junction);

test('BP1: ?blockout=0 restores the old map; the patch retains the owner mask outside the frame and only clips crossing architecture',()=>{
  // Also exercise BP1 on its own. With the pool installed, its old
  // crossing layer disappears entirely instead of being clipped.
  const patched=junctionLayout(row,'?blockout=1',[baked]);
  const nav=createFrontierNavigation(patched.walkMask,row.corridor,6);
  for(const query of ['?blockout=0','?perf=1&blockout=0']){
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

test('BP1 real WebP alpha stays on projected solids, and each railing sorts on both sides of its base',()=>{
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

const allSolids=Object.values(regions).flatMap(region=>mesh(region).solids);
const allFloors=Object.values(regions).flatMap(region=>region.floors);
const cuts=patches.flatMap(p=>p.layers);

test('BP2a: untouched pixels, layers and trees survive the union of patches',()=>{
  assert.deepEqual(patches.map(r=>r.name),Object.keys(regions));
  assert.deepEqual(row.scenery.layers,baseline.layers);
  assert.deepEqual(row.walkMask,baseline.walkMask);
  const trees=scene=>scene.scenery.layers.filter(l=>l.sway);
  assert.deepEqual(trees(combined),trees(row));
  const changed=new Set();
  for(let i=0;i<nav.cells.length;i++){
    if(nav.cells[i]===legacy.cells[i])continue;
    const x=i%nav.cols,y=Math.floor(i/nav.cols);
    const region=patches.find(({bounds:[l,t,r,b]})=>x>=l&&x<r&&y>=t&&y<b);
    assert.ok(region,[x,y].join());
    changed.add(region.name);
  }
  assert.equal(changed.size,patches.length);
  for(const layer of baseline.layers){
    const stem=layer.src.split('/').pop().replace(/\.webp$/,'');
    const actual=combined.scenery.layers.find(p=>p.src===layer.src);
    if(patches.some(r=>r.replace?.includes(stem)))assert.equal(actual,undefined);
    else if(patches.some(r=>r.clip?.includes(stem)))assert.deepEqual(actual,{...layer,exclude:junction.bounds});
    else assert.deepEqual(actual,layer);
  }
});

test('BP2a: every four units, including both sides of each seam, clear all solid bases',()=>{
  const bases=allSolids.flatMap(o=>o.bases);
  for(const {name,bounds:[l,t,r,b]} of patches){
    let count=0;
    for(let y=t;y<b;y+=4)for(let x=l;x<r;x+=4){
      if(!nav.cells[y*nav.cols+x])continue;
      count++;
      assert.ok(nav.walkable(point(x+.5,y+.5)),[name,x,y].join());
      assert.ok(allFloors.some(f=>inside(x+.5,y+.5,f.polygon)),[name,x,y].join());
      for(const dx of [-6,0,6])for(const dy of [-3,0,3]){
        assert.ok(!bases.some(poly=>inside(x+.5+dx,y+.5+dy,poly)),[name,x,y].join());
      }
    }
    assert.ok(count>500,name);
  }
  for(const {id,bases} of allSolids)for(const base of bases){
    const x=base.reduce((s,p)=>s+p[0],0)/base.length;
    const y=base.reduce((s,p)=>s+p[1],0)/base.length;
    assert.equal(nav.walkable(point(x,y)),false,id);
  }
});

test('BP2a: decoded lossless pixels, projected silhouettes and depth on a four-unit grid',()=>{
  const pixels=execFileSync('python3',['-c',`
from PIL import Image
import sys
for path in sys.argv[1:]:
    with open(path, "rb") as stream:
        assert b"VP8L" in stream.read(40), path
    with Image.open(path) as image:
        assert image.format == "WEBP"
        sys.stdout.buffer.write(image.getchannel("A").tobytes())
`,...cuts.map(l=>l.src)],{maxBuffer:8_000_000});
  assert.deepEqual(cuts.map(l=>l.id),allSolids.filter(o=>!o.structureOnly).map(o=>o.id));
  let offset=0;
  const masks=[];
  for(const layer of cuts){
    const {x,y,w,h,id,stripDepth}=layer;
    const data=pixels.subarray(offset,offset+w*h*9);
    offset+=data.length;
    assert.ok(data.includes(255),id);
    const opaque=(u,v)=>u>=x&&u<x+w&&v>=y&&v<y+h&&data[Math.floor((v-y)*3)*w*3+Math.floor((u-x)*3)]>0;
    masks.push(opaque);
    const obj=allSolids.find(o=>o.id===id);
    const faces=obj.faces.map(f=>f.map(([gx,gy,z])=>[gx,gy-z]));
    for(let u=x;u<x+w;u+=4){
      for(let v=y;v<y+h;v+=4){
        if(opaque(u,v))assert.ok(faces.some(f=>projected(u,v,f)),[id,u,v].join());
      }
      if(!stripDepth){
        assert.equal(layer.depth,obj.depth);
        continue;
      }
      const i=obj.line.findIndex(([gx])=>gx>u);
      if(i<1)continue;
      const [a,b]=obj.line[i-1],[c,d]=obj.line[i],base=b+(u-a)*(d-b)/(c-a);
      const depth=stripDepth.depths[Math.floor((u-x)/stripDepth.unit)];
      assert.ok(Math.abs(depth-base)<=2.1,[id,u,base,depth].join());
      for(const delta of [-12,-8,-4,4,8,12]){
        const feet=base+delta;
        assert.equal(compareSceneryDepth(depth,feet,true,false)>0,delta<0,id);
      }
    }
  }
  assert.equal(offset,pixels.length);
  // Source-art witnesses on the treads, paving, open doorway and both seams.
  const hit=([x,y])=>masks.some(has=>has(x,y));
  for(const p of [[173,173],[208,225],[353,260],[348,312],[402,407],[462,514],[550,573],
    [465,343],[560,366],[650,390],[717,397],[780,386],[855,54],[901,112],[868,150],
    [972,221],[983,230],[927,170],[948,190]])assert.equal(hit(p),false,p.join());
  for(const p of [[1150,370],[1188,389],[1320,448],[1450,527],[1390,560],[1220,618],
    [1033,679],[1000,675],[829,648],[843,685],[624,710],[718,716],[842,802],[865,850],
    [1115,775],[1280,845],[1439,815],[1515,774],[1510,725],[1609,816]]){
    assert.equal(hit(p),false,p.join());
  }
  for(const p of [[1150,385],[1190,405],[1283,421],[1342,401],[1444,466],[1270,641],
    [1180,665],[698,580],[980,578],[837,495],[664,748],[767,780],[823,895],
    [1031,805],[1235,871],[1440,736],[1587,778],[1513,640],[1644,843]]){
    assert.ok(hit(p),p.join());
  }
  // Compare the first real opaque pixels across the old BP1 boundary.
  for(const y of [333,381]){
    const first=x=>Array.from({length:36},(_,i)=>y-4+i/3).find(v=>hit([x,v]));
    assert.ok(Math.abs(first(1149)-first(1150))<=1,[y,first(1149),first(1150)].join());
  }
  for(const p of [[139,153],[210,143],[108,170],[251,167],[177,83],[215,255],
    [353,361],[494,385],[307,415],[503,602],[615,348],[615,231],[734,420],
    [449,272],[450,272],[352,349],[352,350],[779,422],[780,422],[779,348],[780,348],
    [925,229],[925,230],[1071,229],[1071,230],[913,219],[948,160],[1008,96]]){
    assert.ok(hit(p),p.join());
  }
});

test('BP2a: every game anchor, patrol, branch and return trip uses actual movement',()=>{
  const g=createGame();g.save=()=>{};g.onChange=()=>{};g.bossCleared.th=true;
  initializeZoneTravel(g);beginDungeon(g,'asia');
  const enemies=view.dungeonEnemyPositions(g);
  assert.equal(enemies.length,9);
  const start=view.dungeonPoint(0),end=view.dungeonPoint(1);
  const targets=[end,row.challengeCamp.position,row.restPavilion.position,row.restPavilion.companion,
    view.dungeonGuideAnchor(g),routeMerchant(row.id),...enemies.map(e=>e.anchor),
    point(172,164),point(895,65),point(557,582),point(312,450),point(565,609),point(878,145),point(780,383),point(985,230)];
  for(const [i,p] of row.corridor.entries()){
    assert.ok(nav.walkable(p),p.join());
    if(i)assert.ok(nav.clear(row.corridor[i-1],p),String(i));
  }
  for(let t=0;t<60000;t+=333)for(const e of view.dungeonEnemyPositions(g,t)){
    assert.ok(nav.walkable(e.position),e.id);
    assert.ok(nav.clear(e.anchor,e.position),e.id);
  }
  for(const target of targets)for(const [from,to] of [[start,target],[target,start]]){
    assert.ok(nav.walkable(to),to.join());
    const path=view.dungeonPath(from,to);
    assert.ok(path.length,to.join());
    let at=from;
    for(const next of path){
      assert.ok(view.dungeonSegmentClear(at,next));
      at=view.dungeonMove(at,next);
      assert.deepEqual(at,next);
    }
    assert.deepEqual(at,to);
    assert.ok(nav.walkable(view.dungeonFollowerRest(at)));
  }
});

test('BP2a: traverse the usable width of all three stair flights in both directions',()=>{
  // Include the transition from the bottom step onto the next landing.
  assert.equal(nav.walkable(point(448,444)),false);
  assert.deepEqual(nav.snap(point(448,444)),point(443.5,441.5));
  for(let x=380;x<=435;x+=2)assert.ok(nav.clear(point(x,410),point(x,464)),String(x));
  for(const [a,b,c,d] of [
    [[277,256],[381,236],[310,310],[421,291]],
    // The last lane now ends on the paving just above the stone cap.
    [[380,367],[480,381],[348,427],[443,441]],
    [[396,497],[490,481],[430,557],[521,541]]
  ]){
    for(let i=0;i<=30;i++){
      const at=(a,b)=>point(...a.map((v,j)=>v+(b[j]-v)*i/30));
      const p=at(a,b),q=at(c,d);
      assert.ok(nav.clear(p,q),[a,i].join());
      assert.deepEqual(view.dungeonMove(p,q),q);
      assert.deepEqual(view.dungeonMove(q,p),p);
    }
  }
});

test('BP2a: loaded rails batch without changing any actor tie, and obstructing structures stay opaque under the silhouette',async t=>{
  const originalImage=globalThis.Image;
  t.after(()=>{if(originalImage===undefined)delete globalThis.Image;else globalThis.Image=originalImage;});
  globalThis.Image=class {async decode(){}};
  const scenery=await loadRouteScenery(combined.scenery);
  const rails=scenery.foreground.filter(p=>p.strips);
  let single=0,grouped=0;
  for(const rail of rails){
    assert.equal(rail.fade,undefined);
    single+=rail.strips.length;
    grouped+=railRuns(rail,[]).length;
    for(const {depth} of rail.strips){
      const actors=[depth,depth-4/nav.rows,depth+4/nav.rows];
      const groups=railRuns(rail,actors);
      let index=0;
      for(const strip of rail.strips){
        while(groups[index].crop&&strip.crop.a>=groups[index].crop.b)index++;
        const group=groups[index];
        for(const y of actors)assert.equal(group.depth>=y,strip.depth>=y,rail.image.src);
      }
      assert.equal(index,groups.length-1);
      assert.equal(railRuns(rail,actors)[0],groups[0]);
    }
  }
  assert.ok(grouped<single/5);
  const get=name=>scenery.foreground.find(p=>p.image.src.endsWith('/'+name+'.webp'));
  assert.equal(nav.walkable(point(386,512)),false);
  assert.deepEqual(nav.snap(point(386,512)),point(388.5,509.5));
  for(const [name,x,y] of [['gold-tower',1068,342],['corner-brazier',1006,323],
    ['pond-near-fire',736,425],['north-turn-fire',913,221],['rest-pavilion-front',567,555],['lower-fire',388.5,509.5],['rest-pavilion',553,546]]){
    const piece=get(name);
    assert.ok(nav.walkable(point(x,y)),name);
    const overlay=heroSilhouette(combined);
    assert.ok(!sceneryFaded(piece,point(x,y)),name);
    assert.equal(sceneryOpacity(piece,point(x,y)),1,name);
    assert.equal(overlay(point(x,y),0),0);
    for(let t=20;t<=140;t+=20)assert.ok(overlay(point(x,y),t)<.55);
    assert.equal(overlay(point(x,y),160),.55,name);
    assert.ok(!sceneryFaded(piece,[x/nav.cols,piece.depth+.001]));
    assert.ok(!sceneryFaded(piece,point(x+100,y)));
  }
  const behind=point(553,546);
  const back=sceneryOpacity(get('rest-pavilion'),behind);
  const front=sceneryOpacity(get('rest-pavilion-front'),behind);
  assert.equal(back,1);
  assert.equal(front,1);
  assert.equal(sceneryOpacity(get('gold-tower'),point(1068,342)),1);
  assert.ok(!sceneryFaded(get('gate-arch'),point(172,164)));
  assert.ok(!sceneryFaded(get('rest-pavilion-front'),row.restPavilion.position));
  const map={x:0,y:0,w:nav.cols,h:nav.rows},viewport={width:nav.cols,height:nav.rows};
  const visible=(x,y)=>visibleScenery(scenery,[{p:point(x,y)}],map,viewport);
  assert.ok(visible(1068,342).includes(get('gold-tower')));
  assert.ok(visible(210,252).some(p=>p.image===get('gate-lava').image));
  assert.ok(!visible(1068,342).some(p=>p.image===get('gate-lava').image));
});

test('BP2b: the complete mask is independent of legacy runs and has no stranded cells',()=>{
  const empty={...row.walkMask,runs:[nav.cols*nav.rows]};
  assert.deepEqual(junctionLayout({...row,walkMask:empty},'?blockout=1').walkMask,combined.walkMask);
  assert.equal(new Set(cuts.map(l=>l.id)).size,cuts.length);
  assert.equal(combined.scenery.layers.some(l=>l.exclude),false);
  const start=nav.index(view.dungeonPoint(0)),seen=new Uint8Array(nav.cells.length);
  const queue=[start];seen[start]=1;
  for(const i of queue){
    for(const j of [i-nav.cols,i+nav.cols,i-1,i+1]){
      if(!nav.cells[j]||seen[j]||Math.abs(i%nav.cols-j%nav.cols)>1)continue;
      queue.push(j);
      seen[j]=1;
    }
  }
  assert.deepEqual(seen,nav.cells);
});

test('BP2b: walk both ways across the east, court, dock and jade bridge including both stair edges',()=>{
  const start=view.dungeonPoint(0);
  assert.equal(nav.walkable(point(823,896)),false);
  assert.deepEqual(view.dungeonSnap(point(823,896)),point(822.5,895.5));
  for(const dest of [[1190,400],[1463,527],[1033,679],[829,648],[615,708],
    [842,802],[865,850],[822.5,895.5],[1235,865],[1440,781],[1515,774],[1663,852]]){
    const goal=point(...dest);
    for(const [a,b] of [[start,goal],[goal,start]]){
      let at=a;
      for(const next of view.dungeonPath(a,b)){
        assert.ok(nav.clear(at,next),dest.join());
        at=view.dungeonMove(at,next);
        assert.deepEqual(at,next);
      }
      assert.deepEqual(at,b);
    }
  }
  for(const [a,b,c,d] of [
    [[1008,659],[1093,692],[970,690],[1060,721]],
    [[789,768],[892,768],[789,842],[892,842]]
  ]){
    for(let i=0;i<=60;i++){
      const at=(a,b)=>point(...a.map((v,j)=>v+(b[j]-v)*i/60));
      const p=at(a,b),q=at(c,d);
      assert.ok(nav.clear(p,q),[a,i].join());
      assert.deepEqual(view.dungeonMove(p,q),q);
      assert.deepEqual(view.dungeonMove(q,p),p);
    }
  }
});

test('BP2b: an invalid old save snaps to the closest legal cell and can leave again',()=>{
  const saved=point(1190,414);
  assert.ok(legacy.walkable(saved));
  assert.ok(!nav.walkable(saved));
  const restored=view.dungeonSnap(saved);
  const distance=p=>Math.hypot((p[0]-saved[0])*nav.cols,(p[1]-saved[1])*nav.rows);
  const best=distance(restored);
  for(let i=0;i<nav.cells.length;i++)if(nav.cells[i])assert.ok(distance(nav.point(i))>=best);
  assert.deepEqual(view.dungeonSnap(restored),restored);
  const goal=point(1190,400);
  assert.deepEqual(view.dungeonMove(restored,goal),goal);
});

test('BP2b: silhouette uses separate entry and exit thresholds and ignores open paving and low rails',()=>{
  const alpha=heroSilhouette(combined);
  assert.equal(nav.walkable(point(1190,410)),false);
  assert.ok(nav.walkable(point(1190,408)));
  for(let t=0;t<200;t+=20)assert.equal(alpha(point(1190,408),t),0);
  const edge=point(998,323),behind=point(1006,323);
  assert.equal(alpha(edge,200),0);
  for(let t=220;t<=400;t+=20)alpha(behind,t);
  for(let t=420;t<=600;t+=20)assert.equal(alpha(t%40?edge:behind,t),.55);
  assert.ok(alpha(point(989,324),620)>.4);
  for(let t=640;t<=800;t+=20)alpha(point(989,324),t);
  assert.equal(alpha(edge,820),0);
  assert.equal(alpha(point(550,573),840),0);
  assert.equal(alpha(point(172,164),860),0);
  // The lava railing covers 35.5%, its post 47.8%, their union 62.1%.
  const split=point(144,234);
  // Keep testing the original union. The restored hero must now step
  // clear of the post and lose the outline on the nearest paving.
  assert.equal(nav.walkable(split),false);
  assert.deepEqual(nav.snap(split),point(150.5,233.5));
  for(let t=880;t<=1040;t+=20)alpha(split,t);
  assert.equal(alpha(split,1060),.55);
  for(let t=1080;t<=1240;t+=20)alpha(point(150.5,233.5),t);
  assert.equal(alpha(point(150.5,233.5),1260),0);
  assert.equal(junctionLayout(row,'?blockout=0').heroCover,undefined);
});

test('BP2b: global 2 × 4 lattice stays clear of every projected base with the full foot',()=>{
  const bases=allSolids.flatMap(s=>s.bases).map(poly=>{
    const xs=poly.map(p=>p[0]),ys=poly.map(p=>p[1]);
    return {poly,l:Math.min(...xs)-6,r:Math.max(...xs)+6,t:Math.min(...ys)-3,b:Math.max(...ys)+3};
  });
  let samples=0;
  for(let y=.5;y<nav.rows;y+=4){
    const band=bases.filter(base=>y>=base.t&&y<=base.b);
    for(let x=.5;x<nav.cols;x+=2){
      if(!nav.walkable(point(x,y)))continue;
      samples++;
      assert.ok(allFloors.some(f=>inside(x,y,f.polygon)),[x,y].join());
      for(const {poly,l,r} of band){
        if(x<l||x>r)continue;
        for(let dx=-6;dx<=6;dx++)for(let dy=-3;dy<=3;dy++){
          assert.ok(!inside(x+dx,y+dy,poly),[x,y,dx,dy].join());
        }
      }
    }
  }
  assert.equal(samples,35333);
});
