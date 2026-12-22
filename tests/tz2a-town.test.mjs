import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.location={search:'?blockout=1'};
globalThis.Image=class {};
const {createGame}=await import('../src/game.js');
const {STATIONS,syncSceneZone,MOB,ZONE_EVENTS}=await import('../src/data.js');
const {townFor,prepareTown}=await import('../src/route-blockout/town-floor.js');
const {townMesh}=await import('../src/route-blockout/town-asia.js');
const {fixedBases,stationPlan,housePlan,touchesBase,frontAt}=await import('../src/route-blockout/town-bases.js');
const {townView,inFront}=await import('../src/route-blockout/town-view.js');
const t=await import('../src/town-layout.js?v=k1d');
const {canWalk,resetWalk,findPath,clearLine}=await import('../src/walk.js?v=k1d');
const {stationWorkPoint,workerStandbyPoint}=await import('../src/workers.js');
const {kitchenSpot}=await import('../src/canteen.js');
const {waitingEvents}=await import('../src/npc-stand.js');
const {DEVA_MAP}=await import('../src/deva-map.js');
const {HARBOUR_BELLS}=await import('../src/boatman.js');

function setup(built){
  const g=createGame();
  g.zone='asia';
  syncSceneZone(g.zone);
  resetWalk();
  g.stations=built?STATIONS.map(def=>({def,build:0,fire:0,slots:[]})):[];
  g.syncBlocks(true);
  return g;
}

test('TZ2a first restore loads Asia and repairs feet before sprite images arrive',async()=>{
  assert.equal(townFor('asia'),undefined);
  assert.ok(townFor('th'));
  assert.equal(prepareTown('west'),null);
  const save=createGame().snapshot();
  save.zone='asia';
  save.townSkinMigrated={asia:true};
  Object.assign(save.player,{x:2052,y:680,tx:2200,ty:702,path:[[2200,702]]});
  const g=createGame();
  assert.ok(g.restore(save));
  await prepareTown('asia');
  assert.ok(townFor('asia'));
  assert.equal(prepareTown('asia'),null);
  assert.equal(canWalk(2052,680),false);
  const {x,y,path}=g.player;
  assert.ok(canWalk(x,y));
  assert.equal(path,null);
  const r=Math.hypot(x-2052,y-680);
  for(let i=-Math.floor(r);i<=r;i++)for(let j=-Math.floor(r);j<=r;j++)
    if(Math.hypot(i,j)<r)assert.ok(!canWalk(2052+i,680+j));
  const copy=createGame();
  assert.ok(copy.restore(g.snapshot()));
  assert.deepEqual([copy.player.x,copy.player.y],[x,y]);
});

test('TZ2a foundations change on completion, fire keeps them, removal opens them',()=>{
  const g=setup(false);
  const s={def:STATIONS.find(d=>d.k==='tea'),build:1,slots:[]};
  g.stations.push(s);
  Object.assign(g.player,{x:1536,y:1360});
  g.syncBlocks(true);
  assert.ok(canWalk(1536,1360));
  s.build=0;
  g.syncBlocks();
  assert.ok(!canWalk(1536,1360)&&canWalk(g.player.x,g.player.y));
  s.fire=MOB.burnMax;
  g.syncBlocks(true);
  assert.ok(!canWalk(1536,1360));
  g.stations=[];
  g.syncBlocks();
  assert.ok(canWalk(1536,1360));
});

