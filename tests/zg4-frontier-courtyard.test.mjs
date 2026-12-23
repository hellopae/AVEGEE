import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {assertModuleRelease} from './helpers/release-imports.mjs';
import {courtyard} from '../src/route-blockout/courtyard-cyberhell.js';
import {mesh} from '../src/route-blockout/mesh.js';
import {courtyardView,clearStand,placeSentries} from '../src/route-blockout/courtyard-view.js';
import {courtyardLight,courtyardFires} from '../src/route-blockout/courtyard-light.js';
import {frontierAnchors,frontierSession,frontierExits,frontierRoadMouth,courtKeeper} from '../src/frontier.js';
import {CHALLENGE_STAND} from '../src/data.js';
import {bossGuideCombatant} from '../src/boss-guides.js';
import {breachApproachActors,breachCrowdActors,swayPose} from '../src/breach-approach.js';

const zone='cyberhell',[,,W,H]=courtyard.bounds,pt=(x,y)=>[x/W,y/H];
async function navigation(search){
  const original=globalThis.location;
  try{
    globalThis.location={search};
    return await import('../src/frontier-navigation.js?zg4'+search);
  }finally{
    if(original===undefined)delete globalThis.location;
    else globalThis.location=original;
  }
}
const nav=await navigation('?blockout=1&light=0');
assert.equal(nav.courtyardFor(zone),undefined);
nav.frontierSnap(zone,[0,0]);
await nav.prepareCourtyard(zone);
const court=nav.courtyardFor(zone),{baked}=court,{solids}=mesh(courtyard);
const walk=(x,y)=>nav.frontierWalkable(zone,x,y);
const {player}=frontierSession(zone),start=[player.x,player.y];
const box={ox:0,oy:0,w:W,h:H};
function route(target,from=start,blockers){
  const path=nav.frontierPath(zone,from,target,blockers);
  assert.ok(path.length,'no route to '+target);
  for(const p of path){
    assert.ok(nav.frontierSegmentClear(zone,from,p,blockers),[from,p].join());
    from=p;
  }
  if(blockers)assert.ok(Math.hypot(from[0]-target[0],from[1]-target[1])<.09);
  else assert.deepEqual(from,target);
}

test('ZG4 preview only, included in the release map and loaded once',async()=>{
  assert.equal(court,await import('../src/route-blockout/courtyard-cyberhell-baked.js'));
  assert.equal(nav.prepareCourtyard(zone),null);
  for(const other of ['asia','west'])assert.equal(nav.courtyardFor(other),undefined);
  for(const query of ['','?light=1','?blockout=0','?blockout=2']){
    const plain=await navigation(query);
    assert.equal(plain.prepareCourtyard(zone),null);
    assert.equal(plain.courtyardFor(zone),undefined);
  }
  for(const file of ['frontier','frontier-navigation','route-blockout/mesh','route-blockout/courtyard-light',
    'route-blockout/courtyard-view','route-blockout/courtyard-cyberhell','route-blockout/courtyard-cyberhell-baked'])
    assert.match(assertModuleRelease('src/'+file+'.js'),/\?v=[^-]+-[^-]+-zg4-.+$/);
});

test('ZG4 one four-connected floor and every foot rectangle clear of solid edges and interiors',()=>{
  const free=new Uint8Array(W*H);
  let count=0;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(walk(...pt(x+.5,y+.5))){
    free[y*W+x]=1;
    count++;
  }
  const [rx,ry]=courtyard.foot;
  for(const {id,bases} of solids)for(const polygon of bases){
    const xs=polygon.map(p=>p[0]),ys=polygon.map(p=>p[1]);
    for(let y=Math.floor(Math.min(...ys)-ry);y<Math.max(...ys)+ry;y++)
      for(let x=Math.floor(Math.min(...xs)-rx);x<Math.max(...xs)+rx;x++)if(free[y*W+x]){
        const u=x+.5,v=y+.5;
        let inside=false;
        for(let i=0,j=polygon.length-1;i<polygon.length;j=i++){
          const [a,b]=polygon[j],[c,d]=polygon[i];
          if((b>v)!==(d>v)&&u<a+(v-b)*(c-a)/(d-b))inside=!inside;
          // Separating axes for an edge and an axis-aligned foot.
          if(u+rx<=Math.min(a,c)||u-rx>=Math.max(a,c)||v+ry<=Math.min(b,d)||v-ry>=Math.max(b,d))continue;
          if(Math.abs((u-a)*(d-b)-(v-b)*(c-a))<rx*Math.abs(d-b)+ry*Math.abs(c-a)-1e-7)
            assert.fail([id,u,v].join());
        }
        assert.equal(inside,false,id);
      }
  }
  const queue=[free.indexOf(1)];
  free[queue[0]]=0;
  for(const i of queue)for(const j of [i-W,i+W,i-1,i+1])if(free[j]&&Math.abs(i%W-j%W)<=1){
    free[j]=0;
    queue.push(j);
  }
  assert.ok(count>650000);
  assert.equal(queue.length,count);
  for(let y=775;y<H;y++)for(let x=745;x<=930;x++)assert.ok(walk(...pt(x,y)));
  for(const [x,y] of [[708,300],[966,300],[236,576],[1446,576],[475,362],[1095,338],
    [251,481],[1192,401],[1450,449],[125,596],[1560,596],[710,830],[969,831]])
    assert.equal(walk(...pt(x,y)),false,[x,y].join());
});

