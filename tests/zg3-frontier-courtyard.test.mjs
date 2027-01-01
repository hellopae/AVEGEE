import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {courtyard} from '../src/route-blockout/courtyard-west.js';
import {mesh} from '../src/route-blockout/mesh.js';
import {courtyardView,clearStand,placeSentries} from '../src/route-blockout/courtyard-view.js';
import {courtyardLight,courtyardFires} from '../src/route-blockout/courtyard-light.js';
import {frontierAnchors,frontierExits,frontierSession} from '../src/frontier.js';
import {breachApproachActors,breachCrowdActors,swayPose} from '../src/breach-approach.js';
import {CHALLENGE_STAND} from '../src/data.js';
import {assertModuleRelease} from './helpers/release-imports.mjs';

const zone='west',[,,W,H]=courtyard.bounds,point=(x,y)=>[x/W,y/H];
async function navigation(search){
  const old=globalThis.location;
  try{
    globalThis.location={search};
    return await import('../src/frontier-navigation.js?zg3'+search);
  }finally{
    if(old===undefined)delete globalThis.location;
    else globalThis.location=old;
  }
}
const nav=await navigation('?blockout=1');
const initial=nav.courtyardFor(zone);
nav.frontierSnap(zone,[0,0]); // Start with a populated legacy path cache.
await nav.prepareCourtyard(zone);
const court=nav.courtyardFor(zone),{baked}=court;
const {solids}=mesh(courtyard);
const walk=(x,y)=>nav.frontierWalkable(zone,x,y);
const {player}=frontierSession(zone),start=[player.x,player.y];
function route(to,from=start,blockers){
  const path=nav.frontierPath(zone,from,to,blockers);
  for(const p of path){
    assert.ok(nav.frontierSegmentClear(zone,from,p,blockers),[from,p].join());
    from=p;
  }
  assert.ok(path.length);
  if(!blockers)assert.deepEqual(path.at(-1),to);
  return path.at(-1);
}

test('ZG3 loads only the selected preview, with all changed modules on the release map',async()=>{
  assert.equal(initial,undefined);
  assert.equal(nav.courtyardFor('asia'),undefined);
  assert.equal(nav.courtyardFor('cyberhell'),undefined);
  assert.equal(nav.prepareCourtyard(zone),null);
  for(const query of ['','?blockout=0','?light=1']){
    const api=await navigation(query);
    assert.equal(api.prepareCourtyard(zone),null);
    assert.equal(api.courtyardFor(zone),undefined);
  }
  for(const file of ['frontier','frontier-navigation','route-blockout/courtyard-west',
    'route-blockout/courtyard-west-baked','route-blockout/courtyard-view','route-blockout/courtyard-light']){
    const release=assertModuleRelease('src/'+file+'.js');
    if(file.includes('courtyard-west'))assert.match(release,/\?v=20261223-bp3-zg3-west$/);
    else assert.match(release,/\?v=(?:r52-)?[^-]+-[^-]+-zg4-zg3-.+$/);
  }
});

