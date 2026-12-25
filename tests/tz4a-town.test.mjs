import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.location={search:'?blockout=1'};
globalThis.Image=class {};
const {createGame}=await import('../src/game.js');
const {STATIONS,ZONE_EVENTS,MOB,syncSceneZone}=await import('../src/data.js');
const {canWalk,findPath,clearLine,resetWalk}=await import('../src/walk.js?v=k1d');
const {townFor,prepareTown}=await import('../src/route-blockout/town-floor.js');
const {townView,inFront}=await import('../src/route-blockout/town-view.js');
const {stationPlan,frontAt}=await import('../src/route-blockout/town-bases.js');
const {waitingEvents,standPoints}=await import('../src/npc-stand.js');
const {town,townMesh}=await import('../src/route-blockout/town-cyberhell.js');
const t=await import('../src/town-layout.js?v=k1d');

test('TZ4a loads on entry only and recovers old feet at the nearest legal position',async()=>{
  for(const flag of ['', '?blockout=0']){
    globalThis.location.search=flag;
    const off=await import('../src/route-blockout/town-floor.js?off='+flag);
    assert.equal(off.prepareTown('cyberhell',true),null);
    assert.equal(off.townFor('cyberhell'),undefined);
  }
  globalThis.location.search='?blockout=1';
  assert.equal(prepareTown('cyberhell'),null);
  const save=createGame().snapshot();
  save.zone='cyberhell';
  save.townSkinMigrated={cyberhell:true};
  Object.assign(save.player,{x:1693,y:520,tx:1700,ty:540,path:[[1700,540]]});
  const g=createGame();
  assert.ok(g.restore(save));
  await prepareTown('cyberhell');
  const plan=townFor('cyberhell');
  assert.equal(townFor('west'),undefined);
  assert.equal(townFor('asia'),undefined);
  // TZ4b moves the two outer boundaries to the map edges. Neither
  // side of the former TZ4a joins may fall back to the owner grid.
  assert.deepEqual([-1,0,3839,3840].map(x=>plan.covers(x,400)),[false,true,true,false]);
  assert.deepEqual([1239,1240,2580,2581].map(x=>plan.covers(x,400)),[true,true,true,true]);
  const {x,y,path}=g.player;
  assert.equal(path,null);
  assert.ok(canWalk(x,y));
  const distance=Math.hypot(x-1693,y-520);
  assert.ok(distance>0&&distance<20);
  for(let i=-19;i<=19;i++)for(let j=-19;j<=19;j++)
    if(Math.hypot(i,j)<distance)assert.equal(canWalk(1693+i,520+j),false);
  const restored=createGame();
  assert.ok(restored.restore(g.snapshot()));
  assert.deepEqual([restored.player.x,restored.player.y],[x,y]);
});

async function setup(){
  const g=createGame();
  g.zone='cyberhell';
  await prepareTown(g.zone,true);
  syncSceneZone(g.zone);
  resetWalk();
  return g;
}

test('TZ4a construction, fire and depth use the traced zone 4 foundations',async()=>{
  const g=await setup(),layout=townFor(g.zone);
  const plots={tarang:[1660,400],canteen:[1590,665],sawan:[2510,366],tea:[1535,1360],sala:[2255,1342]};
  for(const state of ['empty','scaffold','built','burned']){
    g.stations=state==='empty'?[]:STATIONS.map(def=>({def,slots:[],build:state==='scaffold'?1:0,fire:state==='burned'?MOB.burnMax:0}));
    g.syncBlocks(true);
    for(const [key,p] of Object.entries(plots)){
      assert.equal(canWalk(...p),state==='empty'||state==='scaffold',key+' '+state);
      const def=STATIONS.find(d=>d.k===key),plan=stationPlan(def,layout);
      const v=townView({},g.zone),sort=def.by-36;
      v.sprite(plan.box,sort,{},plan);
      assert.equal(plan.box.flip,key==='canteen');
      const front=frontAt(plan,p[0]);
      assert.ok(v.depth(p[0],front-1)<sort);
      assert.ok(v.depth(p[0],front+1)>sort);
    }
    for(const p of [[1568,1500],[1861,1600],[2200,904],[2139,1688]])
      assert.equal(canWalk(...p),false,p.join());
    for(const p of [[1816,1320],[2080,1648],[1918,1716],[1715,1285],[2116,804],[1931,955],...t.TOWN_QUEUE])
      assert.ok(canWalk(...p),p.join());
  }
});