function clipAt(view,layer,x,y,outline=false){
  let alpha=0;
  view.clip(...pt(x,y),200,()=>{},box,true,false,outline)({
    globalAlpha:1,drawImage(_,u,v,w,h,left){
      if(v===layer.source[1]&&u>=layer.source[0]&&u<layer.source[0]+layer.w&&left<=x&&x<left+w)
        alpha=this.globalAlpha;
    }
  });
  return alpha;
}
test('ZG4 the actual clipper sorts every post and each rail strip at its own base',()=>{
  const view=courtyardView({ok:true,el:{}},court);
  assert.deepEqual(baked.layers.map(p=>p.id),solids.map(p=>p.id));
  for(const [i,p] of baked.layers.entries()){
    const solid=solids[i];
    const {unit,depths}=p.stripDepth??{unit:p.w,depths:[solid.depth]};
    for(const [j,d] of depths.entries()){
      const x=p.x+j*unit+Math.min(unit,p.w-j*unit)/2;
      if(solid.line){
        const [[a,b],[c,e]]=solid.line;
        const depth=b+(e-b)*Math.min(1,(x-a)/(c-a));
        assert.ok(Math.abs(depth-d)<.001,p.id);
      }
      for(const offset of [-1,0,1])
        assert.equal(clipAt(view,p,x,d+offset)>0,offset<=0,[p.id,x,d,offset].join());
    }
  }
  const tree=baked.layers.find(p=>p.id==='E-bough');
  assert.equal(clipAt(view,tree,1437,207),.45);
  assert.equal(clipAt(view,tree,1437,270),1);
  for(let t=0;t<=250;t+=50)view.silhouette(pt(1407,412),t);
  assert.equal(view.silhouette(pt(1407,412),300),.55);
});

test('ZG4 no cutout with a deeper base erases a flame, including during silhouette fade',()=>{
  const view=courtyardView({ok:true,el:{}},court),fires=courtyardFires(baked),light=courtyardLight(baked);
  assert.equal(fires.length,14);
  for(const f of fires){
    const arc=baked.layers.find(p=>p.id===f.id);
    assert.equal(arc.depth,f.y);
    assert.equal(light.at(...pt(f.x,f.y)).fire.electric,'0,195,255');
    assert.ok(80*(f.y-f.flame)/f.radius+29<132);
    for(const outline of [true,false]){
      assert.equal(clipAt(view,arc,f.x,f.y-1,outline),1);
      assert.equal(clipAt(view,arc,f.x,f.y+1,outline),0);
    }
  }
  execFileSync('python3',['-c',`
import json,sys
from PIL import Image,ImageDraw,ImageChops
b,solids=json.load(sys.stdin)
atlas=Image.open(b['atlas']).getchannel('A')
masks={}
for p,obj in zip(b['layers'],solids):
 x,y,w,h=(p[k] for k in ('x','y','w','h'))
 u,v=p['source']
 m=atlas.crop((u,v,u+w,v+h))
 ref=Image.new('L',tuple(b['bounds'][2:]))
 for panel in obj['faces']:
  ImageDraw.Draw(ref).polygon([(round(a),round(b-c)) for a,b,c in panel],255)
 assert ref.getbbox()==(x,y,x+w,y+h) and not ImageChops.difference(m,ref.crop(ref.getbbox())).getbbox(),p['id']
 masks[p['id']]=(x,y,m)
def pixel(key,x,y):
 a,b,m=masks[key]
 return m.getpixel((x-a,y-b)) if 0<=x-a<m.width and 0<=y-b<m.height else 0
for key,x,y in [('W-curve-7',615,753),('E-curve-1',1027,752),('W-curve-4',423,701),
                ('E-curve-4',1255,702),('E-return',1119,272),('station-side',303,354),
                ('curve-flag-304',314,713),('torii-banner',1422,419)]:
 assert not pixel(key,x,y),(key,x,y)
for key,x,y in [('W-curve-7',622,753),('E-curve-1',1022,752),('W-curve-4',423,711),
                ('E-curve-4',1255,713),('curve-flag-304',304,716),('curve-flag-1376',1376,716)]:
 assert pixel(key,x,y),(key,x,y)
for key,x,y,cy,r in b['fires']:
 assert pixel(key,x,cy) and pixel(key,x,cy-8)
 a,t,arc=masks[key]
 for p in b['layers']:
  if p['depth']<=y:continue
  u,v,m=masks[p['id']]
  other=m.crop((a-u,t-v,a-u+arc.width,t-v+arc.height))
  assert not ImageChops.darker(arc,other).getbbox(),(key,p['id'])
`],{input:JSON.stringify([baked,solids])});
});

