import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.location={search:'?blockout=1'};
globalThis.Image=class {};
const {createGame}=await import('../src/game.js');
const {STATIONS,MOB,syncSceneZone}=await import('../src/data.js');
const {canWalk,clearLine,findPath,resetWalk,walkVersion}=await import('../src/walk.js?v=k1d');
const {townFor,prepareTown}=await import('../src/route-blockout/town-floor.js');
const {town,townMesh}=await import('../src/route-blockout/town-west.js');
const {townView,inFront}=await import('../src/route-blockout/town-view.js');
const {stationPlan,frontAt}=await import('../src/route-blockout/town-bases.js');
const {townInPolygon}=await import('../src/town-layout.js?v=k1d');
const {westDevaPosition,WEST_DEVA_RUN_MS,WEST_DEVA_EXIT_MS}=await import('../src/west-events.js');

const g=createGame();
g.zone='west';
await prepareTown(g.zone,true);
syncSceneZone(g.zone);
resetWalk();
const layout=townFor(g.zone);
function stage(state){
  g.stations=state==='empty'?[]:STATIONS.map(def=>({
    def,slots:[],build:state==='scaffold'?1:0,fire:state==='burned'?MOB.burnMax:0,
  }));
  g.syncBlocks(true);
}
function route(from,end,limit=Infinity){
  const path=findPath(...from,...end);
  assert.ok(canWalk(...from));
  assert.deepEqual(path?.at(-1),end);
  let d=0;
  for(const p of path){
    assert.ok(clearLine(from,p));
    d+=Math.hypot(p[0]-from[0],p[1]-from[1]);
    from=p;
  }
  assert.ok(d<limit,'detour to '+end+' via another bridge, length '+d);
}

for(const state of ['empty','scaffold','built','burned']){
  test('TZ3b both wings, stairs, bridge crossings and Eirlin / '+state,()=>{
    stage(state);
    for(const [a,b] of [
      [[2756,447],[3208,482]],[[779,600],[1108,683]],[[729,959],[1098,1026]],
      [[2348,987],[2622,1023]],[[3021,1602],[3368,1550]],
    ]){
      route(a,b,600);
      route(b,a,600);
    }
    const centre=[1862,1078];
    for(const p of [[1238,635],[1238,1072],[2586,1015],[2588,438],[568,757],[625,1206],[3550,1660],
      ...layout.rescue,...STATIONS.flatMap(d=>[-34,34].map(k=>layout.workPoint(d,k)??[d.x+k,d.y]))]){
      route(centre,p);
      route(p,centre);
    }
    for(const arrived of [false,true]){
      const ms=arrived?WEST_DEVA_EXIT_MS:WEST_DEVA_RUN_MS;
      for(let elapsed=0;elapsed<=ms;elapsed++){
        const {x,y}=westDevaPosition({arrived,elapsed});
        assert.ok(canWalk(x,y),String([arrived,elapsed,x,y]));
      }
    }
  });
}

test('TZ3b plot closures and depth use both sides of sawan and all six wing bases',()=>{
  const plots={krata:[469,519],dab:[464,997],ngiw:[552,1450],lokan:[3534,464],
    lan:[3233,852],krajok:[3490,1448],sawan:[2588,380]};
  const print={x:469,y:519};
  for(const state of ['empty','scaffold','built','burned']){
    stage(state);
    const open=state==='empty'||state==='scaffold';
    assert.equal(layout.snowFootprint(layout,walkVersion(),canWalk).track(print),open);
    for(const [k,p] of Object.entries(plots)){
      assert.equal(canWalk(...p),open,k);
      if(open)continue;
      const plan=stationPlan(STATIONS.find(d=>d.k===k),layout);
      const view=townView({},g.zone);
      view.sprite(plan.box,plan.top,{},plan);
      for(let x=Math.ceil(plan.left);x<=plan.right;x++){
        const foot=frontAt(plan,x);
        assert.ok(!canWalk(x,foot),k+' '+x);
        assert.ok(view.depth(x,foot-1)<plan.top&&view.depth(x,foot+1)>plan.top,k+' '+x);
      }
    }
  }
});

test('TZ3b the bitset preserves every baked interval, including fractional positions at its ends',()=>{
  const {bands,step,paved}=layout;
  for(const [i,band] of bands.entries()){
    const rows=JSON.parse(band);
    for(const [j,[start,line]] of rows.entries()){
      for(let v=start;v<(rows[j+1]?.[0]??step);v++){
        const y=i*step+v;
        for(let k=0;k<line.length;k++){
          const x=line[k];
          if(x>0)assert.equal(paved(x-.01,y+.9),!!(k%2));
          if(x<3840)assert.equal(paved(x,y),!(k%2));
        }
      }
    }
  }
});

test('TZ3b near and far iron rails sort separately, and feet stay off seats, ice and cliff faces',()=>{
  stage('empty');
  for(const p of [[875,625],[837,626],[1098,1026],[3368,1550]])assert.ok(canWalk(...p),String(p));
  for(const p of [[887,1332],[3550,926],[467,1725],[2900,1572],[1034,672],[3102,444],[2851,450],
    [885,594],[3215,1210],[720,2240],[3200,2240]])assert.ok(!canWalk(...p),String(p));
  let i=0;
  const rail={};
  for(const {line,id} of town.rails){
    for(let j=1;j<line.length;j++){
      const [depth,points]=layout.cuts[i++];
      if(line[j-1][0]<=875&&line[j][0]>=875)rail[id]=inFront({depth,points},625);
    }
  }
  assert.equal(rail['iron-b-far'],null);
  assert.ok(townInPolygon(875,625,rail['iron-b-near']));
  for(const {id,bases} of townMesh().solids)for(const p of bases){
    if(new Set(p.map(String)).size<3)continue;
    const xs=p.map(([x])=>x),ys=p.map(([,y])=>y);
    const right=Math.max(...xs),bottom=Math.max(...ys);
    for(let x=Math.ceil(Math.min(...xs));x<=right;x++){
      if(x>=1240&&x<=2580)continue;
      for(let y=Math.ceil(Math.min(...ys));y<=bottom;y++)
        if(townInPolygon(x,y,p))assert.ok(!canWalk(x,y),id+' '+[x,y]);
    }
  }
});

test('TZ3b a saved position on a bridge tower recovers to the nearest valid foot cell',()=>{
  stage('empty');
  const save=g.snapshot();
  save.townSkinMigrated={west:true};
  Object.assign(save.player,{x:1034,y:672,tx:1034,ty:676,path:[[1034,676]]});
  const restored=createGame();
  assert.ok(restored.restore(save));
  const {x,y,path}=restored.player;
  assert.equal(path,null);
  assert.ok(canWalk(x,y));
  const d=Math.hypot(x-1034,y-672);
  assert.ok(d>0&&d<24);
  for(let dx=-24;dx<=24;dx++)for(let dy=-24;dy<=24;dy++)
    if(Math.hypot(dx,dy)<d)assert.ok(!canWalk(1034+dx,672+dy));
});
