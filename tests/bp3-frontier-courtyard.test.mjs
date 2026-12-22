import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {courtyard} from '../src/route-blockout/courtyard.js';
import {mesh} from '../src/route-blockout/mesh.js';
import {baked,cover} from '../src/route-blockout/courtyard-baked.js';
import {courtyardView,clearStand,placeSentries} from '../src/route-blockout/courtyard-view.js';
import {frontierAnchors,FRONTIER_EXIT,frontierSession} from '../src/frontier.js';
import {breachCrowdActors,breachApproachActors,swayPose} from '../src/breach-approach.js';
import {CHALLENGE_STAND} from '../src/data.js';

const previous=globalThis.location;
async function load(query){
  globalThis.location={search:query};
  return import('../src/frontier-navigation.js?bp3'+query);
}
const bare=await load(''),legacy=await load('?blockout=0'),on=await load('?blockout=1');
if(previous===undefined)delete globalThis.location;else globalThis.location=previous;
const [,,W,H]=courtyard.bounds;
const point=(x,y)=>[x/W,y/H];
const {solids}=mesh(courtyard);
const walk=(x,y)=>on.frontierWalkable('th',x,y);

function route(from,to,blockers){
  const path=on.frontierPath('th',from,to,blockers);
  assert.deepEqual(path.at(-1),to,'unreachable '+to);
  for(const p of path){
    assert.ok(on.frontierSegmentClear('th',from,p,blockers),[from,p].join());
    from=p;
  }
}

test('BP3 is on by default, ?blockout=0 restores the old courtyard, only th changes. The legacy courtyard records are untouched',()=>{
  assert.equal(legacy.courtyardBlockout,null);
  assert.equal(bare.courtyardBlockout,baked);
  assert.equal(on.courtyardBlockout,baked);
  assert.deepEqual(on.FRONTIER_NAV,legacy.FRONTIER_NAV);
  for(const zone of ['th','asia','west','cyberhell']){
    let changed=0;
    for(let y=0;y<H;y+=4)for(let x=0;x<W;x+=4){
      const p=point(x+.5,y+.5),old=legacy.frontierWalkable(zone,...p);
      assert.equal(bare.frontierWalkable(zone,...p),on.frontierWalkable(zone,...p));
      changed+=Number(old!==on.frontierWalkable(zone,...p));
    }
    assert.equal(changed>0,zone==='th');
  }
});

function inside(x,y,polygon){
  let hit=false;
  for(let i=0,j=polygon.length-1;i<polygon.length;j=i++){
    const [a,b]=polygon[i],[c,d]=polygon[j];
    if((b>y)!==(d>y)&&x<a+(y-b)*(c-a)/(d-b))hit=!hit;
  }
  return hit;
}

test('BP3 every four units: floor and full foot against independent base polygons. One connected component at native resolution',()=>{
  const [rx,ry]=courtyard.foot;
  const bases=solids.flatMap(p=>p.bases).map(poly=>{
    const xs=poly.map(p=>p[0]),ys=poly.map(p=>p[1]);
    return {poly,l:Math.min(...xs)-rx,r:Math.max(...xs)+rx,t:Math.min(...ys)-ry,b:Math.max(...ys)+ry};
  });
  const cells=new Uint8Array(W*H);
  let count=0;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    if(!walk(...point(x+.5,y+.5)))continue;
    cells[y*W+x]=1;count++;
    if(x%4||y%4)continue;
    const u=x+.5,v=y+.5;
    assert.ok(courtyard.floors.some(f=>inside(u,v,f.polygon)),[x,y,'floor'].join());
    for(const {l,r,t,b,poly} of bases){
      if(u<l||u>r||v<t||v>b)continue;
      for(const dx of [-rx,0,rx])for(const dy of [-ry,0,ry])
        assert.ok(!inside(u+dx,v+dy,poly),[x,y,dx,dy,'foot'].join());
      assert.ok(!poly.some(([a,b])=>Math.abs(a-u)<rx&&Math.abs(b-v)<ry),[x,y,'vertex'].join());
    }
  }
  assert.ok(count>700000);
  const queue=[cells.indexOf(1)];cells[queue[0]]=0;
  for(let i=0;i<queue.length;i++)for(const p of [queue[i]-1,queue[i]+1,queue[i]-W,queue[i]+W]){
    if(cells[p]){cells[p]=0;queue.push(p);}
  }
  assert.equal(queue.length,count);
});

