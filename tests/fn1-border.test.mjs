import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const manifest=JSON.parse(readFileSync(new URL('../img/manifest.json',import.meta.url)));
globalThis.fetch=async()=>({ok:true,json:async()=>manifest});
globalThis.Image=class {
  naturalWidth=1672;
  naturalHeight=941;
  set src(v){this.url=v;queueMicrotask(()=>this.onload?.());}
  get src(){return this.url;}
  decode(){return Promise.resolve();}
};

const {dungeonNavigation,dungeonPoint,dungeonAtExit}=await import('../src/dungeon-view.js');
const {frontierWalkable,frontierSegmentClear,frontierSnap}=await import('../src/frontier-navigation.js');
const {courtyardExits,makeFrontierWalk,frontierSession,clearFrontierSession}=await import('../src/frontier.js');
const {FRONTIER_COURTYARD_ART}=await import('../src/frontier-courtyard-art.js');
const {routeRow}=await import('../src/route-geometry.js');
const {compareSceneryDepth,stripPiece}=await import('../src/route-scenery.js');
const {TRAVEL_ZONES,frontierExitAccess,dungeonStatus,nextDungeonEncounter,resolveDungeonEncounter,canTravelZone}=await import('../src/zone-travel.js');
const {SEIZED_EVENT}=await import('../src/seized-keys.js');
const {beginMapTravel,finishMapTravel}=await import('../src/map-travel.js');
const {createGame}=await import('../src/game.js');
const {FRONTIER}=await import('../src/data.js');

const point=([x,y])=>[(x+.5)/1672,(y+.5)/941];
const world=([x,y])=>[x*1672,y*941];
const distance=(a,b)=>Math.hypot(...world([a[0]-b[0],a[1]-b[1]]));

const ROUTES=[
  ['th:asia',[[494,382],[504,583],[502,589],[1250,864]],[[494,368],[504,576],[502,574],[1250,856]]],
  ['asia:west',[[993,751],[820,751],[745,660]],[[993,740],[820,743],[751,681]]],
  ['west:cyberhell',[[1272,385],[652,436],[678,432]],[[1268,375],[652,420],[678,428]]],
];
const COURTYARDS=[
  ['th',[238,480],[251,479]],
  ['asia',[80,508],[80,506]],
  ['west',[638,725],[638,715]],
  ['cyberhell',[459,676],[459,666]],
];

test('FN1 route collision: named heads and rims, adjacent floor, diagonal movement, taps and old save positions',()=>{
  let seed=851;
  const sample=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32;};
  for(const [id,blocked,near] of ROUTES){
    const nav=dungeonNavigation(id);
    for(let i=0;i<blocked.length;i++){
      const rail=point(blocked[i]),floor=point(near[i]);
      assert.ok(!nav.walkable(rail),`${id}: rail ${blocked[i]}`);
      assert.ok(nav.walkable(floor),`${id}: beside base ${near[i]}`);
      assert.equal(nav.clear(floor,rail),false);
      assert.deepEqual(nav.path(floor,rail),[],'a tap on the rail is rejected');
      const restored=nav.snap(rail);
      assert.ok(nav.walkable(restored));
      assert.ok(distance(rail,restored)<=distance(rail,floor)+1e-9,'old save goes to nearest floor');
      assert.deepEqual(nav.snap(floor),floor,'legal saves preserve their precise position');
      for(let j=0;j<16;j++){
        const dx=(sample()-.5)*.84/1672,dy=(sample()-.5)*.84/941;
        assert.equal(nav.walkable([rail[0]+dx,rail[1]+dy]),false);
        assert.equal(nav.walkable([floor[0]+dx,floor[1]+dy]),true);
        const next=nav.move(floor,[rail[0]+dx,rail[1]+dy]);
        assert.ok(nav.walkable(next));
      }
    }
  }
});

const keys=new Map();
let frame;
globalThis.addEventListener=(id,f)=>keys.set(id,f);
globalThis.removeEventListener=id=>keys.delete(id);
globalThis.requestAnimationFrame=f=>{frame=f;return 1;};
globalThis.cancelAnimationFrame=()=>{};
globalThis.devicePixelRatio=1;
const ctx=new Proxy({
  drawImage(){},
  measureText:()=>({width:24}),
  createLinearGradient:()=>({addColorStop(){}}),
  createRadialGradient:()=>({addColorStop(){}}),
},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>{o[k]=v;return true;}});
const canvas=()=>({
  width:1672,height:941,getContext:()=>ctx,
  getBoundingClientRect:()=>({left:0,top:0,width:1672,height:941}),
  on:new Map(),
  addEventListener(id,f){this.on.set(id,f);},
  removeEventListener(id){this.on.delete(id);},
});
globalThis.document={documentElement:{},createElement:canvas};
globalThis.matchMedia=()=>({matches:true});

