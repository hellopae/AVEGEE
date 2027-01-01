import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {courtyard} from '../src/route-blockout/courtyard-asia.js';
import {mesh} from '../src/route-blockout/mesh.js';
import {courtyardView,clearStand,placeSentries} from '../src/route-blockout/courtyard-view.js';
import {courtyardLight,courtyardFires} from '../src/route-blockout/courtyard-light.js';
import {frontierAnchors,FRONTIER_EXIT,frontierSession} from '../src/frontier.js';
import {breachApproachActors,breachCrowdActors,swayPose} from '../src/breach-approach.js';
import {CHALLENGE_STAND} from '../src/data.js';
import {assertModuleRelease} from './helpers/release-imports.mjs';

const previous=globalThis.location;
async function navigation(search){
  globalThis.location={search};
  return import('../src/frontier-navigation.js?zg2'+search);
}
const bare=await navigation(''),off=await navigation('?blockout=0'),nav=await navigation('?blockout=1');
if(previous===undefined)delete globalThis.location;else globalThis.location=previous;
const zone='asia',[,,W,H]=courtyard.bounds;
const pt=(x,y)=>[x/W,y/H];
const walk=(x,y)=>nav.frontierWalkable(zone,x,y);
const initial=nav.courtyardFor(zone);
// Warm the legacy cell cache before entering the preview.
nav.frontierSnap(zone,pt(0,0));
await nav.prepareCourtyard(zone);
const court=nav.courtyardFor(zone);
const {baked,cover}=court;
const {solids}=mesh(courtyard);
const {player}=frontierSession(zone),start=[player.x,player.y];
function route(target,from=start,blk){
  const path=nav.frontierPath(zone,from,target,blk);
  assert.deepEqual(path.at(-1),target,'unreachable '+target);
  for(const p of path){
    assert.ok(nav.frontierSegmentClear(zone,from,p,blk),[from,p].join());
    from=p;
  }
}

test('ZG2 loads only on entry with blockout=1, shares the versioned module and preserves other courts',async()=>{
  assert.equal(initial,undefined);
  for(const api of [off,bare]){
    assert.equal(api.prepareCourtyard(zone),null);
    assert.equal(api.courtyardFor(zone),undefined);
  }
  assert.equal(nav.prepareCourtyard(zone),null);
  for(const name of ['th','west','cyberhell']){
    assert.deepEqual(nav.courtyardFor(name),bare.courtyardFor(name));
    assert.equal(bare.prepareCourtyard(name),null);
    assert.equal(off.prepareCourtyard(name),null);
    if(name==='west'||name==='cyberhell'){
      // Each preview must wait for entry and preserve the loaded Asia module.
      assert.equal(nav.courtyardFor(name),undefined);
      const pending=nav.prepareCourtyard(name);
      assert.ok(pending instanceof Promise);
      await pending;
      assert.equal(nav.courtyardFor(name),await import('../src/route-blockout/courtyard-'+name+'-baked.js'));
      assert.equal(nav.courtyardFor(zone),court);
    }
    const loaded=nav.courtyardFor(name);
    assert.equal(nav.prepareCourtyard(name),null);
    assert.equal(nav.courtyardFor(name),loaded);
  }
  for(const name of ['frontier','frontier-navigation','frontier-layers','route-blockout/courtyard-view','route-blockout/courtyard-light',
    'route-blockout/courtyard-asia','route-blockout/courtyard-asia-baked']){
    const suffix = {frontier:'-fps44-fps45-fps49','frontier-layers':'-fps53-fps44-fps45'}[name] || '';
    assert.match(assertModuleRelease('src/'+name+'.js'),new RegExp('-zg2(?:-20261210-(?:fn1|pf3-r2|fn1-pf3-r2))?'+suffix+'$'));
  }
});

function inside(x,y,poly){
  let result=false;
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const [a,b]=poly[i],[c,d]=poly[j];
    if((b>y)!==(d>y)&&x<a+(c-a)*(y-b)/(d-b))result=!result;
  }
  return result;
}