test('ZG3 one connected floor, every native foot centre outside the expanded solid bases',()=>{
  const free=new Uint8Array(W*H);
  let total=0;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(walk(...point(x+.5,y+.5))){
    total++;
    free[y*W+x]=1;
  }
  const [rx,ry]=courtyard.foot;
  for(const {id,bases} of solids)for(const poly of bases){
    const X=poly.map(p=>p[0]),Y=poly.map(p=>p[1]);
    const right=Math.min(W,Math.ceil(Math.max(...X)+rx)),bottom=Math.min(H,Math.ceil(Math.max(...Y)+ry));
    for(let y=Math.max(0,Math.floor(Math.min(...Y)-ry));y<bottom;y++)
      for(let x=Math.max(0,Math.floor(Math.min(...X)-rx));x<right;x++)if(free[y*W+x]){
        // Clip each edge to the foot's vertical range. Any remaining
        // horizontal overlap or an enclosed centre is a collision.
        const u=x+.5,v=y+.5;
        let inside=false;
        for(let i=0,j=poly.length-1;i<poly.length;j=i++){
          let [a,b]=poly[i],[c,d]=poly[j];
          if(b>d)[a,b,c,d]=[c,d,a,b];
          const at=h=>a+(c-a)*(h-b)/(d-b);
          if(b<=v&&v<d&&at(v)>u)inside=!inside;
          if(b>=v+ry||d<=v-ry)continue;
          const l=b<v-ry?at(v-ry):a,r=d>v+ry?at(v+ry):c;
          if(Math.min(l,r)<u+rx&&Math.max(l,r)>u-rx)assert.fail([id,u,v].join());
        }
        if(inside)assert.fail([id,u,v].join());
      }
  }
  const queue=[free.indexOf(1)];
  free[queue[0]]=0;
  for(const i of queue)for(const j of [i-W,i+W,i-1,i+1]){
    if(free[j]&&Math.abs(j%W-i%W)<=1){free[j]=0;queue.push(j);}
  }
  assert.ok(total>650000);
  assert.equal(queue.length,total);
  for(const p of [[400,184],[1180,191],[319,713],[1350,726],[1490,345],[1541,533],
    [1514,655],[1570,654],[387,340],[320,353],[1299,445],[1416,438],[1425,529]]){
    assert.equal(walk(...point(...p)),false,p.join());
  }
});

test('ZG3 each strip clips behind and at its base only, with open pickets and surveyed edges',()=>{
  const view=courtyardView({ok:true,el:{}},court);
  assert.deepEqual(baked.layers.map(p=>p.id),solids.map(o=>o.id));
  for(const [i,p] of baked.layers.entries()){
    const solid=solids[i];
    const {unit,depths}=p.stripDepth??{unit:p.w,depths:[solid.depth]};
    for(const [k,depth] of depths.entries()){
      const x=p.x+k*unit+Math.min(p.w-k*unit,unit)/2;
      if(solid.line){
        const j=solid.line.findIndex(([u])=>u>=x);
        if(j>0){
          const [a,b]=solid.line[j-1],[c,d]=solid.line[j];
          assert.ok(Math.abs(depth-b-(x-a)*(d-b)/(c-a))<.001,p.id);
        }
      }
      for(const offset of [-1,0,1]){
        let cut=false;
        view.clip(...point(x,depth+offset),163,()=>{},{ox:0,oy:0,w:W,h:H},true)({
          drawImage(_,u,v,w,h,left){
            if(v===p.source[1]&&u>=p.source[0]&&u<p.source[0]+p.w&&left<=x&&x<left+w)cut=true;
          }
        });
        assert.equal(cut,offset<=0,[p.id,x,depth,offset].join());
      }
    }
  }
  execFileSync('python3',['-c',`
from PIL import Image,ImageDraw,ImageChops
import sys,json
court,solids=json.load(sys.stdin)
atlas=Image.open(court['atlas']).getchannel('A')
masks={}
for p,obj in zip(court['layers'],solids):
 x,y,w,h=[p[k] for k in ('x','y','w','h')]
 u,v=p['source']
 m=atlas.crop((u,v,u+w,v+h))
 ref=Image.new('L',m.size)
 for panel in obj['faces']:
  ImageDraw.Draw(ref).polygon([(round(a)-x,round(b-c)-y) for a,b,c in panel],255)
 assert not ImageChops.difference(ref,m).getbbox() and m.getbbox(),p['id']
 masks[p['id']]=(m,x,y)
def pixel(key,a,b):
 m,x,y=masks[key]
 return m.getpixel((a-x,b-y)) if 0<=a-x<m.width and 0<=b-y<m.height else 0
for key,x,y in [('B-fence',1276,430),('B-fence',1309,432),('A-rack',339,303),
                ('B-stair-bars',1505,519),('C-road-front',98,510),('A-road-back',75,404)]:
 assert not pixel(key,x,y),(key,x,y)
for key,x,y in [('B-fence',1270,415),('A-rack',310,297),('B-stair-bars',1505,514),
                ('C-road-front',98,517),('D-pine',1571,616),('C-wolf',636,725),('D-wolf',1037,725)]:
 assert pixel(key,x,y),(key,x,y)
`],{input:JSON.stringify([baked,solids])});
});

