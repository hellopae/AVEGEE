import test from 'node:test';
import assert from 'node:assert/strict';
import {createExercise} from '../src/minigames/station-drills.js';
import {jumpFrame,swingFrame} from '../src/minigames/training-actors.js';

test('miss locks jumping only through recovery and clears on the next beat',()=>{
  const e=createExercise('lokan');
  e.step(1.73);
  const miss=e.view().stumble;
  assert.equal(miss,1.72);
  e.input('tap');
  assert.equal(e.view().jump,-Infinity);
  e.step(1.02);
  e.input('tap');
  e.step(.23);
  assert.equal(e.view().hits,1);
  assert.equal(e.view().stumble,miss);
  assert.ok(e.view().jump>miss);
});

test('one swing returns through chest height and jump has six normal and two miss poses',()=>{
  assert.deepEqual([0,1,2,3,4].map(n=>swingFrame(n*Math.PI/2)),[0,1,2,1,0]);
  assert.deepEqual([1,.05,.2,.5,.7,.9].map(t=>jumpFrame(t,1)),[0,1,2,3,4,5]);
  assert.deepEqual([.2,.8].map(t=>jumpFrame(1,t)),[6,7]);
});

test('one stone has a continuous lift, six strides and a release',()=>{
  const e=createExercise('lan');
  e.input('tap');e.step(.68);
  assert.equal(e.view().handling,.5);
  e.step(.68);
  for(let i=0;i<6;i++){
    e.input('tap');e.step(.285);
    assert.equal(e.view().stride,.5);
    assert.equal(e.view().distance,(i+.5)/6);
    e.step(.285);
  }
  assert.equal(e.view().phase,'place');
  e.input('tap');e.step(.8);
  assert.equal(e.view().handling,.5);
  e.step(.8);
  assert.equal(e.view().placed,1);
  assert.equal(e.view().phase,'pick');
});

test('four regional casts keep the correct rope, jumper and stone sheets',async t=>{
  const {trainee,ropeCast,drawTrainee,drawJumper,drawHolder}=await import('../src/minigames/training-actors.js');
  const original=globalThis.Image;
  globalThis.Image=class {naturalWidth=1};
  t.after(()=>{if(original)globalThis.Image=original;else delete globalThis.Image});
  const cells=new Set();
  const g={drawImage(img,...args){
    assert.ok(args.every(Number.isFinite));
    cells.add([img.src,...args.slice(0,4)].join(','));
  }};
  for(const zone of ['th','asia','west','cyberhell']){
    const cast=ropeCast(zone);
    cells.clear();
    for(const j of [1,.05,.2,.5,.7,.9])drawJumper(g,cast,0,0,120,j,1);
    for(const miss of [.1,.8])drawJumper(g,cast,0,0,120,1,miss);
    assert.equal(cells.size,8);
    if(zone==='west')assert.match(cast.hero.src,/west-yama-v2/);
    if(zone==='cyberhell')assert.match(cast.holders.src,/tech-v2/);
    for(const side of [0,1]){
      cells.clear();
      for(const angle of [0,Math.PI/2,Math.PI])assert.ok(drawHolder(g,cast,side,0,0,120,angle).every(Number.isFinite));
      assert.equal(cells.size,3);
    }
    for(const role of ['yama','nira','taan','kan','boon','plerng','dam','guard']){
      const actor=trainee(zone,{k:role});
      cells.clear();
      for(const lift of [0,.25,.5,.75,1])drawTrainee(g,actor,0,0,160,{lift});
      for(const stride of [.3,.7])drawTrainee(g,actor,0,0,160,{lift:1,carry:true,stride});
      assert.ok(cells.size>=5);
    }
  }
});

test('Drill previews decode only the selected cast, with shared sheets decoded once',async t=>{
  const {prepareDrillCast}=await import('../src/minigames/training-actors.js');
  const original=globalThis.Image,decoded=[];
  globalThis.Image=class {async decode(){decoded.push(this)}};
  t.after(()=>{if(original)globalThis.Image=original;else delete globalThis.Image});
  assert.equal(prepareDrillCast('sawan','asia'),null);
  const rope=prepareDrillCast('lokan','asia');
  assert.equal(rope.hero,rope.holders);
  assert.deepEqual(decoded,[rope.hero,rope.extra]);
  const stone=prepareDrillCast('lan','asia',{k:'yama'});
  assert.deepEqual(decoded,[rope.hero,rope.extra,stone.image]);
  assert.match(stone.image.src,/stone2-v2/);
});

test('all 16 zone/outfit combinations keep the local rope team and the selected Yama',async t=>{
  const {trainee,prepareDrillCast,drawJumper,drawHolder,drawTrainee}=await import('../src/minigames/training-actors.js');
  const original=globalThis.Image;
  globalThis.Image=class {naturalWidth=1; async decode(){}};
  t.after(()=>{if(original)globalThis.Image=original;else delete globalThis.Image});
  const zones=['th','asia','west','cyberhell'];
  const capture=draw=>{
    const calls=[];
    const result=draw({drawImage(img,...args){calls.push([img.src,...args]);}});
    assert.ok(calls.length);
    return {calls,result};
  };
  for(const zone of zones)for(const outfit of zones){
    const cast=prepareDrillCast('lokan',zone,null,outfit);
    const local=prepareDrillCast('lokan',zone,null);
    const dressed=prepareDrillCast('lokan',outfit,null);
    for(const side of [0,1])for(const angle of [0,Math.PI/2,Math.PI]){
      const grips=a=>capture(g=>drawHolder(g,a,side,118,174,112,angle));
      assert.deepEqual(grips(cast),grips(local));
    }
    for(const phase of [0,.23,.51,.75,.92,1]){
      const jump=a=>capture(g=>drawJumper(g,a,260,174,112,phase,1));
      assert.deepEqual(jump(cast),jump(dressed));
      const stone=a=>capture(g=>drawTrainee(g,a,120,174,112,{lift:phase}));
      assert.deepEqual(stone(prepareDrillCast('lan',zone,null,outfit)),stone(trainee(outfit,null)));
      assert.deepEqual(stone(trainee(zone,'kan',outfit)),stone(trainee(zone,'kan')));
    }
  }
});