function projected(x,y,poly){
  if(inside(x,y,poly))return true;
  return poly.some(([u,v],i)=>{
    const [a,b]=poly[(i+1)%poly.length],dx=a-u,dy=b-v;
    const t=Math.min(1,Math.max(0,((x-u)*dx+(y-v)*dy)/(dx*dx+dy*dy||1)));
    return Math.hypot(x-u-dx*t,y-v-dy*t)<=Math.SQRT2;
  });
}

test('BP3 every four units: lossless atlas alpha is confined to projected faces and clips only behind each base',()=>{
  const bytes=execFileSync('python3',['-c',`
from PIL import Image
import sys
with Image.open(sys.argv[1]) as im:
    sys.stdout.buffer.write(im.getchannel("A").tobytes())
`,baked.atlas],{maxBuffer:W*H});
  const atlas={ok:true,el:{}};
  const view=courtyardView(atlas);
  const box={ox:0,oy:0,w:W,h:H};
  let calls=[];
  const ctx={save(){},restore(){},translate(){},clearRect(){},drawImage(...args){calls.push(args);}};
  const old=globalThis.document;
  globalThis.document={createElement:()=>({getContext:()=>ctx})};
  try{
    assert.deepEqual(baked.layers.map(p=>p.id),solids.map(p=>p.id));
    for(const [i,p] of baked.layers.entries()){
      const solid=solids[i],faces=solid.faces.map(f=>f.map(([x,y,z])=>[x,y-z]));
      const [u,v]=p.source;
      let opaque=0;
      for(let x=p.x;x<p.x+p.w;x++)for(let y=p.y;y<p.y+p.h;y++){
        if(!bytes[(v+y-p.y)*W+u+x-p.x])continue;
        opaque++;
        if(!(x%4||y%4))assert.ok(faces.some(f=>projected(x,y,f)),[p.id,x,y].join());
      }
      assert.ok(opaque,p.id);
      const strips=p.stripDepth??{unit:p.w,depths:[p.depth]};
      for(const [j,d] of strips.depths.entries()){
        const x=p.x+j*strips.unit+Math.min(strips.unit,p.w-j*strips.unit)/2;
        if(solid.line){
          const k=solid.line.findIndex(([a])=>a>=x);
          if(k>0){
            const [a,b]=solid.line[k-1],[c,e]=solid.line[k];
            assert.ok(Math.abs(d-b-(x-a)*(e-b)/(c-a))<.001,p.id);
          }
        }else assert.equal(d,solid.depth);
        for(const dy of [-1,0,1]){
          calls=[];
          view.clip(x/W,(d+dy)/H,64,()=>{},box)(ctx);
          const clipped=calls.some(([image,sx,sy,w,,left])=>image===atlas.el&&sy===v&&sx>=u&&sx<u+p.w&&left<=x&&x<left+w);
          assert.equal(clipped,dy<=0,[p.id,x,d,dy].join());
        }
      }
    }
  }finally{
    if(old===undefined)delete globalThis.document;else globalThis.document=old;
  }
});