test('ZG3 reachable stations, both invasions, spawn and approach routes',()=>{
  const safe=p=>assert.ok(walk(...p)&&clearStand(...p,baked),p.join());
  const exits=frontierExits({zone},{}).map(e=>e.point),{x,y}=CHALLENGE_STAND[zone];
  assert.ok(exits.some(([x,y])=>x===.045&&y===.50));
  for(const p of [...Object.values(frontierAnchors(zone)),...exits,[x,y],[.64,.60],start]){
    safe(p);route(p);
  }
  for(const p of [[318,301],[316,382],[387,322],[388,354],[1293,427],[1306,464],
    [1417,414],[1448,432],[1400,462],[1421,504],[1421,551],[1540,509],
    [1570,639],[836,104],[99,517],[655,755],[1011,755],[836,929]])route(point(...p));
  for(let i=0;i<=30;i++){
    const spawn=[.47+.002*i,.955];
    safe(spawn);route(spawn);
    for(let j=0;j<=12;j++){
      const p=[.2+.02*i,.47+.23*j/12];
      if(walk(...p)&&clearStand(...p,baked))route(p,spawn);
    }
  }
  for(const key of ['westVampireBreach','signalWest']){
    const crowd=breachCrowdActors(zone,key,walk);
    placeSentries(crowd,baked);
    assert.equal(crowd.length,6);
    const army=[...breachApproachActors(zone,key),...crowd];
    const {NIRA,GUARD}=frontierAnchors(zone);
    const stations=[NIRA,GUARD,...army.map(a=>[a.x,a.y])];
    const blockers=stations.map(p=>[...p,.045*H/W,.022]);
    for(const p of stations){
      const q=route(p,start,blockers);
      assert.ok(Math.hypot(q[0]-p[0],q[1]-p[1])<.09);
    }
    for(const actor of army)for(let t=0;t<16000;t+=25){
      const {x,y}=swayPose(actor,t);
      safe([x,y]);
    }
  }
});

test('ZG3 old saves use the nearest floor pixel, pine fades independently of the hero outline',()=>{
  for(const [x,y] of [[320,353],[387,340],[1299,445],[1416,438],[1425,529],[1490,345],[1570,654],[1541,533]]){
    const dest=nav.frontierSnap(zone,point(x,y));
    const r=Math.hypot(dest[0]*W-x,dest[1]*H-y);
    assert.ok(r>0&&walk(...dest));
    for(let u=x-Math.ceil(r);u<x+r;u++)for(let v=y-Math.ceil(r);v<y+r;v++)
      if(Math.hypot(u+.5-x,v+.5-y)<r-1e-6)assert.ok(!walk(...point(u+.5,v+.5)));
    route(dest);
  }
  const view=courtyardView({ok:true},court);
  const pine=baked.layers.find(p=>p.id==='D-pine');
  for(const [y,alpha] of [[617,1],[639,.45]]){
    let actual;
    view.clip(...point(1570,y),60,()=>{},{ox:0,oy:0,w:W,h:H},true)({
      globalAlpha:1,drawImage(_,u,v){if(u===pine.source[0]&&v===pine.source[1])actual=this.globalAlpha;}
    });
    assert.equal(actual,alpha);
    assert.equal(view.silhouette(point(1570,y),y),0);
  }
  for(let t=700;t<=850;t+=50)view.silhouette(point(318,301),t);
  assert.equal(view.silhouette(point(318,301),900),.55);
  const light=courtyardLight(baked);
  const fires=courtyardFires(baked);
  assert.equal(fires.length,11);
  for(const f of fires){
    assert.equal(light.at(...point(f.x,f.y)).fire.id,f.id);
    assert.ok(80*(f.y-f.flame)/f.radius+42<132);
  }
  assert.equal(light.at(...point(836,465)),null);
});