test('ZG4 both road arrivals, spawn range, NPCs and both invasion formations',async()=>{
  const anchors=frontierAnchors(zone),exits=frontierExits({zone},{});
  assert.deepEqual(anchors.NIRA,[.548,.30]);
  assert.deepEqual(anchors.GUARD,[.46,.30]);
  assert.deepEqual(exits.map(e=>e.id),['gate','bottom']);
  const safe=p=>assert.ok(walk(...p)&&clearStand(...p,baked),p.join());
  const {x,y}=CHALLENGE_STAND[zone];
  const g={zone,zoneEventStatus:()=> 'cleared',guard:{morale:100},bossGuides:{version:2,zones:{west:{won:true,following:true}}}};
  assert.equal(courtKeeper(g).art,'crew-guard');
  assert.equal(bossGuideCombatant(g).name,'HOME-67');
  for(const p of [...Object.values(anchors),...exits.map(e=>e.point),[x,y],[.64,.60],start]){
    safe(p);route(p);
  }
  for(const back of [true,false]){
    const entry=frontierRoadMouth(zone,back);
    safe(entry);route(anchors.GATE,entry);
  }
  for(const p of [[836,100],[708,276],[708,320],[966,276],[966,320],[236,550],[236,598],
    [1446,550],[1446,598],[343,388],[1229,360],[1387,471],[704,750],[970,750],[745,940],[930,940]])
    route(pt(...p));
  for(let i=0;i<=100;i++){
    const spawn=[.47+.0006*i,.955];
    safe(spawn);route(start,spawn);
  }
  const legacy=await navigation('');
  for(const key of ['cyberBreach','cyberSignal']){
    const original=breachCrowdActors(zone,key,(x,y)=>legacy.frontierWalkable(zone,x,y));
    const crowd=breachCrowdActors(zone,key,walk);
    placeSentries(crowd,baked);
    for(const [i,en] of crowd.entries()){
      const old=original[i];
      assert.equal(en.art,old.art);
      assert.ok(Math.hypot(en.x-old.x,en.y-old.y)<1e-12,en.id);
      const beat=i===1?11:i===3?22:old.sway.ax*W;
      assert.ok(Math.abs(en.sway.ax*W-beat)<1e-9,en.id);
    }
    const army=[...breachApproachActors(zone,key),...crowd];
    assert.equal(army.length,9);
    const stations=[anchors.NIRA,anchors.GUARD,...army.map(en=>[en.x,en.y])];
    const blockers=stations.map(p=>[...p,.045*H/W,.022]);
    for(const p of stations)route(p,start,blockers);
    for(const en of army)for(let t=0;t<16000;t+=25){
      const pose=swayPose(en,t);
      safe([pose.x,pose.y]);
    }
  }
});

test('ZG4 old saves in closed bases resolve to the nearest playable pixel',()=>{
  for(const [x,y] of [[708,300],[966,296],[1446,572],[236,572],[281,489],[1346,464],[1192,403]]){
    const dest=nav.frontierSnap(zone,pt(x,y));
    const r=Math.hypot(dest[0]*W-x,dest[1]*H-y);
    assert.ok(r>0&&walk(...dest));
    for(let i=x-Math.ceil(r);i<x+r;i++)for(let j=y-Math.ceil(r);j<y+r;j++)
      if(Math.hypot(i+.5-x,j+.5-y)<r-1e-6)assert.equal(walk(...pt(i+.5,j+.5)),false);
    route(dest);
  }
});
