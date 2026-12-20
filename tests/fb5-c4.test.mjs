import test from 'node:test';
import assert from 'node:assert/strict';
import { MIRROR_ROOM_LAYOUT, mirrorSolution, mirrorBeam } from '../src/mirror-charge.js';
import { drills } from '../src/minigames/station-drills.js';
import { assertModuleRelease, assertStylesheetRelease } from './helpers/release-imports.mjs';

test('MP4b focused light reaches the centre of the glass with a whole-degree slider setting',()=>{
  const {door,source,pivot,target}=MIRROR_ROOM_LAYOUT;
  assert.ok(door[0]>source[0] && source[0]>pivot[0] && door[1]<source[1] && source[1]<pivot[1]);
  for(const aspect of [1717/916,1716/917,1714/918]){
    const angle=Math.round(mirrorSolution(aspect,MIRROR_ROOM_LAYOUT));
    assert.ok(angle>=0 && angle<=179);
    const beam=mirrorBeam(angle,aspect,MIRROR_ROOM_LAYOUT);
    assert.ok(beam.hit);
    assert.deepEqual(beam.end,target);
    assert.equal(mirrorBeam(0,aspect,MIRROR_ROOM_LAYOUT).hit,false);
  }
});

test('MP5 lens feeds the same four angles and the two-second hold still gates completion',()=>{
  // The final three seeds hit all four from the initial scramble with the lens too high.
  for(const seed of [...Array(256).keys(),361791,449296,786191]){
    const game=drills.krajok.create(seed), {source,mirrors,exit}=game.level;
    assert.equal(game.view().beam.hit,false);
    assert.ok(source.x>mirrors[0].x && source.x<100);
    assert.equal(source.y,mirrors[0].y);
    assert.deepEqual([exit.x,exit.y],MIRROR_ROOM_LAYOUT.target.map(n=>n*100));
    [150,150,45,120].forEach((angle,index)=>game.input({type:'set',index,angle}));
    const {beam}=game.view();
    assert.deepEqual(beam.path[0],[source.x,source.y]);
    assert.deepEqual(beam.order,[0,1,2,3]);
    assert.ok(Math.hypot(beam.path.at(-1)[0]-exit.x,beam.path.at(-1)[1]-exit.y)<1e-6);
    game.step(1.99);
    assert.equal(game.completed(),false);
    game.step(.01);
    assert.equal(game.completed(),true);
  }
});

test('FB5 C4 room and drill release URLs share the updated assets',()=>{
  for(const file of ['art','boss-court-view','mirror-charge','room','ui','minigames/station-drills','minigames/training/mirror'])
    assert.match(assertModuleRelease('src/'+file+'.js'),/-fb5c4\b/);
  assert.match(assertStylesheetRelease('src/minigames/training/training.css'),/-fb5c4\b/);
});