test('TZ4a keeps the shard notches and bakes only the painted ground objects',async()=>{
  const g=await setup(),layout=townFor(g.zone);
  const {solids}=townMesh();
  assert.equal(new Set(solids.map(o=>o.id)).size,solids.length);
  assert.equal(layout.cuts.length,solids.reduce((n,s)=>n+(s.structureOnly?0:s.line?s.line.length-1:1),0));
  const rock=solids.find(s=>s.id==='shard-prison-east-wall');
  const points=rock.faces[0].map(([x,y,h])=>[x,y-h]);
  const depth=rock.depth;
  assert.ok(t.townInPolygon(1961,508,inFront({points,depth},485)));
  assert.equal(t.townInPolygon(1945,527,points),false);
  assert.equal(inFront({points,depth},depth),null);
  for(const post of town.posts.filter(p=>p.structureOnly))assert.ok(post.id.startsWith('electric-'));
});

test('TZ4a access to the pier, captives, guard, both joins and landing behind pole 226',async()=>{
  const g=await setup(),layout=townFor(g.zone);
  g.stations=STATIONS.map(def=>({def,slots:[],fire:0}));
  g.syncBlocks(true);
  const closed=Object.fromEntries(ZONE_EVENTS[g.zone].map(ev=>[g.zone+':'+ev.k,true]));
  const visitors=waitingEvents({zone:g.zone,zoneEventStatus:()=> 'pending',eventMapClosed:closed});
  assert.equal(visitors.length,3);
  const targets=[t.TOWN_SPOTS.bossPier,...visitors];
  for(const [i,p] of targets.entries())for(const q of targets.slice(i+1))
    assert.ok(Math.hypot(p.x-q.x,p.y-q.y)>70,'separate event and HOME-67 hits');
  const stands=standPoints(g);
  for(const p of layout.captives)assert.ok(stands.some(q=>p.join()===q.join()));
  const pads=[...layout.captives,...layout.kitchen,...visitors.map(p=>[p.x,p.y]),
    [layout.lupin.x,layout.lupin.y],t.TOWN_GUARD_POST,t.TOWN_SPOTS.ferry.from,
    [1238,635],[1238,1072],[2586,1015],[2588,438],[2520,275],[2500,1000],
    [2140,layout.shoreY(2140,1690)]];
  for(const p of pads){
    let start=t.TOWN_ENTRY.gate;
    const path=findPath(...start,...p);
    assert.deepEqual(path?.at(-1),p,p.join());
    for(const next of path){assert.ok(clearLine(start,next),p.join());start=next;}
  }
});

test('TZ4a water and lava use only the surveyed bank contours',async()=>{
  const g=await setup(),layout=townFor(g.zone);
  const {solids}=townMesh();
  let i=0;
  const indices=[];
  for(const solid of solids){
    if(solid.structureOnly)continue;
    const n=solid.line?solid.line.length-1:1;
    for(let j=0;j<n;j++,i++)if(solid.waterline)indices.push(i);
  }
  assert.deepEqual(layout.waterline,indices);
  assert.ok(indices.length>0);
  assert.ok(solids.find(s=>s.id==='stone-back').waterline);
  assert.ok(solids.find(s=>s.id==='bridge-4').waterline);
  assert.ok(solids.find(s=>s.id==='tea-bank').waterline);
  assert.ok(solids.find(s=>s.id==='brassB-5').waterline);
});