test('BP3 gameplay anchors, bridge, side lanes, chains, panels and random spawn ranges connect to the actual start',()=>{
  const {player}=frontierSession('th'),start=[player.x,player.y];
  const {x,y}=CHALLENGE_STAND.th;
  for(const p of [...Object.values(frontierAnchors('th')),FRONTIER_EXIT,[x,y],[.64,.60],start]){
    assert.ok(walk(...p)&&clearStand(...p),p.join());
    route(start,p);
  }
  for(const [u,v] of [[100,530],[1570,530],[330,544],[381,209],[1300,257],[390,624],[1290,625],
    [286,287],[246.5,349.5],[280,640],[283,408],[1281,401],[1172,644],[1228,644],[1120,742],[1159,742],
    [1195,742],[672,780],[996,780],[352,155],[391,155],[486,155],[536,155],[598,155],[1043,155],
    [1099,155],[1175,155],[1230,155],[1277,155]])route(start,point(u,v));
  for(let ix=0;ix<=26;ix++){
    const edge=[.47+.06*ix/26,.955];
    assert.ok(clearStand(...edge));route(start,edge);
    for(let iy=0;iy<=9;iy++){
      const target=[.20+.60*ix/26,.47+.23*iy/9];
      if(walk(...target)&&clearStand(...target))route(edge,target);
    }
  }
  for(const key of ['frontierBreach','signalTh']){
    const crowd=breachCrowdActors('th',key,walk);
    assert.equal(crowd.length,6);
    placeSentries(crowd);
    for(const en of [...breachApproachActors('th',key),...crowd]){
      route(start,[en.x,en.y]);
      for(let t=0;t<16000;t+=25){
        const {x,y}=swayPose(en,t);
        assert.ok(walk(x,y)&&clearStand(x,y),[key,en.id,x*W,y*H].join());
      }
    }
  }
});

test('BP3 dynamic blockers, nearest invalid-save recovery, and silhouette fade in both directions',()=>{
  const a=point(620,531),b=point(950,531),blk=[[.5,531/H,.04,.04]];
  assert.ok(on.frontierSegmentClear('th',a,b));
  assert.ok(!on.frontierSegmentClear('th',a,b,blk));
  route(a,b,blk);
  assert.deepEqual(on.liveBlockers(blk,point(836,531)),[]);
  for(const [x,y] of [[208,350],[285,320],[1413,410],[731,927],[966,180]]){
    const p=point(x,y),snap=on.frontierSnap('th',p);
    assert.ok(!walk(...p)&&walk(...snap));
    const d=Math.hypot(snap[0]*W-x,snap[1]*H-y);
    for(let i=x-Math.ceil(d);i<=x+d;i++)for(let j=y-Math.ceil(d);j<=y+d;j++){
      if(Math.hypot(i+.5-x,j+.5-y)<d-1e-6)assert.ok(!walk(...point(i+.5,j+.5)));
    }
  }
  const {silhouette}=courtyardView({ok:true});
  const behind=point(286,287),front=point(285,358);
  assert.ok(cover[287][0].length);
  assert.equal(silhouette(behind,0),0);
  assert.ok(silhouette(behind,45)>0);
  silhouette(behind,95);
  assert.equal(silhouette(behind,145),.55);
  const leaving=silhouette(front,195);
  assert.ok(leaving>0&&leaving<.55);
  silhouette(front,245);
  assert.equal(silhouette(front,295),0);
});

test('BP3 DPR 2: masked actors never erase other sprites on a shared canvas',async t=>{
  const {syncFrontierLayers}=await import('../src/frontier-layers.js');
  const old=globalThis.document;
  t.after(()=>{if(old===undefined)delete globalThis.document;else globalThis.document=old;});
  globalThis.document={createElement(tag){
    if(tag==='div')return {append(){},setAttribute(){},remove(){}};
    const ctx={save(){},restore(){},clearRect(){},setTransform(){}};
    return {dataset:{},style:{},getContext:()=>ctx};
  }};
  const layers=syncFrontierLayers({after(){}},2);
  layers.begin(900,700,2,2);
  const contexts=[];
  layers.depth([false,true,false,false].map(isolated=>({
    isolated,bounds:[100,100,200,200],paint:c=>contexts.push(c)
  })),{x:0,y:0,w:900,h:700});
  assert.notEqual(contexts[0],contexts[1]);
  assert.notEqual(contexts[1],contexts[2]);
  assert.equal(contexts[2],contexts[3]);
  layers.destroy();
});
