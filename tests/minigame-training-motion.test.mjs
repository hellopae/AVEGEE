import test from 'node:test';
import assert from 'node:assert/strict';
import {createExercise} from '../src/minigames/station-drills.js';
import {handle} from '../src/minigames/training-actors.js';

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

test('the handles follow a closed swing with four distinct quarter turns',()=>{
  const points=[0,1,2,3,4].map(n=>handle(n*Math.PI/2).map(Math.round));
  assert.deepEqual(points[0],points[4]);
  assert.equal(new Set(points.map(String)).size,4);
  assert.ok(points[0][1]>points[2][1]);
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