test('TZ4a bridge D crosses the east join directly in both directions',async()=>{
  const g=await setup();
  const endpoints=[[2450,997],[2586,1015]];
  for(const state of ['empty','scaffold','built','burned']){
    g.stations=state==='empty'?[]:STATIONS.map(def=>({def,slots:[],build:state==='scaffold'?1:0,fire:state==='burned'?MOB.burnMax:0}));
    g.syncBlocks(true);
    // The far pier can pinch off a few cells against the east boundary.
    // Flood just the deck, without leaving this strip via the legacy floor.
    const deck=new Set(),width=64;
    for(let y=990;y<=1024;y++)for(let x=2530;x<=2580;x++)
      if(canWalk(x,y))deck.add(y*width+x-2530);
    const start=1010*width+10;
    assert.ok(deck.delete(start));
    const queue=[start];
    for(const k of queue)for(const n of [k-1,k+1,k-width,k+width])
      if(deck.delete(n))queue.push(n);
    assert.equal(deck.size,0,state);
    for(const [i,from] of endpoints.entries()){
      const to=endpoints[1-i],route=findPath(...from,...to);
      assert.deepEqual(route?.at(-1),to);
      let prev=from;
      for(const p of route){
        assert.ok(p[0]>=2412&&p[0]<=2600&&p[1]>=980&&p[1]<=1024,'detour via upper terraces');
        assert.ok(clearLine(prev,p));
        prev=p;
      }
    }
  }
});

test('TZ4b vacant plots, foundations and owner exclusions on both banks',async()=>{
  const g=await setup(),layout=townFor(g.zone);
  const plots={krata:[460,485],dab:[466,975],ngiw:[558,1446],sawan:[2600,379],
    lokan:[3533,480],lan:[3230,864],krajok:[3485,1460]};
  for(const def of STATIONS)assert.ok(stationPlan(def,layout),def.k);
  for(const state of ['empty','scaffold','built','burned']){
    g.stations=state==='empty'?[]:STATIONS.map(def=>({def,slots:[],build:state==='scaffold'?1:0,fire:state==='burned'?MOB.burnMax:0}));
    g.syncBlocks(true);
    for(const [key,p] of Object.entries(plots)){
      assert.equal(canWalk(...p),state==='empty'||state==='scaffold',state+' '+key);
      const def=STATIONS.find(d=>d.k===key),plan=stationPlan(def,layout);
      assert.equal(plan.box.flip,key==='krata');
      const view=townView({},g.zone),sort=def.by-36,front=frontAt(plan,p[0]);
      view.sprite(plan.box,sort,{},plan);
      assert.ok(view.depth(p[0],front-1)<sort&&view.depth(p[0],front+1)>sort,key);
    }
    for(const p of [[837,612],[805,952],[1001,986],[1146,709],[1156,1054],[1206,1119],
      [2890,445],[3105,449],[3142,1598],[3348,1572],[863,598],
      [620,2170],[3010,2140]])
      assert.equal(canWalk(...p),false,state+' '+p);
    for(const p of [[900,625],[905,961],[3000,412],[3218,1573],[3260,1434],[3381,536],[3577,1611]])
      assert.ok(canWalk(...p),state+' '+p);
  }
});

test('TZ4b direct two-way links across every join, bridge and side shelf',async()=>{
  const g=await setup();
  const links=[
    [[1120,686],[1316,595]],[[1125,1032],[1335,1043]],[[1155,1039],[1323,1143]],
    [[2469,451],[2685,450]],[[2462,999],[2693,1062]],
    [[2810,465],[3225,496]],[[687,565],[1083,668]],[[737,968],[1086,1002]],[[3018,1595],[3410,1553]],
    [[496,743],[681,741]],[[544,1210],[730,1203]],[[2690,930],[2990,880]],[[2931,1586],[3079,1594]],
  ];
  for(const state of ['empty','scaffold','built','burned']){
    g.stations=state==='empty'?[]:STATIONS.map(def=>({def,slots:[],build:state==='scaffold'?1:0,fire:state==='burned'?MOB.burnMax:0}));
    g.syncBlocks(true);
    for(const endpoints of links)for(const [i,from] of endpoints.entries()){
      const to=endpoints[1-i],message=state+' '+from+' → '+to;
      const path=findPath(...from,...to);
      assert.deepEqual(path?.at(-1),to,message);
      let prev=from,length=0;
      for(const p of path){
        assert.ok(clearLine(prev,p),message);
        length+=Math.hypot(p[0]-prev[0],p[1]-prev[1]);
        prev=p;
      }
      assert.ok(length<1.3*Math.hypot(to[0]-from[0],to[1]-from[1]),message);
    }
  }
});

