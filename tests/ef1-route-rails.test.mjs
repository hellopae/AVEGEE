import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {routeRow} from '../src/route-geometry.js';
import {junctionLayout} from '../src/route-blockout/layout.js';
import {prepareWest} from '../src/route-blockout/asia-west-view.js';
import {regions} from '../src/route-blockout/regions.js';
import {asiaWest} from '../src/route-blockout/asia-west.js';
import {baked as west} from '../src/route-blockout/asia-west-baked.js';
import {createFrontierNavigation} from '../src/dungeon-navigation.js';
import {frontierActorHeight} from '../src/frontier-view-metrics.js';

// Count the stone caps as part of the railing. On the first route all
// taller towers and archways project at least 50 units above the deck.
const stone12=Object.values(regions).flatMap(r=>r.posts).filter(p=>
  !p.flame&&!p.structureOnly&&p.rings?.length&&p.rings.every(([z])=>z<50));
const stone23=asiaWest.posts.filter(p=>p.railPost);

// Decode the shipped WebPs, including the native-resolution actor atlas.
// Keep the nearest opaque depth at each sample so adjoining pieces count once.
function railDepth(layers,atlas,cols,rows){
  const bytes=execFileSync('python3',['-c',`
import json,sys
from PIL import Image
layers,atlas=json.load(sys.stdin)
if atlas:
    sheet=Image.open(atlas).getchannel("A")
for layer in layers:
    w,h=layer["w"],layer["h"]
    if atlas:
        u,v=layer["source"]
        a=sheet.crop((u,v,u+w,v+h))
    else:
        a=Image.open(layer["src"]).getchannel("A")
    sys.stdout.buffer.write(a.transform((2*w,2*h),Image.Transform.EXTENT,(0,0,*a.size),Image.Resampling.BILINEAR).tobytes())
`],{input:JSON.stringify([layers,atlas]),maxBuffer:8_000_000});
  const depth=new Float64Array(cols*rows);
  let offset=0;
  for(const p of layers){
    const s=p.stripDepth;
    for(let y=0;y<p.h;y++)for(let x=0;x<p.w;x++){
      if(bytes[offset+(2*y+1)*2*p.w+2*x+1]<=128)continue;
      const i=(p.y+y)*cols+p.x+x;
      depth[i]=Math.max(depth[i],s?s.depths[Math.floor((x+.75)/s.unit)]:p.depth);
    }
    offset+=4*p.w*p.h;
  }
  assert.equal(offset,bytes.length);
  return depth;
}

for(const id of ['th:asia','asia:west'])test(`EF1 ${id} low rails cover only legs at every legal foot cell`,async t=>{
  const row=routeRow(id),east=id==='asia:west';
  const original=createFrontierNavigation(row.walkMask,row.corridor);
  const Image=globalThis.Image;
  t.after(()=>{if(Image===undefined)delete globalThis.Image;else globalThis.Image=Image;});
  globalThis.Image=class {async decode(){assert.equal(this.src,west.atlas);}};
  const layout=east?(await prepareWest(row,original)).layout:junctionLayout(row,'?blockout=1');
  const nav=createFrontierNavigation(layout.walkMask,row.corridor);
  const {cols,rows,cells}=nav;
  const pieces=east?west.layers:layout.scenery.layers.filter(p=>p.baked);
  const posts=new Set((east?stone23:stone12).map(p=>p.id));
  const low=pieces.filter(p=>p.stripDepth||posts.has(p.id));
  assert.equal(low.length,east?227:113);
  const depth=railDepth(low,east?west.atlas:null,cols,rows);
  const h=2*frontierActorHeight('yama',1,id);
  function cover(x,y){
    let body=0,n=0,face=0,f=0;
    for(let dx=Math.round(-.14*h);dx<=.14*h;dx+=2){
      const u=x+Math.floor(dx/2);
      for(let dy=Math.ceil(h);dy>0;dy-=2){
        const hit=u>=0&&u<cols&&depth[(y-Math.ceil(dy/2))*cols+u]>=y+.5;
        n++;body+=hit;
        if(dy/h>.42&&dy/h<.75){f++;face+=hit;}
      }
    }
    return [body/n,face/f];
  }
  let overlap=0;
  for(let i=0;i<cells.length;i++){
    if(!cells[i])continue;
    const x=i%cols,y=Math.floor(i/cols),[body,face]=cover(x,y);
    if(body)overlap++;
    if(body>.36||face>.10)assert.fail(`${x},${y} body=${body} face=${face}`);
  }
  assert.ok(overlap>1000,'the actor can still stand behind the rails');
  // A vacuous or empty atlas must fail. Restore old edge saves to a nearest
  // walkable cell, including a point on the long southern rail of border 2–3.
  for(const [x,y] of east?[[1358,882],[1326,881]]:[[960,795],[1150,679],[694,433],[860,893]]){
    const p=nav.point(y*cols+x);
    assert.ok(cover(x,y)[0]>.36,[x,y,cover(x,y)].join());
    assert.ok(!nav.walkable(p));
    const q=nav.snap(p),j=nav.index(q);
    assert.ok(nav.walkable(q));
    const distance=i=>(i%cols-x)**2+(Math.floor(i/cols)-y)**2;
    const best=distance(j);
    for(let i=0;i<cells.length;i++)if(cells[i]&&distance(i)<best)assert.fail('closer cell '+i);
    assert.deepEqual(nav.path(q,row.corridor[0]).at(-1),row.corridor[0]);
  }
});
