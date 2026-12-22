import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {routeRow} from '../src/route-geometry.js';
import {routeMerchant} from '../src/route-merchant.js';
import {asiaWest} from '../src/route-blockout/asia-west.js';
import {patches,baked,cover} from '../src/route-blockout/asia-west-baked.js';
import {prepareWest} from '../src/route-blockout/asia-west-view.js';
import {loadRouteScenery} from '../src/route-scenery.js';
import {heroSilhouette} from '../src/route-blockout/layout.js';
import * as normal from '../src/dungeon-view.js';

const id='asia:west',row=routeRow(id),old=normal.dungeonNavigation(id);
const {cols,rows}=old,pt=(x,y)=>[x/cols,y/rows];
const previous={location:globalThis.location,Image:globalThis.Image};
globalThis.location={search:'?blockout=1'};
globalThis.Image=class {async decode(){}};
const preview=await import('../src/dungeon-view.js?b23b');
await preview.prepareDungeonRoute(id);
const nav=preview.dungeonNavigation(id);
const {layout}=await prepareWest(row,old);
const scenery=await loadRouteScenery(layout.scenery);
const original=await loadRouteScenery(row.scenery);
globalThis.location={search:'?blockout=0'};
const disabled=await import('../src/dungeon-view.js?b23b-disabled');
for(const [k,v] of Object.entries(previous)){
  if(v===undefined)delete globalThis[k];
  else globalThis[k]=v;
}

test('B23b one continuous full-size patch supplies the entire B23a four-unit survey',()=>{
  assert.deepEqual(asiaWest.bounds,[0,0,cols,rows]);
  assert.deepEqual(patches.map(p=>p.bounds),[asiaWest.bounds]);
  assert.equal(baked.spans.length,rows);
  for(let y=0;y<rows;y+=4){
    const spans=baked.spans[y];
    for(let x=0;x<cols;x+=4){
      const inside=spans.filter(edge=>edge<=x).length%2;
      assert.equal(nav.cells[y*cols+x],inside);
    }
  }
  for(const name of ['stair-post','falls-near-rail']){
    const pieces=layout.scenery.layers.filter(p=>p.src.endsWith('/'+name+'.webp'));
    assert.equal(pieces.length,1);
    assert.ok(layout.scenery.backdrop.has(pieces[0]));
    assert.equal(pieces[0].exclude,undefined);
  }
  // Static crops must never clip a second time. The three firs in the
  // backdrop still sway, with the original paint order under the rails.
  assert.equal(scenery.foreground.length,original.foreground.length);
  for(const [i,p] of scenery.foreground.entries()){
    const source=original.foreground[i];
    assert.equal(p.image.src,source.image.src);
    assert.deepEqual(p.tree,source.tree);
    assert.deepEqual(p.crop,source.crop);
    const behind=!p.tree||/tree-(06|10|fir-lower)-only\.webp$/.test(p.image.src);
    assert.equal(p.depth,source.depth-Number(behind));
  }
  for(const v of [disabled,normal]){
    assert.equal(v.prepareDungeonRoute(id),null);
    assert.deepEqual(v.dungeonNavigation(id).cells,old.cells);
    assert.deepEqual(v.dungeonNavigation(id).cellProgress,old.cellProgress);
  }
});