for(const built of [false,true])test('TZ2a four-unit clearance and connected routes, built='+built,()=>{
  const g=setup(built),layout=townFor(g.zone);
  const bases=[...fixedBases(t.TOWN_HOUSE_SITES,layout),...g.stations.map(s=>stationPlan(s.def,layout)).filter(Boolean)];
  const grid=new Uint8Array(960*640);
  for(let y=0;y<2560;y+=4)for(let x=1240;x<=2580;x+=4){
    if(!canWalk(x,y))continue;
    grid[y*240+x/4]=1;
    assert.ok(!t.townPropBlocks(x,y));
    for(const b of bases)if(touchesBase(b,x,y))assert.fail(b.id+' '+[x,y]);
  }
  const start=1076*240+1860/4,q=[start];
  grid[start]=2;
  for(let i=0;i<q.length;i++)for(const k of [q[i]-960,q[i]+960,q[i]-1,q[i]+1])
    if(grid[k]===1){grid[k]=2;q.push(k);}
  assert.equal(grid.indexOf(1),-1);
  for(const {id,bases} of townMesh().solids)for(const p of bases){
    if(new Set(p.map(String)).size<3)continue;
    const xs=p.map(([x])=>x),ys=p.map(([,y])=>y);
    for(let x=Math.ceil(Math.min(...xs)/4)*4;x<=Math.max(...xs);x+=4)
      for(let y=Math.ceil(Math.min(...ys)/4)*4;y<=Math.max(...ys);y+=4)
        if(layout.central(x,y)&&t.townInPolygon(x,y,p))assert.ok(!canWalk(x,y),id+' '+[x,y]);
  }
  for(const p of [[2040,675],[2130,716],[1448,1728],[1720,1756],[1854,1865],[2182,1692],[2302,1750],[2504,1653]])
    assert.ok(!canWalk(...p),String(p));
  for(const [a,b] of [[[1667,493],[1667,650]],[[2225,1780],[2225,2160]],[[1550,1100],[1550,1290]]])
    assert.equal(clearLine(a,b),false);

  const points=[...t.TOWN_QUEUE,...Object.values(t.TOWN_CREW),...Object.values(t.TOWN_ENTRY),
    t.TOWN_GUARD_POST,t.TOWN_CHALLENGE,t.TOWN_SPOTS.ferry.from,t.TOWN_MERCHANT,t.TOWN_SPOTS.bossPier,
    t.TOWN_FRONTIER,HARBOUR_BELLS.asia,DEVA_MAP.asia,[1236,642],[1236,1076],[2592,1004],[2592,436]];
  for(const ev of ZONE_EVENTS.asia)points.push(...waitingEvents({zone:'asia',
    zoneEventStatus:k=>k===ev.k?'pending':null,eventMapClosed:{['asia:'+ev.k]:true}}));
  for(const d of STATIONS){
    points.push([d.x,d.y],stationWorkPoint(g,d,-34),stationWorkPoint(g,d,34));
    if(d.sx)points.push([d.sx,d.sy]);
  }
  for(let i=0;i<6;i++){
    points.push(workerStandbyPoint(i));
    if(built)points.push(kitchenSpot(g,i));
  }
  for(const point of points){
    const dest=Array.isArray(point)?point:[point.x,point.y];
    let a=[1862,1078];
    const path=findPath(...a,...dest);
    assert.deepEqual(path?.at(-1),dest,String(dest));
    for(const b of path){assert.ok(clearLine(a,b),a+' to '+b);a=b;}
  }
});

test('TZ2a four-unit depth along every facade, cut and cliff face',()=>{
  setup(true);
  const layout=townFor('asia'),ctx={},view=townView(ctx,'asia');
  for(const [i,s] of t.TOWN_HOUSE_SITES.entries()){
    if(i===3||!layout.central(s.x,s.y))continue;
    const plan=housePlan(s,i,layout);
    view.sprite(plan.box,s.y,{},plan);
  }
  for(const d of STATIONS){
    const plan=stationPlan(d,layout);
    if(plan)view.sprite(plan.box,plan.top,{},plan);
  }
  assert.equal(view.sprites.length,12);
  for(const {box,plan,sort} of view.sprites){
    for(let x=Math.ceil(plan.left/4)*4;x<=plan.right;x+=4){
      for(let y=Math.ceil(box.y/4)*4;y<=box.y+box.h+4;y+=4){
        if(layout.central(x,y))assert.equal(view.depth(x,y)<sort,y<frontAt(plan,x));
      }
    }
  }
  for(const [depth,points] of layout.cuts){
    if(typeof depth==='number'){
      assert.equal(inFront({depth,points},depth),null);
      assert.equal(inFront({depth,points},depth-1),points);
      continue;
    }
    const [[l,a],[r,b]]=depth;
    const cliff=points[3][1]===a;
    const top=Math.min(...points.map(p=>p[1]));
    for(let y=Math.ceil(top/4)*4;y<=Math.max(a,b)+4;y+=4){
      const face=inFront({depth,points},y);
      for(let x=Math.ceil(l/4)*4;x<=r;x+=4){
        const toe=a+(b-a)*(x-l)/(r-l);
        if(Math.abs(y-toe)<1e-6)continue;
        assert.equal(!!face&&x>=face[0][0]&&x<=face[1][0],y<toe);
        if(cliff&&face&&layout.central(x,y)&&t.townInPolygon(x,y,face))assert.ok(!canWalk(x,y));
      }
    }
  }
  assert.notEqual(view,townView(ctx,'th'));
});
