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
  assert.deepEqual([1239,1240,2580,2581].map(x=>plan.covers(x,400)),[false,true,true,false]);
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
    for(const p of [[1816,1320],[2080,1648],[1568,1500],[1861,1600],[2200,904],[2139,1688]])
      assert.equal(canWalk(...p),false,p.join());
    for(const p of [[1918,1716],[1715,1285],[2116,804],[1931,955],...t.TOWN_QUEUE])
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
