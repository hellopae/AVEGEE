import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame} from '../src/game.js';
import {STATIONS} from '../src/data.js';
import {nearestWalk,resetWalk,setBlocks,setNpcDiscs} from '../src/walk.js?v=k1d';
import {stepCanteen,canteenPoint,canteenState} from '../src/canteen.js';
import {stepWorkers,advanceWorkers,workerHeading} from '../src/workers.js';
import {canteenRoomFrame} from '../src/canteen-room-motion.js';
import {roomBlockout} from '../src/route-blockout/room-floor.js';
import {mapWorkerHeight} from '../src/character-scale.js';
import {TH_CANTEEN_ROOM,makeRoom} from '../src/room.js';
import {assertModuleRelease} from './helpers/release-imports.mjs';

const bg='img/food-art/interior-th.webp',plan=roomBlockout('th','canteen',bg,'?blockout=1');
const pixels=([u,v])=>[832*u,468*v];
const delta=(a,b)=>Math.hypot((a[0]-b[0])*832,(a[1]-b[1])*468);
const speed=.11*mapWorkerHeight(468*.13)/(mapWorkerHeight()*.8*.75);
const dt=16;
function kitchen(){
  resetWalk();setBlocks([],[]);setNpcDiscs([]);
  const g=createGame();
  Object.assign(g,{save:()=>true,onChange(){},coin:10000,food:60,paused:false,level:5,mobs:[]});
  g.zoneEvents.th={frontierBreach:'cleared'};
  g.stations.push({def:STATIONS.find(s=>s.k==='canteen'),slots:[]});
  const at=canteenPoint(g);
  g.hire('dam');
  const targets=[g.crewOf('taan'),g.crewOf('dam')];
  for(const [i,c] of targets.entries()){
    [c.x,c.y]=nearestWalk(at[0]+50+i*45,at[1]+560);
    c.hunger=i*60;
  }
  return {g,at,targets,s:canteenState(g)};
}
function tick(g,ms){
  if(ms%480===0)stepWorkers(g);
  stepCanteen(g,dt);
  advanceWorkers(g,dt);
}

test('RM2 three meals, two real servers, full trips at 16 ms with no missing or duplicated plates',t=>{
  const {g,at,s,targets}=kitchen(),cook=g.hireWorker('cook');
  [cook.x,cook.y]=at;
  let previous=new Map(),counter=[],max=0,entries=0,exits=0,pickups=0,ms=0;
  const servedBy=new Set(),servers=[];
  for(;ms<80000&&s.served<3;ms+=dt){
    if(ms===9600){
      assert.equal(s.meals,3);
      g.setWorkerMode(cook.id,'rest');
      for(let i=0;i<2;i++){
        const w=g.hireWorker('serve');
        g.setWorkerServeTarget(w.id,targets[i].id);
        servers.push(w);
      }
    }
    tick(g,ms);
    const {actors,plates}=canteenRoomFrame(g);
    const now=new Map(actors.map(a=>[a.worker,a]));
    assert.equal(now.size,actors.length);
    for(const [i,p] of plates.entries()){
      for(const q of plates.slice(0,i))assert.ok(delta(p,q)>15,'distinct places');
    }
    const inside=actors.filter(a=>a.meal).length;
    const outside=servers.filter(w=>w.meal&&!now.has(w)).length;
    const actual=s.meals+servers.filter(w=>w.meal).length;
    assert.equal(plates.length+inside,actual-outside,'visible stock at '+ms);
    if(ms>=9600)assert.equal(actual+s.served,3);
    for(const w of servers){
      const a=now.get(w),b=previous.get(w);
      if(!a&&!b)continue;
      if(!a||!b){
        const [x,y]=pixels((a||b).point);
        assert.ok(x>=700&&y>=468,'appear/disappear below last step');
        if(a)entries++;else exits++;
        continue;
      }
      const [x,y]=pixels(a.point),[bx,by]=pixels(b.point);
      if(y<468)assert.ok(plan.inside(...a.point),'off floor '+[ms,x,y]);
      const d=delta(a.point,b.point);
      max=Math.max(max,d);
      assert.ok(d<=speed*dt+1,'jump '+[ms,d]);
      if(a.moving&&d>0&&a.heading===b.heading){
        assert.equal(a.heading,workerHeading(x-bx,y-by));
        if(a.heading==='side')assert.equal(a.face,Math.sign(x-bx));
      }
      if(a.meal&&!b.meal){
        assert.ok(b.reaching&&d===0,'turn at rest before pickup');
        const taken=counter.filter(p=>!plates.some(q=>delta(p,q)===0));
        assert.equal(taken.length,1);
        assert.ok(Math.abs(pixels(taken[0])[0]-x)<=12);
        servedBy.add(w.id);pickups++;
      }
    }
    previous=now;counter=plates;
  }
  assert.deepEqual([s.meals,s.served,pickups,servedBy.size],[0,3,3,2]);
  assert.ok(entries>=3&&exits>=3);
  t.diagnostic(JSON.stringify({frames:ms/dt,entries,exits,pickups,maxStepPx:max,walkStepPx:speed*dt}));
});

