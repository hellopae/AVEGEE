import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.location={search:'?blockout=1'};
globalThis.Image=class {};
const {createGame}=await import('../src/game.js');
const {STATIONS,syncSceneZone,MOB}=await import('../src/data.js');
const {townFor,prepareTown}=await import('../src/route-blockout/town-floor.js');
const {frontAt,stationPlan,housePlan}=await import('../src/route-blockout/town-bases.js');
const {townView}=await import('../src/route-blockout/town-view.js');
const {BRIDGE_RAILS,onBridgeRail}=await import('../src/town-bridge-rails.js');
const {TOWN_HOUSE_SITES,TOWN_STAIRS}=await import('../src/town-layout.js?v=k1d');
const {canWalk,clearLine,findPath,resetWalk}=await import('../src/walk.js?v=k1d');
const {stationWorkPoint}=await import('../src/workers.js');

await prepareTown('asia');
const layout=townFor('asia');
function setup(state){
  const g=createGame();
  g.zone='asia';
  syncSceneZone('asia');
  resetWalk();
  g.stations=state==='empty'?[]:STATIONS.map(def=>({
    def,build:state==='scaffold'?1:0,fire:state==='fire'?MOB.burnMax:0,slots:[],
  }));
  g.syncBlocks(true);
  return g;
}
const plots={krata:[470,512],dab:[447,1026],ngiw:[562,1482],sawan:[2546,360],
  lokan:[3548,457],lan:[3218,870],krajok:[3498,1459]};
function route(from,to){
  const path=findPath(...from,...to);
  assert.deepEqual(path?.at(-1),to,from+' → '+to);
  let prev=from;
  for(const p of path){
    assert.ok(clearLine(prev,p),prev+' → '+p);
    prev=p;
  }
  return path;
}

for(const state of ['empty','scaffold','built','fire'])test('TZ2b access and foundations — '+state,()=>{
  const g=setup(state),origin=[1862,1078];
  assert.deepEqual(layout.bounds,[0,0,3840,2560]);
  for(const d of STATIONS.filter(d=>plots[d.k])){
    assert.equal(canWalk(...plots[d.k]),state==='empty'||state==='scaffold',d.k);
    const workers=[-34,34].map(dx=>stationWorkPoint(g,d,dx));
    assert.ok(workers[0][0]<d.x&&workers[1][0]>d.x,d.k);
    for(const p of [[d.x,d.y],[d.sx,d.sy],...workers])route(origin,p);
    route([d.x,d.y],origin);
  }
  for(const {point} of TOWN_STAIRS)route(origin,point);
  g.zoneEventStatus=()=>'pending';
  g.ensureEventRaider('asiaPrisonFire');
  const raider=g.mobs.find(m=>m.eventKey==='asiaPrisonFire');
  route(origin,[raider.x,raider.y]);
  route([raider.x,raider.y],origin);
  // The two shelves are reached around the houses. The northern stair
  // still connects to the city through the passage behind the gate.
  for(const p of [[2520,275],[635,720],[709,1198],[2960,1608],[360,316],[612,1584]]){
    route(origin,p);
    route(p,origin);
  }
  for(const p of [[645,749],[678,1223],[710,610],[493,1540],[450,1654],[730,1700],
    [2610,1060],[2790,1170],[3427,1556],[3569,1369],[726,2100],[3290,2230]])
    assert.equal(canWalk(...p),false,String(p));
  for(const [from,to] of [[[730,545],[1100,680]],[[775,953],[1080,1038]],[[2990,950],[2990,1110]],
    [[2950,1608],[3000,1140]],[[610,584],[610,722]]])assert.ok(!clearLine(from,to),from+" to "+to);
  assert.equal(clearLine([520,555],[520,750]),state==='empty'||state==='scaffold');
});

test('TZ2b the four outer bridges stay between their rails in both directions',()=>{
  setup('built');
  for(const i of [0,1,2,4]){
    const {rect:[l,t,r,b],path}=BRIDGE_RAILS.asia[i];
    for(let x=l;x<=r;x++)for(let y=t;y<=b;y++)
      if(canWalk(x,y))assert.ok(!onBridgeRail('asia',x,y),String([x,y]));
    for(const [a,z] of [[path[1],path.at(-2)],[path.at(-2),path[1]]])
      for(const [x,y] of route(a,z))assert.ok(x>=l&&x<=r&&y>=t&&y<=b);
  }
});

test('TZ2b depth follows all facades including mirrored and crossing sprites',()=>{
  setup('built');
  const ctx={},view=townView(ctx,'asia');
  const plans=STATIONS.map(d=>stationPlan(d,layout));
  TOWN_HOUSE_SITES.forEach((s,i)=>{if(i!==3)plans.push(housePlan(s,i,layout));});
  for(const p of plans)view.sprite(p.box,p.top,{},p);
  assert.equal(new Set(view.columns.flat()).size,20);
  for(const p of plans)for(let x=Math.ceil(p.left);x<=p.right;x++){
    const y=frontAt(p,x);
    assert.ok(view.depth(x,y-.1)<p.top,p.id+' behind '+x);
    assert.ok(view.depth(x,y+.1)>p.top,p.id+' ahead '+x);
  }
  assert.ok(townView(ctx,'asia').columns.every(col=>!col.length));
});

test('TZ2b restore snaps a stale position on either bank to the closest legal foot',()=>{
  for(const [x,y] of [[710,610],[2790,1170],[3427,1556]]){
    const save=setup('empty').snapshot();
    save.zone='asia';
    save.townSkinMigrated={asia:true};
    Object.assign(save.player,{x,y,tx:800,ty:925,path:[[800,925]]});
    const g=createGame();
    assert.ok(g.restore(save));
    const {x:u,y:v,path}=g.player;
    assert.ok(canWalk(u,v));
    assert.equal(path,null);
    const r=Math.hypot(x-u,y-v);
    for(let dx=-Math.floor(r);dx<=r;dx++)for(let dy=-Math.floor(r);dy<=r;dy++)
      if(Math.hypot(dx,dy)<r)assert.equal(canWalk(x+dx,y+dy),false);
  }
});

test('TZ2b cached plans follow relocated and mirrored sites without changing earlier collision data',()=>{
  setup('built');
  const site={...TOWN_HOUSE_SITES[9]};
  const first=housePlan(site,9,layout);
  assert.equal(housePlan(site,9,layout),first);
  site.x+=27;
  const moved=housePlan(site,9,layout);
  assert.equal(moved.box.x,first.box.x+27);
  site.flip=!site.flip;
  const flipped=housePlan(site,9,layout);
  assert.notDeepEqual(flipped.line,moved.line);
  const def={...STATIONS.find(d=>d.k==='sawan')};
  const gate=stationPlan(def,layout);
  assert.equal(stationPlan(def,layout),gate);
  def.by+=16;
  assert.equal(stationPlan(def,layout).box.y,gate.box.y+16);
});
