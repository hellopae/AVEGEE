import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.location={search:'?blockout=1'};
globalThis.Image=class {};
const {createGame}=await import('../src/game.js');
const {STATIONS,MOB,syncSceneZone}=await import('../src/data.js');
const {canWalk,clearLine,findPath,resetWalk,walkVersion}=await import('../src/walk.js?v=k1d');
const {townFor,prepareTown}=await import('../src/route-blockout/town-floor.js');
const {townMesh,town}=await import('../src/route-blockout/town-west.js');
const {townView,inFront}=await import('../src/route-blockout/town-view.js');
const {stationPlan,frontAt}=await import('../src/route-blockout/town-bases.js');
const {westRescueActors,westDevaPosition,WEST_DEVA_EXIT_MS}=await import('../src/west-events.js');
const t=await import('../src/town-layout.js?v=k1d');

test('TZ3a restore loads only the requested preview and moves old feet to the nearest valid cell',async()=>{
  assert.equal(prepareTown('west'),null);
  const save=createGame().snapshot();
  save.zone='west';
  save.townSkinMigrated={west:true};
  Object.assign(save.player,{x:1694,y:550,tx:1694,ty:540,path:[[1694,540]]});
  const g=createGame();
  assert.ok(g.restore(save));
  await prepareTown('west');
  assert.ok(townFor('west'));
  assert.equal(townFor('asia'),undefined);
  const {x,y,path}=g.player;
  assert.equal(path,null);
  assert.ok(canWalk(x,y));
  const d=Math.hypot(x-1694,y-550);
  assert.ok(d>0&&d<20);
  for(let i=-19;i<=19;i++)for(let j=-19;j<=19;j++)
    if(Math.hypot(i,j)<d)assert.ok(!canWalk(1694+i,550+j));
  const copy=createGame();
  assert.ok(copy.restore(g.snapshot()));
  assert.deepEqual([copy.player.x,copy.player.y],[x,y]);
});

function setup(){
  const g=createGame();
  g.zone='west';
  syncSceneZone(g.zone);
  resetWalk();
  return g;
}
test('TZ3a open plots close at completion and the same outline sorts the intact and burnt facades',()=>{
  const g=setup(),layout=townFor('west');
  const plots={tarang:[1651,398],sawan:[2536,380],tea:[1527,1360],sala:[2252,1345],canteen:[1572,641]};
  for(const state of ['empty','scaffold','built','burned']){
    g.stations=state==='empty'?[]:STATIONS.map(def=>({def,slots:[],build:state==='scaffold'?1:0,fire:state==='burned'?MOB.burnMax:0}));
    g.syncBlocks(true);
    const open=state==='empty'||state==='scaffold';
    for(const [key,p] of Object.entries(plots))assert.equal(canWalk(...p),open,key+' '+state);
    if(!open){
      const view=townView({},g.zone);
      for(const {def} of g.stations){
        if(!plots[def.k])continue;
        const plan=stationPlan(def,layout);
        view.sprite(plan.box,plan.top,{},plan);
        for(let x=Math.ceil(plan.left);x<=Math.min(plan.right,2580);x++){
          const foot=frontAt(plan,x);
          assert.ok(!canWalk(x,foot));
          assert.ok(view.depth(x,foot-1)<plan.top&&view.depth(x,foot+1)>plan.top);
        }
      }
    }
    for(const p of [[2198,1250],[1356,564],[2450,991],[2520,275],[2456,1691],[2225,1780],[1920,2535],
      [1238,635],[1238,1072],[2586,1015],[2588,438],...t.TOWN_QUEUE,...t.TOWN_STAIRS.map(s=>s.point)]){
      let from=[1862,1078];
      const path=findPath(...from,...p);
      assert.deepEqual(path?.at(-1),p,state+' '+p);
      for(const to of path){assert.ok(clearLine(from,to));from=to;}
    }
  }
});

test('TZ3a mask boundaries, ice, pillars, lifted branches and snow',()=>{
  const g=setup(),layout=townFor('west');
  g.stations=[];g.syncBlocks(true);
  assert.ok(layout.central(1240,0)&&layout.central(2580,2559));
  assert.ok(!layout.central(1239,600)&&!layout.central(2581,1000));
  // Flat-looking holes that aren't vacant plots stay out of bounds.
  for(const p of [[1587,1635],[2114,1643],[1561,1431],[1956,1251]])assert.ok(!canWalk(...p));
  for(const p of [[1603,1618],[2189,1006],[2450,998]])assert.ok(canWalk(...p));
  const railing=id=>{
    const index=town.rails.findIndex(r=>r.id===id);
    const first=town.rails.slice(0,index).reduce((n,r)=>n+r.line.length-1,0);
    const span=town.rails[index].line.findIndex(([x])=>x>2450)-1;
    const [depth,points]=layout.cuts[first+span];
    return inFront({depth,points},998);
  };
  assert.equal(railing('arch-far'),null);
  assert.ok(t.townInPolygon(2450,998,railing('arch-near-curb')));
  for(const p of [[1694,550],[1862,1580],[1991,1680],[2182,1697],[2422,1660],[1987,2360],
    [2131,871],[1554,586],[2010,1190],[2475,1022],[2015,1732],[1910,205]])assert.ok(!canWalk(...p),String(p));
  for(const {id,bases} of townMesh().solids)for(const p of bases){
    if(new Set(p.map(String)).size<3)continue;
    const xs=p.map(([x])=>x),ys=p.map(([,y])=>y);
    for(let x=Math.ceil(Math.min(...xs));x<=Math.max(...xs);x++)
      for(let y=Math.ceil(Math.min(...ys));y<=Math.max(...ys);y++)
        if(layout.central(x,y)&&t.townInPolygon(x,y,p))assert.ok(!canWalk(x,y),id+' '+[x,y]);
  }
  const offset=town.rails.reduce((n,r)=>n+r.line.length-1,0);
  const cut=id=>layout.cuts[offset+town.posts.findIndex(p=>p.id===id)];
  const [depth,points]=cut('road-spruce');
  assert.ok(points.some(([x,y])=>x===2416&&y===744));
  assert.ok(inFront({points,depth},depth-1));
  assert.equal(inFront({points,depth},depth),null);
  const [,twigs]=cut('twig-west-bank');
  assert.ok(twigs.length>80);
  const snow=layout.snowFootprint(layout,walkVersion(),canWalk);
  assert.ok(snow.track({x:1921,y:1710}));
  assert.ok(!snow.track({x:1862,y:1580}));
  assert.ok(!snow.patch(1879,1560,32,10));
  const footprint={x:1651,y:398};
  assert.ok(snow.track(footprint));
  g.stations=[{def:STATIONS.find(d=>d.k==='tarang'),slots:[]}];g.syncBlocks(true);
  assert.ok(!layout.snowFootprint(layout,walkVersion(),canWalk).track(footprint));
});

test('TZ3a rescue and Eirlin waiting poses are reachable on the retained and projected ground',()=>{
  const g=setup();g.stations=[];g.syncBlocks(true);
  const rescue=westRescueActors({zone:g.zone,zoneEventStatus:()=>'pending'});
  assert.equal(rescue.length,5);
  for(const {x,y} of [...rescue,westDevaPosition({arrived:true,elapsed:WEST_DEVA_EXIT_MS}),t.TOWN_SPOTS.bossPier])
    assert.deepEqual(findPath(1862,1078,x,y)?.at(-1),[x,y]);
});