test('B23b painted edges and clear paving sampled independently from V5',()=>{
  const alpha=execFileSync('python3',['-c',`
import sys
from PIL import Image
im=Image.open(sys.argv[1])
assert im.width==1672 and open(sys.argv[1],"rb").read().find(b"VP8L")>=0
sys.stdout.buffer.write(im.getchannel("A").tobytes())
`,baked.atlas],{maxBuffer:4000000});
  const visible=(x,y)=>baked.layers.some(p=>{
    const dx=x-p.x,dy=y-p.y;
    return dx>=0&&dy>=0&&dx<p.w&&dy<p.h&&alpha[(p.source[1]+dy)*cols+p.source[0]+dx];
  });
  for(const [x,y] of [[908,351],[1055,354],[1332,214],[1375,211],[1400,210],[1191,438],[1355,498],
    [1443,515],[1327,555],[1147,599],[920,633],[920,678],[1085,722],[1298,819],[1544,692],
    [1534,714],[1511,747],[1491,784]])assert.ok(!visible(x,y),[x,y].join());
  for(const [x,y] of [[864,390],[889,397],[970,389],[1102,451],[1133,297],[1345,233],[1280,510],
    [1190,390],[1426,558],[1180,635],[1334,601],[882,630],[958,630],[920,570],[1206,554],
    [1092,675],[1271,740],[996,758],[1401,876],[1511,693],[1571,710],[1541,640],[1580,810],[1607,735]]){
    assert.ok(visible(x,y),[x,y].join());
  }
  // Open paving read from the painting, independent of the generated floor
  // and solid polygons. An oversized panel would pass a mesh-only check.
  const paving=[[160,180,240,208],[360,252,404,292],[476,300,544,360],[656,412,728,444],
    [884,328,952,380],[988,340,1020,388],[1020,356,1060,392],[1328,204,1400,220],[1116,392,1152,432],
    [1192,420,1232,460],[1312,464,1360,532],[1356,496,1416,540],[1080,592,1212,612],
    [904,632,936,672],[796,676,944,724],[1008,680,1064,736],[1136,744,1188,804],
    [1280,788,1320,844],[1380,780,1472,812],[1500,744,1576,784],[1532,696,1548,724]];
  for(const [l,t,r,b] of paving)for(let y=t;y<=b;y+=4)for(let x=l;x<=r;x+=4){
    assert.ok(!visible(x,y),[x,y].join());
  }
  const silhouette=heroSilhouette({heroCover:cover,walkMask:layout.walkMask});
  for(let t=0;t<=200;t+=50)silhouette(pt(970,402),t);
  assert.equal(silhouette(pt(970,402),250),.55);
  for(let t=300;t<=500;t+=50)silhouette(pt(908,351),t);
  assert.equal(silhouette(pt(908,351),550),0);
});

test('B23b cross every branch in both directions, including the narrow camp bridge and full arch',()=>{
  const points=[row.corridor[0],row.restPavilion.position,row.boatman.position,pt(925,345),
    [.8221,.2244],row.challengeCamp.position,pt(1355,498),[.55,.72],routeMerchant(id),
    pt(920,635),pt(1230,810),row.corridor.at(-1),pt(1541,701)];
  function walk(from,to){
    let pos=from;
    for(const p of preview.dungeonPath(from,to,id)){
      assert.ok(nav.clear(pos,p));
      pos=nav.move(pos,p);
      assert.deepEqual(pos,p);
    }
    assert.deepEqual(pos,to);
    assert.ok(nav.walkable(preview.dungeonFollowerRest(to,id)));
  }
  for(let i=1;i<points.length;i++){
    walk(points[i-1],points[i]);
    walk(points[i],points[i-1]);
  }
  // Inner jambs at 1523 and 1558. Allow for the 6-unit foot radius on both sides.
  for(let x=1530;x<1552;x++){
    const a=pt(x+.5,733),b=pt(x+.5,701);
    assert.ok(nav.clear(a,b),String(x));
    assert.deepEqual(nav.move(a,b),b);
    assert.deepEqual(nav.move(b,a),a);
  }
  for(let x=896;x<944;x++)assert.ok(nav.clear(pt(x+.5,633),pt(x+.5,680)),String(x));
});

test('B23b old eastern saves resolve to a nearest walkable cell',()=>{
  for(const [x,y] of [[970,404],[1103,457],[1420,571],[973,656],[1401,883],[1490,712]]){
    const p=pt(x+.5,y+.5);
    assert.ok(old.walkable(p)&&!nav.walkable(p),[x,y].join());
    const q=preview.dungeonSnap(p,id);
    assert.ok(nav.walkable(q));
    let min=Infinity;
    for(let i=0;i<nav.cells.length;i++)if(nav.cells[i]){
      min=Math.min(min,(i%cols-x)**2+(Math.floor(i/cols)-y)**2);
    }
    const j=nav.index(q);
    assert.equal((j%cols-x)**2+(Math.floor(j/cols)-y)**2,min);
  }
});

test('B23b import map updates both dungeon aliases and the complete module chain',()=>{
  const {imports}=JSON.parse(readFileSync('index.html','utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
  assert.equal(imports['./src/dungeon-view.js'],imports['./src/dungeon-view.js?v=l5']);
  for(const mod of ['dungeon-view','route-scenery',...['layout','asia-west','asia-west-view','asia-west-baked'].map(s=>'route-blockout/'+s)]){
    assert.match(imports['./src/'+mod+'.js'],/\?v=20261222-b23(?:-|$)/);
  }
});

test('B23b offscreen patrols bypass masking but the edge of the viewport still clips',()=>{
  const {clip}=layout.actorMasks();
  const viewport={width:960,height:600};
  const masked=x=>clip(pt(970,402),65,()=>{},{x,y:0,w:cols,h:rows},false,0,viewport);
  assert.equal(masked(100),null);
  assert.equal(typeof masked(0),'function');
});
