import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.location={search:'?blockout=1'};
globalThis.Image=class {};
const {createGame}=await import('../src/game.js');
const {STATIONS,syncSceneZone,MOB}=await import('../src/data.js');
const {stationWorkPoint}=await import('../src/workers.js');
const {central}=await import('../src/route-blockout/town-floor.js');
const {canWalk,clearLine,findPath,resetWalk}=await import('../src/walk.js?v=k1d');
const {townFloorAt,townPropBlocks,TOWN_HOUSE_SITES}=await import('../src/town-layout.js?v=k1d');
const {fixedBases,stationPlan,touchesBase}=await import('../src/route-blockout/town-bases.js');

function setup(){
  const g=createGame();
  syncSceneZone('th');
  resetWalk();
  g.stations=STATIONS.map(def=>({def,build:0,fire:0,slots:[]}));
  g.syncBlocks(true);
  return g;
}
function route(a,b){
  const path=findPath(...a,...b);
  assert.deepEqual(path?.at(-1),b,String(a)+' to '+b);
  let p=a,distance=0;
  for(const q of path){
    assert.ok(clearLine(p,q),p+' to '+q);
    distance+=Math.hypot(p[0]-q[0],p[1]-q[1]);
    p=q;
  }
  return distance;
}

test('TZ1b covers the map, keeps the banks separate and follows both curbs',()=>{
  setup();
  for(const p of [[0,0],[3839,2559],[2420,400],[2559,997]])assert.ok(central(...p));
  for(const p of [[1080,1050],[1050,1100],[410,610],[480,630],[554,684],[460,675],
    [2908,951],[3462,948],[2720,955],[3198,1215],[3240,481],[3291,470],[2448,719],
    [2780,1130],[2700,1120],[644,741],[710,1193],[1910,405],[3439,404],[626,722]])
    assert.equal(canWalk(...p),false,String(p));
  for(const p of [[370,312],[540,740],[680,755],[705,1212],[620,1690],[3695,570],[3040,1590]])
    assert.ok(canWalk(...p),String(p));
  for(const [x,y] of [[900,625],[900,962],[2460,1001],[3000,407],[3190,1580]]){
    assert.ok(canWalk(x,y),String(x));
    for(const sign of [-1,1])assert.ok(!canWalk(x,y+sign*15),String([x,y,sign]));
  }
  for(const [a,b] of [[[630,541],[1470,478]],[[650,986],[1460,1000]],[[2650,440],[3534,551]],
    [[3500,1543],[3040,1590]],[[2360,993],[2620,1005]],[[2620,1005],[3020,915]]]){
    const direct=Math.hypot(a[0]-b[0],a[1]-b[1]);
    for(const d of [route(a,b),route(b,a)])assert.ok(d<direct*1.4,'detour '+a+' to '+b);
  }
});

test('TZ1b plots change with construction and fire, service points remain reachable',()=>{
  const g=setup(),stations=g.stations;
  for(const state of ['empty','scaffold','built','burning','removed']){
    const solid=state==='built'||state==='burning';
    g.stations=['empty','removed'].includes(state)?[]:stations;
    for(const s of g.stations)Object.assign(s,{build:state==='scaffold'?1:0,fire:state==='burning'?MOB.burnMax:0});
    g.syncBlocks();
    for(const p of [[463,499],[465,979],[551,1426],[3232,842],[3534,437],[3482,1429],[2536,342],[1667,379]])
      assert.equal(canWalk(...p),!solid,state+' '+p);
    for(const d of STATIONS){
      if(d.sx)route([1862,1078],[d.sx,d.sy]);
      route([1862,1078],[d.x,d.y]);
    }
    for(const def of STATIONS)for(const offset of [-34,34])
      route([1862,1078],stationWorkPoint(g,def,offset));
  }
});

test('TZ1b spatial index preserves exact sub-cell samples around walls and roots',()=>{
  setup();
  const plans=[...fixedBases(TOWN_HOUSE_SITES),...STATIONS.map(stationPlan)];
  for(let y=250.125;y<2560;y+=7.25)for(let x=160.75;x<3770;x+=7.75){
    const expected=townFloorAt(x,y)&&!townPropBlocks(x,y)&&!plans.some(p=>touchesBase(p,x,y));
    assert.equal(canWalk(x,y),expected,String([x,y]));
  }
});

test('TZ1b restores old feet on the nearest legal ground beside the lower lava span',()=>{
  const data=setup().snapshot();
  Object.assign(data.player,{x:1080,y:1050,path:[[1090,1050]],tx:1090,ty:1050});
  const g=createGame();
  assert.ok(g.restore(data));
  const {x,y,path}=g.player;
  assert.ok(canWalk(x,y));
  assert.equal(path,null);
  const d=Math.hypot(x-1080,y-1050);
  for(let dx=-Math.ceil(d);dx<=d;dx++)for(let dy=-Math.ceil(d);dy<=d;dy++)
    if(Math.hypot(dx,dy)<d)assert.ok(!canWalk(1080+dx,1050+dy));
});
