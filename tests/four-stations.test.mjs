import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame} from '../src/game.js';
import {receiveLamp} from '../src/lamp.js';
import {awardDrill,allyHpMax,moralePoints} from '../src/station-mastery.js';
import {teamCombo} from '../src/combat-skills.js';
import {drills} from '../src/minigames/station-drills.js';

test('training carries through save and respects caps',()=>{
  const game=createGame(),hp=game.hpMax,mp=game.mpMax;
  for(let n=0;n<12;n++)for(const k of ['lan','sawan','lokan'])awardDrill(game,k);
  const restored=createGame();restored.restore(JSON.parse(JSON.stringify(game.snapshot())));
  assert.equal(restored.hpMax,hp+50);assert.equal(restored.mpMax,mp+30);
  assert.equal(allyHpMax(restored),150);assert.equal(moralePoints(restored,15),10);
  const combo=g=>teamCombo(g).at(-1).damage;
  assert.equal(combo(restored),Math.round(combo(createGame())*1.5));
  const legacy=createGame().snapshot();delete legacy.stationDrills;
  restored.restore(legacy);assert.equal(allyHpMax(restored),100);assert.equal(restored.hpMax,hp);
});

test('lamp is earned once per tower and stops at level four',()=>{
  const game=createGame();
  assert.equal(awardDrill(game,'krajok'),'');
  receiveLamp(game);
  for(const zone of ['th','asia','west','cyberhell']){
    game.zone=zone;const before=game.magic.lamp.level;awardDrill(game,'krajok');
    assert.equal(game.magic.lamp.level,Math.min(4,before+1));
    assert.equal(awardDrill(game,'krajok'),'');
  }
});

test('idle sessions expire without completing, all generated mirror routes can win',()=>{
  for(const d of Object.values(drills)){
    const e=d.create(12);e.step(60);assert.equal(e.completed(),false);assert.equal(e.view().done,true);
  }
  for(let seed=0;seed<150;seed++){
    const e=drills.krajok.create(seed);
    e.level.solution.forEach((angle,index)=>e.input({type:'set',angle,index}));
    e.step(2);assert.equal(e.completed(),true);
  }
});
