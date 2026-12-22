import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

// Standalone process, like a fresh navigation to the opt-in URL. Keep the
// image requests pending: structural collision must work before art loads.
globalThis.location={search:'?blockout=1'};
globalThis.Image=class {};
const {createGame}=await import('../src/game.js');
const {STATIONS,syncSceneZone,MOB}=await import('../src/data.js');
const t=await import('../src/town-layout.js?v=k1d');
const {canWalk,findPath,clearLine,resetWalk,walkVersion}=await import('../src/walk.js?v=k1d');
const {townPreview,central}=await import('../src/route-blockout/town-floor.js');
const {townMesh}=await import('../src/route-blockout/town.js');
const {cuts}=await import('../src/route-blockout/town-baked.js');
const {inFront,townView}=await import('../src/route-blockout/town-view.js');
const {housePlan,stationPlan,fixedBases,frontAt}=await import('../src/route-blockout/town-bases.js');
const {kitchenSpot,canteenPoint}=await import('../src/canteen.js');
const {workerStandbyPoint}=await import('../src/workers.js');

function setup(built){
  const g=createGame();
  syncSceneZone('th');resetWalk();
  g.stations=built?STATIONS.map(def=>({def,build:0,fire:0,slots:[]})):[];
  g.syncBlocks(true);
  return g;
}
test('TZ1a town overlay has separate versioned imports and retains owner exclusions',()=>{
  assert.ok(townPreview);
  const map=JSON.parse(readFileSync('index.html','utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]).imports;
  for(const k of ['town','town-baked','town-bases','town-floor','town-view','town-viewer'])
    assert.match(map['./src/route-blockout/'+k+'.js'],/\?v=.+tz1a/);
  setup(false);
  for(const p of [[1330,514],[1460,527],[1536,551],[1978,530],[1400,1050],[1462,1040],
    [1610,1122],[1540,1492],[1700,1720],[2080,1718],[1835,1800],[2240,1810],[2176,1696],[2302,1695],[2176,1791],[2300,1791],[1861,1506],[1990,1507],[1877,1720],
    [1979,1740],[1764,1247],[1937,1240]])assert.equal(canWalk(...p),false,String(p));
  for(const p of [[2110,862],[2177,1053],[1358,1217],[1316,1354],[1922,631],[2121,695],
    [2026,1240],[1479,1430],[2250,1402],[2225,1780],[1917,2364]])assert.ok(canWalk(...p),String(p));
  // One-unit slivers at root/roof intersections can be invisible to a
  // four-unit flood fill. Preserve the individual regression samples.
  for(const p of [[1950,478],[1951,478],[1589,514],[1594,514],[1817,627],[1818,627],
    [1478,1055],[1477,1059],[1597,515],[1502,1098],[1514,1483]])
    assert.equal(canWalk(...p),false,'sliver '+p);
  assert.equal(clearLine([1667,493],[1667,650]),false);
  assert.equal(clearLine([2225,1780],[2225,2150]),false);
  assert.equal(clearLine([1572,1080],[1572,1230]),false);
});

test('TZ1a town station lifecycle and nearest relocation use the traced base',()=>{
  const g=setup(false),s={def:STATIONS.find(d=>d.k==='canteen'),build:1,fire:0,slots:[]};
  g.stations.push(s);g.syncBlocks(true);
  assert.ok(canWalk(1572,650));
  Object.assign(g.player,{x:1572,y:650,tx:1572,ty:655,path:[[1572,655]]});
  const before=walkVersion();
  s.build=0;g.syncBlocks();
  assert.ok(walkVersion()>before);
  assert.ok(!canWalk(1572,650)&&canWalk(g.player.x,g.player.y));
  const radius=Math.hypot(g.player.x-1572,g.player.y-650);
  for(let dx=-radius|0;dx<=radius;dx++)for(let dy=-radius|0;dy<=radius;dy++)
    if(Math.hypot(dx,dy)<radius)assert.ok(!canWalk(1572+dx,650+dy));
  assert.equal(g.player.path,null);
  s.fire=MOB.burnMax;g.syncBlocks(true);
  assert.ok(!canWalk(1572,650),'fire overlay retains the standing facade');
  g.stations=[];g.syncBlocks(true);
  assert.ok(canWalk(1572,650));
});

test('TZ1a stale town save is repaired on restore, then stable on reload',()=>{
  const data=setup(false).snapshot();
  Object.assign(data.player,{x:1460,y:527,tx:1500,ty:540,path:[[1500,540]]});
  const a=createGame();assert.ok(a.restore(data));
  assert.ok(canWalk(a.player.x,a.player.y));assert.equal(a.player.path,null);
  const b=createGame();assert.ok(b.restore(a.snapshot()));
  assert.deepEqual([b.player.x,b.player.y],[a.player.x,a.player.y]);
});

for(const built of [false,true])test('TZ1a routes, 4-unit connectivity and base clearance, built='+built,()=>{
  const g=setup(built);
  const targets=[...t.TOWN_STAIRS.map(a=>a.point),...Object.values(t.TOWN_SPOTS).map(a=>a.from??[a.x,a.y]),
    ...Object.values(t.TOWN_ENTRY),...Object.values(t.TOWN_CREW),...t.TOWN_QUEUE,t.TOWN_CHALLENGE,t.TOWN_GUARD_POST,
    [t.TOWN_FRONTIER.x,t.TOWN_FRONTIER.y],[t.TOWN_MERCHANT.x,t.TOWN_MERCHANT.y]];
  for(const d of STATIONS){
    targets.push([d.x,d.y]);
    if(d.sx&&central(d.sx,d.sy))targets.push([d.sx,d.sy]);
  }
  for(const [l,u,r,b] of Object.values(t.TOWN_CREW_STAGE)){
    for(const x of [l,r])for(const y of [u,b])targets.push([x,y]);
    for(let y=u;y<=b;y+=4)for(let x=l;x<=r;x+=4)assert.ok(canWalk(x,y),'stage '+[x,y]);
  }
  for(let i=0;i<6;i++)targets.push(workerStandbyPoint(i));
  if(built)targets.push(canteenPoint(g));
  function reach(start,target){
    assert.ok(canWalk(...target),String(target));
    const path=findPath(...start,...target);
    assert.ok(path?.length,String(target));
    let p=start,length=0;
    for(const q of path){
      assert.ok(clearLine(p,q),p+' -> '+q);
      length+=Math.hypot(p[0]-q[0],p[1]-q[1]);
      p=q;
    }
    assert.deepEqual(p,target);
    return length;
  }
  for(const p of targets)reach([1862,1078],p);
  if(built){
    const kitchen=Array.from({length:6},(_,i)=>kitchenSpot(g,i));
    assert.equal(new Set(kitchen.map(String)).size,6);
    for(const p of kitchen)reach([1862,1078],p);
  }
  reach(t.TOWN_ENTRY.gate,t.TOWN_CHALLENGE);
  reach(t.TOWN_SPOTS.ferry.from,t.TOWN_ENTRY.goal);
  reach(t.TOWN_ENTRY.nira,t.TOWN_ENTRY.niraGoal);

  // A successful route around the other side of the map would still
  // leave a broken seam. Bound the detour at each shared approach.
  for(const [a,b] of [[[1080,690],[1470,478]],[[1060,1000],[1460,1000]],
      [[2252,834],[2460,470]],[[2360,993],[2620,1005]],[[1900,400],[1880,462]]])
    assert.ok(reach(a,b)<1.6*Math.hypot(a[0]-b[0],a[1]-b[1]),'detour '+a);

  const W=960,H=640,grid=new Uint8Array(W*H);
  const plans=[...fixedBases(t.TOWN_HOUSE_SITES),...g.stations.map(s=>stationPlan(s.def)).filter(Boolean)];
  for(let y=0;y<2560;y+=4)for(let x=0;x<3840;x+=4){
    if(!canWalk(x,y))continue;
    grid[y/4*W+x/4]=1;
    if(!central(x,y))continue;
    assert.ok(!t.townOwnerBlocked(x,y));
    for(const b of plans){
      if(x<b.left-4||x>b.right+4||y<b.top-2||y>b.bottom+2)continue;
      for(const dx of [-4,0,4])for(const dy of [-2,0,2])
        assert.ok(!t.townInPolygon(x+dx,y+dy,b.polygon),b.id+' at '+[x,y]);
    }
  }
  for(const {id,bases} of townMesh().solids)for(const base of bases){
    const xs=base.map(p=>p[0]),ys=base.map(p=>p[1]);
    for(let y=Math.ceil(Math.min(...ys)/4)*4;y<=Math.max(...ys);y+=4)
      for(let x=Math.ceil(Math.min(...xs)/4)*4;x<=Math.max(...xs);x+=4)
        if(central(x,y)&&t.townInPolygon(x,y,base))assert.ok(!canWalk(x,y),id+' '+[x,y]);
  }
  const q=[270*W+465];grid[q[0]]=2;
  for(let i=0;i<q.length;i++){
    const k=q[i];
    for(const n of [k-1,k+1,k-W,k+W])if(grid[n]===1){grid[n]=2;q.push(n);}
  }
  for(let y=440;y<2560;y+=4)for(let x=1240;x<=2580;x+=4)
    assert.notEqual(grid[y/4*W+x/4],1,'isolated '+[x,y]);
});

test('TZ1a depth follows each mirrored plinth and cuts stop at the base',()=>{
  const g=setup(true),view=townView({});
  const plans=g.stations.map(s=>stationPlan(s.def)).filter(Boolean);
  t.TOWN_HOUSE_SITES.forEach((s,i)=>{if(i!==3&&central(s.x,s.y))plans.push(housePlan(s,i));});
  for(const plan of plans){
    const {box}=plan,sort=plan.id.startsWith('house-')?box.y+box.h:plan.top;
    view.sprites.length=0;
    view.sprite(box,sort,{},plan);
    for(let x=Math.ceil(plan.left/4)*4;x<=plan.right;x+=4)
      for(let y=Math.ceil(box.y/4)*4;y<=box.y+box.h+4;y+=4)
        if(central(x,y))assert.equal(view.depth(x,y)<sort,y<frontAt(plan,x),plan.id+' '+[x,y]);
  }
  for(const [depth,points] of cuts){
    const top=Math.min(...points.map(p=>p[1])),base=typeof depth==='number'?depth:Math.max(...depth.map(p=>p[1]));
    assert.equal(inFront({depth,points},base),null);
    assert.deepEqual(inFront({depth,points},top-1),points);
    if(Array.isArray(depth)){
      const [[x1,y1],[x2,y2]]=depth;
      for(let y=Math.ceil(top/4)*4;y<base;y+=4){
        const face=inFront({depth,points},y);
        for(let x=Math.ceil(x1/4)*4;x<x2;x+=4){
          const actual=face&&x>=face[0][0]&&x<=face[1][0];
          const at=y1+(x-x1)*(y2-y1)/(x2-x1);
          if(Math.abs(at-y)>1e-6)assert.equal(actual,y<at,'depth at '+[x,y]);
        }
      }
    }
    // Uprights can legitimately hide feet behind their cap. A vertical
    // cliff face, on the other hand, must not cover open paving.
    if(typeof depth==='number'||points[3][1]!==depth[0][1])continue;
    for(let y=Math.ceil(top/4)*4;y<base;y+=4){
      const face=inFront({depth,points},y);
      for(let x=Math.ceil(points[0][0]/4)*4;x<=points[1][0];x+=4)
        if(t.townInPolygon(x,y,face))assert.ok(!canWalk(x,y),'clipped floor '+[x,y]);
    }
  }
});

test('TZ1a the silhouette reads each picture once, then follows cover without touching pixels',ctx=>{
  const old=globalThis.document;
  ctx.after(()=>{if(old===undefined)delete globalThis.document;else globalThis.document=old;});
  let reads=0;
  globalThis.document={createElement:()=>({getContext(){
    return {drawImage(){},getImageData:(_x,_y,w,h)=>{
      reads++;
      // Left half opaque, right half clear.
      return {data:Uint8ClampedArray.from({length:4*w*h},(_,i)=>i%4===3&&(i>>2)%w<w/2?255:0)};
    }};
  }})};
  const picture={naturalWidth:200,naturalHeight:200},x=1920,y=2200,h=64;
  const run=(box,time)=>{
    const view=townView(globalThis);
    view.sprite(box,y+50,picture);
    return view.silhouette(x,y,h,time);
  };
  const box={x:x-50,y:y-150,w:200,h:200};
  let time=1000,alpha;
  for(let i=0;i<40;i++)alpha=run(box,time+=16);
  assert.equal(alpha,.55,'covered by the opaque half');
  for(let i=0;i<40;i++)alpha=run({...box,flip:true},time+=16);
  assert.equal(alpha,0,'the mirrored picture is clear here');
  assert.equal(reads,1,'one read per picture, not per frame');
});