test('TZ4b wood handrail leaves daylight between the beam and sill',()=>{
  const {solids}=townMesh();
  const face=solids.find(o=>o.id==='plank-front-bar-2');
  const beam=face.faces[0].map(([x,y,h])=>[x,y-h]);
  assert.ok(t.townInPolygon(3241,1580,beam));
  assert.equal(t.townInPolygon(3241,1586,beam),false);
  assert.equal(inFront({depth:face.depth,points:beam},1597),null);
});

test('TZ4b restores invalid saves on either side to the closest legal foot',async()=>{
  const g=await setup();
  for(const [x,y] of [[837,612],[805,952],[2578,493],[3143,1598],[3474,597]]){
    const save=createGame().snapshot();
    save.zone=g.zone;
    save.townSkinMigrated={cyberhell:true};
    Object.assign(save.player,{x,y,tx:x+5,ty:y+5,path:[[x+5,y+5]]});
    assert.ok(g.restore(save));
    const {x:u,y:v,path}=g.player;
    assert.ok(!canWalk(x,y)&&canWalk(u,v));
    assert.equal(path,null);
    const distance=Math.hypot(x-u,y-v),r=Math.ceil(distance);
    for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++)
      if(Math.hypot(i,j)<distance)assert.equal(canWalk(x+i,y+j),false);
  }
});

test('TZ4b camera keeps neighbouring façades, scaffolds and fire effects',async()=>{
  const g=await setup(),layout=townFor(g.zone);
  const stations=STATIONS.map(def=>({def}));
  const view={x:2600,y:350,w:250,h:140};
  const visible=()=>layout.visibleStations(stations,view).map(st=>st.def.k);
  assert.ok(visible().includes('sawan'));
  assert.ok(!visible().includes('dab'));
  stations.find(st=>st.def.k==='dab').fire=MOB.burnMax;
  stations.find(st=>st.def.k==='lan').build=1;
  for(const id of ['tarang','dab','lan'])assert.ok(visible().includes(id),id);
  assert.deepEqual(layout.visibleStations(stations,null),stations);
});

test('Zone 4: the 15 bare patches the owner opened are walkable, connected and still have solid poles',async()=>{
  const g=await setup();
  const spots=[[1540,952],[1600,1030],[2010,1268],[1815,1330],[1975,1385],[1830,1468],[2040,1470],[2324,1440],
    [2270,1570],[2080,1650],[1570,1650],[1788,1648],[3248,1438],[3584,1618],[3388,540]];
  spots.forEach(([x,y],i)=>{
    assert.ok(canWalk(x,y),`patch ${i+1}`);
    const path=findPath(1918,1716,x,y);
    assert.ok(path?.length,`path to patch ${i+1}`);
    assert.ok(Math.hypot(path.at(-1)[0]-x,path.at(-1)[1]-y)<12,`path ends in patch ${i+1}`);
  });
  const {z4Layout}=await import('../src/z4-poles.js?v=z4-poles');
  const near=z4Layout().poles.filter(p=>[[1539,946],[1966,1264],[1989,1479],[2294,1556]].some(([x,y])=>Math.hypot(p.x-x,p.y-y)<2));
  assert.equal(near.length,4);
  for(const p of near)assert.equal(canWalk(p.x,p.y-1),false,`pole ${p.i}`);
});