test('ZG2 all four-unit foot rectangles clear solid edges and interiors, one four-connected native floor',()=>{
  const pixels=new Uint8Array(W*H);
  let count=0;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(walk(...pt(x+.5,y+.5))){
    pixels[y*W+x]=1;count++;
  }
  const visit=[pixels.indexOf(1)];
  pixels[visit[0]]=0;
  for(const i of visit)for(const j of [i-1,i+1,i-W,i+W]){
    if(pixels[j]&&Math.abs(j%W-i%W)<=1){visit.push(j);pixels[j]=0;}
  }
  assert.ok(count>750000);
  assert.equal(visit.length,count);
  const [rx,ry]=courtyard.foot;
  for(const {id,bases} of solids)for(const poly of bases){
    const X=poly.map(p=>p[0]),Y=poly.map(p=>p[1]);
    for(let x=4*Math.floor((Math.min(...X)-rx)/4);x<=Math.max(...X)+rx;x+=4)
      for(let y=4*Math.floor((Math.min(...Y)-ry)/4);y<=Math.max(...Y)+ry;y+=4){
        for(const offset of [0,.5]){
          const u=x+offset,v=y+offset;
          if(!walk(...pt(u,v)))continue;
          assert.ok(!inside(u,v,poly),[id,u,v].join());
          // Separating axes of a rectangular foot and each base edge.
          poly.forEach(([a,b],k)=>{
            const [c,d]=poly[(k+1)%poly.length];
            if(u<=Math.min(a,c)-rx||u>=Math.max(a,c)+rx||v<=Math.min(b,d)-ry||v>=Math.max(b,d)+ry)return;
            assert.ok(Math.abs((u-a)*(d-b)-(v-b)*(c-a))>=rx*Math.abs(d-b)+ry*Math.abs(c-a)-1e-7,[id,u,v].join());
          });
        }
      }
  }
});

test('ZG2 atlas stays within the mesh projection, transparent openings, depth on both sides of every strip',()=>{
  assert.deepEqual(baked.layers.map(p=>p.id),solids.map(s=>s.id));
  execFileSync('python3',['-c',`
from PIL import Image,ImageChops,ImageDraw
import sys,json
patch,solids=json.load(sys.stdin)
atlas=Image.open(patch['atlas']).getchannel('A')
for p,s in zip(patch['layers'],solids):
 x,y,w,h=p['x'],p['y'],p['w'],p['h']
 u,v=p['source']
 alpha=atlas.crop((u,v,u+w,v+h))
 mask=Image.new('L',(w,h))
 for face in s['faces']:
  ImageDraw.Draw(mask).polygon([(round(a)-x,round(b-c)-y) for a,b,c in face],255)
 assert alpha.getbbox() and not ImageChops.subtract(alpha,mask).getbbox(),p['id']
 if p['id'].startswith('D-fence-') or p['id']=='east-end':
  # Check horizontal slices between the rails for open picket gaps.
  assert max(sum(not alpha.getpixel((i,j)) for i in range(5,w-5)) for j in range(20,26))>=3,p['id']
`],{input:JSON.stringify([baked,solids])});
  const atlas={ok:true,el:{}},view=courtyardView(atlas,court);
  const box={ox:0,oy:0,w:W,h:H};
  for(const [i,p] of baked.layers.entries()){
    const {unit,depths}=p.stripDepth??{unit:p.w,depths:[solids[i].depth]};
    depths.forEach((d,j)=>{
      const x=p.x+j*unit+Math.min(unit,p.w-j*unit)/2;
      const line=solids[i].line;
      if(line){
        const k=line.findIndex(([a])=>a>=x);
        if(k>0){
          const [a,b]=line[k-1],[c,e]=line[k];
          assert.ok(Math.abs(b+(x-a)*(e-b)/(c-a)-d)<.001,p.id);
        }
      }
      for(const dy of [-1,0,1]){
        let cut=false;
        view.clip(...pt(x,d+dy),162,()=>{},box,true)({drawImage(img,u,v,w,h,l){
          if(v===p.source[1]&&u>=p.source[0]&&u<p.source[0]+p.w&&l<=x&&x<l+w)cut=true;
        }});
        assert.equal(cut,dy<=0,[p.id,x,d,dy].join());
      }
    });
  }
});