test('RM2 waiting worker starts here, even when town pickup is immediate, and the other waiter stays put',()=>{
  const {g,at,s,targets}=kitchen();
  const w=g.hireWorker('serve'),other=g.hireWorker('serve');
  for(const actor of [w,other])[actor.x,actor.y]=at;
  const pose=worker=>canteenRoomFrame(g).actors.find(a=>a.worker===worker);
  for(let ms=0;ms<7000;ms+=dt)tick(g,ms);
  const from=pose(w),still=pose(other);
  assert.ok(!from.moving&&!still.moving);
  g.setWorkerServeTarget(w.id,targets[0].id);
  s.meals=1;
  stepWorkers(g);
  let prev=from,held=false;
  for(let i=0;i<240;i++){
    advanceWorkers(g,dt);
    const a=pose(w);
    assert.deepEqual(pose(other).point,still.point);
    assert.ok(delta(a.point,prev.point)<=speed*dt+1);
    if(!i){
      assert.ok(w.meal&&!a.meal&&a.moving);
      assert.ok(delta(a.point,from.point)>0);
      assert.equal(s.meals,0);
    }
    assert.equal(canteenRoomFrame(g).plates.length+Number(a.meal),1);
    if(a.meal){held=true;break;}
    prev=a;
  }
  assert.ok(held);
  assert.ok(!JSON.stringify(g.snapshot().workerState).includes('reaching'));
});

test('RM2 the last plate belongs to the actual collector even if another server started first',()=>{
  const {g,at,s}=kitchen();
  const slow=g.hireWorker('serve'),fast=g.hireWorker('serve');
  [slow.x,slow.y]=nearestWalk(at[0]+150,at[1]+25);
  [fast.x,fast.y]=at;
  s.meals=1;
  stepWorkers(g);
  assert.equal(slow.job.phase,'pickup');
  assert.equal(fast.job.phase,'pickup');
  let collected=false;
  for(let i=0;i<300;i++){
    advanceWorkers(g,dt);
    const {actors,plates}=canteenRoomFrame(g);
    const held=actors.filter(a=>a.meal);
    assert.equal(plates.length+held.length,1);
    if(held.length){
      assert.equal(held[0].worker,fast);
      collected=true;
      break;
    }
  }
  assert.ok(collected);
});

test('RM2 a recipient already beside the kitchen still receives immediately, without a phantom plate',()=>{
  const {g,at,s,targets}=kitchen(),w=g.hireWorker('serve');
  [w.x,w.y]=at;
  [targets[0].x,targets[0].y]=at;
  s.meals=1;
  stepWorkers(g);
  advanceWorkers(g,dt);
  assert.ok(w.meal);
  assert.equal(canteenRoomFrame(g).plates.length,1);
  advanceWorkers(g,dt);
  assert.equal(s.served,1);
  assert.equal(targets[0].mealSeq.phase,'receive');
  const frame=canteenRoomFrame(g);
  assert.equal(frame.plates.length,0);
  assert.ok(frame.actors.every(a=>!a.meal));
});

test('RM2 opening makeRoom at five points observes the world clock without advancing it',t=>{
  const noop=()=>{},feet=[],height=mapWorkerHeight(468*.13);
  const env={location:{search:'?blockout=1&light=0'},devicePixelRatio:1,Image:class{},
    matchMedia:()=>({matches:true}),addEventListener:noop,removeEventListener:noop,cancelAnimationFrame:noop};
  for(const [key,v] of Object.entries(env)){
    const old=globalThis[key];globalThis[key]=v;
    t.after(()=>{if(old===undefined)delete globalThis[key];else globalThis[key]=old;});
  }
  const ctx=new Proxy({
    ellipse(x,y,rx,ry){if(rx===height*.22&&ry===height*.065)feet.push([x,y+2]);},
    createRadialGradient:()=>({addColorStop:noop}),
  },{get:(target,k)=>target[k]??noop});
  const cv={getContext:()=>ctx,getBoundingClientRect:()=>({width:832,height:468}),
    addEventListener:noop,removeEventListener:noop};
  const {g,s,targets}=kitchen(),w=g.hireWorker('serve');
  g.setWorkerServeTarget(w.id,targets[0].id);s.meals=1;
  const def=STATIONS.find(st=>st.k==='canteen');
  const phases=new Map();
  for(let ms=0;ms<20000&&phases.size<5;ms+=dt){
    tick(g,ms);
    const a=canteenRoomFrame(g).actors[0];
    const phase=!a?(w.meal?'outside-after':'outside-before'):a.reaching?'pickup':a.meal?'carrying':a.point[1]<.94?'approach':null;
    if(!phase||phases.has(phase))continue;
    const room=makeRoom(cv,g,def,{...TH_CANTEEN_ROOM,souls:[]},bg);
    for(let n=0;n<2;n++){
      feet.length=0;room.tick(dt);
      assert.deepEqual(feet,a?[pixels(a.point)]:[],phase);
    }
    room.destroy();
    phases.set(phase,ms);
  }
  assert.deepEqual([...phases.keys()],['outside-before','approach','pickup','carrying','outside-after']);
  t.diagnostic(JSON.stringify(Object.fromEntries(phases)));
});

test('RM2 entry points share a versioned room clock',()=>{
  for(const file of ['room','workers']){
    assert.match(assertModuleRelease('src/'+file+'.js'),/-rm2(?:-|$)/);
    assert.match(assertModuleRelease('src/canteen-room-motion.js',undefined,'src/'+file+'.js'),/-rm2(?:-|$)/);
  }
});