async function runCourt(g,start,exitAction,exercise){
  clearFrontierSession();
  const [x,y]=start;
  const p=frontierSession(g.zone).player;
  const zone=g.zone;
  Object.assign(p,{x,y});
  const cv=canvas();
  const view=makeFrontierWalk(cv,g,{kinds:[],wave:1,alive:()=>g.zone===zone,exitAction});
  try{
    view.start();
    await new Promise(resolve=>setImmediate(resolve));
    let time=performance.now();
    const step=async(n=1)=>{
      for(let i=0;i<n;i++){frame(time+=16);await Promise.resolve();}
    };
    const tap=(x,y)=>cv.on.get('pointerdown')({clientX:x*1672,clientY:y*941});
    const key=(type,k)=>keys.get(type)({type,key:k,target:{tagName:'BODY'},preventDefault(){}});
    await step();
    await exercise({p,step,tap,key});
  }finally{view.destroy();}
}

test('FN1 courtyard canvas picks walkable feet when loading, tapping and holding diagonal at each rail',async()=>{
  for(const [zone,cap,near] of COURTYARDS){
    const forbidden=point(cap),floor=point(near);
    assert.equal(frontierWalkable(zone,...forbidden),false,zone);
    assert.equal(frontierWalkable(zone,...floor),true,zone);
    assert.equal(frontierSegmentClear(zone,floor,forbidden),false,zone);
    const snapped=frontierSnap(zone,...forbidden);
    assert.ok(distance(snapped,forbidden)<=distance(floor,forbidden)+1e-9);
    await runCourt({zone},forbidden,null,async({p,step,tap,key})=>{
      assert.deepEqual([p.x,p.y],snapped,`${zone} saved blocked position`);
      tap(...floor);await step(80);
      assert.ok(distance([p.x,p.y],floor)<1e-5,`${zone} walking at base`);
      tap(...forbidden);await step(80);
      assert.ok(frontierWalkable(zone,p.x,p.y));
      assert.ok(distance([p.x,p.y],forbidden)<23,`${zone} tap stays beside rail`);
      const directions=[forbidden[0]<p.x?'a':'d',forbidden[1]<p.y?'w':'s'];
      for(const k of directions) key('keydown',k);
      for(let i=0;i<30;i++){await step();assert.ok(frontierWalkable(zone,p.x,p.y));}
      for(const k of directions) key('keyup',k);
    });
  }
});

test('FN1 each affected foreground rail places Yama and Nira behind its high and low strips and in front when their feet pass the base',()=>{
  const samples=[
    ...ROUTES.map(([id])=>[id,routeRow(id).scenery.size[1],routeRow(id).scenery.layers.filter(p=>p.src.includes('/fn1-')||p.src.endsWith('/pool-road-rail-front.webp'))]),
    ...COURTYARDS.map(([zone])=>[zone,941,FRONTIER_COURTYARD_ART[zone].foreground.filter(p=>p.src.includes('/fn1-'))]),
  ];
  for(const [scene,height,pieces] of samples){
    assert.ok(pieces.length,scene);
    for(const piece of pieces){
      assert.equal(readFileSync(new URL('../'+piece.src,import.meta.url)).subarray(8,12).toString(),'WEBP');
      const {unit,depths}=piece.stripDepth;
      const width=piece.w??unit*depths.length;
      const strips=stripPiece({x:piece.x,w:width},piece.stripDepth,width,height);
      for(const depth of [Math.min(...depths),Math.max(...depths)]){
        const rail={name:'rail',y:strips.find(p=>p.depth===depth/height).depth,foreground:true};
        for(const name of ['Yama idle','Yama walking','Nira idle','Nira walking']){
          for(const offset of [-1,0,1]){
            const actor={name,y:rail.y+offset/height,foreground:false};
            const order=[rail,actor].sort((a,b)=>compareSceneryDepth(a.y,b.y,a.foreground,b.foreground));
            assert.equal(order.at(-1).name,offset>0?name:'rail',`${scene} ${name} depth ${depth}`);
          }
        }
      }
    }
  }
});

function savedGame(zone){
  const g=createGame();
  g.zone=zone;g.save=()=>true;g.onChange=()=>{};
  for(const z of TRAVEL_ZONES){
    g.zoneTravel.visited[z]=true;
    g.zoneTravel.ports[z]=false;
    g.zoneEvents[z]??={};
  }
  Object.assign(g.player,{x:FRONTIER.x,y:FRONTIER.y});
  return g;
}

