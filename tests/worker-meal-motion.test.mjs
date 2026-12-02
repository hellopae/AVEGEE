import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame} from '../src/game.js';
import {canteenState,serveMeal} from '../src/canteen.js';
import {advanceWorkerMealMotions,projectWorkerMealMotion,workerMealBusy,WORKER_HANDOFF_MS} from '../src/worker-meal-motion.js';
import {drawWorkerMeal,thaiSideWalkFrame,workerMealPose} from '../src/worker-meal-rig.js';

function pair(face){
  const g=createGame();g.save=()=>true;g.onChange=()=>{};
  g.coin=1500;g.zoneEvents.th={frontierBreach:'cleared'};
  assert.ok(g.hireWorker('serve'));assert.ok(g.hireWorker());
  const [server,receiver]=g.workers();
  Object.assign(server,{x:400,y:500,face,meal:true,job:{kind:'food',phase:'deliver',recipient:receiver.id}});
  Object.assign(receiver,{x:400+face*30,y:502,hunger:30,stamina:40,morale:55});
  return {g,server,receiver};
}

test('a Thai worker gives exactly one portion and it visibly changes hands at the shared midpoint',()=>{
  for(const face of [-1,1]){
    const {g,server,receiver}=pair(face);
    assert.ok(serveMeal(g,server));
    assert.equal(server.meal,false);assert.equal(canteenState(g).served,1);assert.equal(receiver.hunger,70);
    assert.equal(serveMeal(g,server),false);
    assert.equal(workerMealBusy(server),true);assert.equal(workerMealBusy(receiver),true);
    assert.ok(!Object.keys(server).includes('mealMotion'));
    const ground=(worker,pose)=>[worker.x+(pose.x-160)*pose.face*.15,worker.y+(pose.y-320)*.15];
    const both=[server,receiver];
    for(const step of [120,120,119])advanceWorkerMealMotions(both,step);
    const before=workerMealPose(server,48);
    assert.equal(before.rice,1);assert.equal(workerMealPose(receiver,48).rice,0);
    advanceWorkerMealMotions(both,1);
    const after=workerMealPose(receiver,48);
    assert.equal(workerMealPose(server,48).rice,0);assert.equal(after.rice,1);
    assert.ok(Math.hypot(...ground(server,before).map((p,i)=>p-ground(receiver,after)[i]))<.01);
    for(let i=0;i<18;i++)advanceWorkerMealMotions(both,120);
    assert.equal(workerMealBusy(receiver),false);assert.equal(workerMealBusy(server),false);
    assert.equal(receiver.hunger,70);
  }
});

test('room projection keeps both sides of the same handoff at the same floor positions',()=>{
  const {g,server,receiver}=pair(1);assert.ok(serveMeal(g,server));
  const points=new Map([[server.id,[200,300]],[receiver.id,[170,305]]]);
  for(const actor of [server,receiver]){
    const motion=projectWorkerMealMotion(actor,points);
    assert.equal(motion.event.face,-1);
    assert.deepEqual(motion.event.from,[200,300]);
    assert.deepEqual(motion.event.to,[170,305]);
  }
  assert.equal(server.mealMotion.event.elapsed,0);
  assert.equal(WORKER_HANDOFF_MS,360);
});

test('the regular feed action starts a solo bite without a second debit or heal on animation end',()=>{
  const {g,receiver}=pair(1);
  const before=g.food;
  assert.ok(g.feedActor(receiver.id));
  assert.equal(g.food,before-1);assert.equal(receiver.hunger,70);
  assert.equal(workerMealPose(receiver,48).rice,1);
  for(let i=0;i<16;i++)advanceWorkerMealMotions([receiver],120);
  assert.equal(receiver.mealMotion,undefined);
  assert.equal(receiver.hunger,70);assert.equal(g.food,before-1);
});

test('the Thai side walk advances only with distance and uses all eight poses before looping',()=>{
  assert.deepEqual(Array.from({length:8},(_,i)=>thaiSideWalkFrame(3000,i*8)),[0,1,2,3,4,5,6,7]);
  assert.equal(thaiSideWalkFrame(1000,37),thaiSideWalkFrame(9000,37));
  assert.equal(thaiSideWalkFrame(1000,64),0);
});

test('after receiving, the rice stays in the drawn grip through mouth contact and the bitten remainder',()=>{
  const {g,receiver}=pair(1);
  assert.ok(g.feedActor(receiver.id));
  const drawn=[];
  globalThis.Image=class{complete=true;naturalWidth=930;};
  const ctx={save(){},restore(){},beginPath(){},ellipse(){},fill(){},translate(){},scale(){},drawImage(...args){drawn.push(args);}};
  for(const [elapsed,name,rice] of [
    [140,'receive',1],[320,'lift',1],[500,'openMouth',1],[690,'biteFood',1],
    [930,'bittenFood',1],[1260,'swallow',0],
  ]){
    receiver.mealMotion.event.elapsed=elapsed;
    const pose=workerMealPose(receiver,48);
    assert.equal(pose.pose,name);assert.equal(pose.rice,rice);assert.equal(pose.riceInPose,true);
    drawn.length=0;
    assert.ok(drawWorkerMeal(ctx,receiver,48));
    assert.equal(drawn.length,1,'the prop and visible fingers share the authored drawing');
  }
});