test('ZG2 gates, side exit, challenge, guide, boss, random spawns and both invasions',()=>{
  const {x,y}=CHALLENGE_STAND.asia;
  function safe(p){assert.ok(walk(...p)&&clearStand(...p,baked),p.join());}
  for(const p of [...Object.values(frontierAnchors(zone)),FRONTIER_EXIT,[.045,.51],[x,y],[.64,.60],start]){
    safe(p);route(p);
  }
  for(const p of [[308,315],[1360,323],[378,661],[1174,724],[423,760],[1460,256],[1148,811],[398,152],[1100,151],[1347,183]])route(pt(...p));
  for(const [a,b] of [[[286,316],[318,423]],[[1371,323],[1352,445]]]){
    assert.ok(nav.frontierSegmentClear(zone,pt(...a),pt(...b)));
  }
  for(let i=0;i<=30;i++){
    const edge=[.47+i*.002,.955];
    safe(edge);route(edge);
    for(let j=0;j<=12;j++){
      const target=[.20+.02*i,.47+.23*j/12];
      if(walk(...target)&&clearStand(...target,baked))route(target,edge);
    }
  }
  for(const key of ['asiaRageBreach','signalAsia']){
    const crowd=breachCrowdActors(zone,key,walk);
    assert.equal(crowd.length,6);
    placeSentries(crowd,baked);
    for(const actor of [...breachApproachActors(zone,key),...crowd]){
      route([actor.x,actor.y]);
      for(let time=0;time<16000;time+=25){
        const {x,y}=swayPose(actor,time);
        safe([x,y]);
      }
    }
  }
});

test('ZG2 nearest recovery, dynamic blockers, silhouette fade and lamp falloff',()=>{
  for(const [x,y] of [[270,402],[1430,374],[1470,496],[376,722],[589,819],[992,818],[1300,783],[1228,815],[1155,782],[355,774],[680,824],[694,924],[959,925]]){
    const p=pt(x,y),q=nav.frontierSnap(zone,p);
    assert.ok(!walk(...p)&&walk(...q),[x,y].join());
    const r=Math.hypot(q[0]*W-x,q[1]*H-y);
    for(let a=x-Math.ceil(r);a<=x+r;a++)for(let b=y-Math.ceil(r);b<=y+r;b++)
      if(Math.hypot(a+.5-x,b+.5-y)<r-1e-6)assert.ok(!walk(...pt(a+.5,b+.5)));
    route(q);
  }
  const a=pt(620,531),b=pt(950,531),blk=[[.5,531/H,.04,.04]];
  assert.ok(!nav.frontierSegmentClear(zone,a,b,blk));
  route(b,a,blk);
  assert.deepEqual(nav.liveBlockers(blk,pt(836,531)),[]);
  const {silhouette}=courtyardView({ok:true},court);
  assert.ok(cover[787][0].length);
  for(let t=0;t<150;t+=50)silhouette(pt(679,787),t);
  assert.equal(silhouette(pt(679,787),150),.55);
  for(let t=200;t<300;t+=50)silhouette(pt(810,440),t);
  assert.equal(silhouette(pt(810,440),300),0);
  const light=courtyardLight(baked),fires=courtyardFires(baked);
  assert.equal(fires.length,16);
  for(const f of fires){
    assert.ok(80*(f.y-f.flame)/f.radius+42<132,f.id);
    assert.equal(light.at(...pt(f.x,f.y)).fire.id,f.id);
  }
  assert.equal(light.at(...pt(836,460)),null);
});