for(const [zone,previous,forward] of [['asia','th','west'],['west','asia','cyberhell']]){
  test(`GT ${zone}: canvas taps left/lower and preserves lock, seize, battle, recovery and latch semantics`,async()=>{
    const g=savedGame(zone);
    g.bossCleared[zone]=true;
    const exits=Object.fromEntries(courtyardExits(zone).map(e=>[e.id,e.point]));
    const fired=[];
    const action=id=>{
      if(id==='gate')return {open:true,run(){}};
      const trip=frontierExitAccess(g,id);
      return trip?{open:true,run:()=>fired.push([id,trip])}:{open:false};
    };
    assert.deepEqual(courtyardExits(zone,true).map(e=>e.id),['gate']);
    await runCourt(g,exits.left,action,async({p,step,tap})=>{
      await step(12);
      assert.equal(fired.length,0,'loading already inside the left exit does not leave');
      tap(.25,.50);await step(200);
      assert.ok(p.x>.20);
      for(const field of ['battle','pendingRecovery']){
        g[field]={};
        tap(...exits.left);await step(180);
        assert.equal(fired.length,0,field);
        tap(.25,.50);await step(190);
        g[field]=null;
      }
      tap(...exits.left);await step(230);
      assert.deepEqual(fired,[['left',{to:previous,mode:'frontier-return'}]]);
      tap(.31,.59);await step(230);
      tap(...exits.lower);await step(295);
      assert.deepEqual(fired.at(-1),['lower',{to:forward,mode:'dungeon'}]);
      assert.equal(fired.length,2);
    });
    g.zoneTravel.visited[previous]=false;
    assert.equal(frontierExitAccess(g,'left'),null);
    g.bossCleared[zone]=false;
    assert.equal(frontierExitAccess(g,'lower'),null);
    await runCourt(g,[.25,.50],action,async({step,tap})=>{
      tap(...exits.left);await step(150);
      assert.equal(fired.length,2,'unvisited destination stays locked');
      g.zoneTravel.visited[previous]=true;
      g.zoneEvents.cyberhell.cyberSala='cleared';
      tap(.25,.50);await step(160);
      tap(...exits.left);await step(160);
      assert.equal(fired.length,2,'seized before local ruler is freed');
      g.zoneEvents[zone][SEIZED_EVENT[zone]]='cleared';
      await step();
      assert.deepEqual(fired.at(-1),['left',{to:previous,mode:'walk'}]);
      tap(.31,.59);await step(240);
      tap(...exits.lower);await step(320);
      assert.equal(fired.length,3,'lower is sealed while the signal is active');
      g.zoneEvents.cyberhell.signalClose='cleared';
      g.bossCleared[zone]=true;
      assert.deepEqual(frontierExitAccess(g,'left'),{to:previous,mode:'frontier-return'});
      await step();
      assert.deepEqual(fired.at(-1),['lower',{to:forward,mode:'dungeon'}]);
      assert.equal(fired.length,4,'lower reopens after the signal closes');
    });
  });

  test(`GT ${zone}: legal normal return commits with no ports or T8c scenes, and lower still requires its route milestones`,async t=>{
    const g=savedGame(zone);
    assert.equal(beginMapTravel(g,forward,{mode:'frontier-return'}),false);
    g.zoneTravel.visited[previous]=false;
    assert.equal(beginMapTravel(g,previous,{mode:'frontier-return'}),false);
    g.zoneTravel.visited[previous]=true;
    g.player.x=0;
    assert.equal(beginMapTravel(g,previous,{mode:'frontier-return'}),false);
    g.player.x=FRONTIER.x;
    assert.equal(beginMapTravel(g,previous,{mode:'walk'}),false);
    const exits=Object.fromEntries(courtyardExits(zone).map(e=>[e.id,e.point]));
    await runCourt(g,[.20,.50],id=>{
      if(id!=='left')return null;
      const {to,mode}=frontierExitAccess(g,id);
      return {open:true,run(){
        assert.equal(beginMapTravel(g,to,{mode}),true);
        assert.equal(finishMapTravel(g),true);
      }};
    },async({tap,step})=>{tap(...exits.left);await step(170);});
    assert.equal(g.zone,previous);
    assert.equal(g.pendingZone.returnWalk,false);
    assert.ok(g.nearFrontierGate());
    assert.ok(g.storyQueue.every(s=>!Object.values(SEIZED_EVENT).includes(s.key)));
    assert.equal(g.zoneTravel.ports[previous],false);

    const f=savedGame(zone);
    assert.equal(f.beginBorderDungeon(forward),false,'no boss or breach opening');
    f.bossCleared[zone]=true;
    await runCourt(f,[.44,.68],id=>{
      if(id!=='lower')return null;
      const {to}=frontierExitAccess(f,id);
      return {open:true,run:()=>assert.ok(f.beginBorderDungeon(to))};
    },async({tap,step})=>{tap(...exits.lower);await step(210);});
    assert.equal(canTravelZone(f,forward),false);
    assert.equal(beginMapTravel(f,previous,{mode:'frontier-return'}),false);
    for(let i=0;i<3;i++){
      const encounter=nextDungeonEncounter(f);
      assert.ok(resolveDungeonEncounter(f,encounter.token,true));
    }
    assert.equal(dungeonStatus(f).ready,true);
    assert.equal(f.moveZone(forward),false,'the far gate still requires presence');
    const route=dungeonStatus(f).route.id;
    const [x,y]=dungeonPoint(1,route);
    f.zoneTravel.active.position={x,y};
    assert.ok(dungeonAtExit(f));
    assert.equal(beginMapTravel(f,forward,{mode:'dungeon'}),true);
    assert.equal(finishMapTravel(f),true);
    assert.equal(f.zone,forward);
    t.diagnostic(`canvas left ${zone} -> ${g.zone}; canvas lower + three resolved encounters + far gate ${zone} -> ${f.zone}`);
  });
}
