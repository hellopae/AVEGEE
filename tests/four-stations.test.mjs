import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame} from '../src/game.js';
import {receiveLamp} from '../src/lamp.js';
import {awardDrill,allyHpMax,moralePoints} from '../src/station-mastery.js';
import {teamCombo} from '../src/combat-skills.js';
import {drills} from '../src/minigames/station-drills.js';

test('training carries through save and respects caps',()=>{
  const game=createGame(),hp=game.hpMax,mp=game.mpMax;
  const food=game.inventory.food||0;
  for(const zone of ['th','asia','west','cyberhell']){
    game.zone=zone;
    for(const k of ['lan','sawan','lokan']){
      awardDrill(game,k);assert.match(awardDrill(game,k),/Supply pack/);
    }
  }
  assert.equal(game.inventory.food,food+12);
  const restored=createGame();restored.restore(JSON.parse(JSON.stringify(game.snapshot())));
  assert.equal(restored.hpMax,hp+20);assert.equal(restored.mpMax,mp+12);
  assert.equal(allyHpMax(restored),120);assert.equal(moralePoints(restored,12),10);
  assert.match(awardDrill(restored,'sawan'),/Supply pack/);
  const combo=g=>teamCombo(g).at(-1).damage;
  assert.equal(combo(restored),Math.round(combo(createGame())*1.2));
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

test('fire and sword claims survive returning to a cleared zone',()=>{
  const g=createGame();g.save=()=>true;
  const fire=now=>{
    const s=g.beginFireTraining('yama',now);assert.ok(s);
    for(let i=0;i<5;i++)g.attemptFireTraining(s,true,now);
    assert.equal(g.attemptFireTraining(s,true,now),null);
    return s;
  };
  fire(1);g.zone='asia';fire(300002);g.zone='th';
  assert.match(fire(600003).item,/Supply pack/);
  assert.equal(g.fireControlState().level,2);
  const legacy=g.snapshot();delete legacy.zoneRewards;
  legacy.stationDrills={lan:1,sawan:0,lokan:0};
  g.restore(legacy);assert.match(awardDrill(g,'lan'),/Supply pack/);
});

test('strength is personal, saved per zone, with legacy party rewards and rollback',async()=>{
  const {saveDrillWin,strengthClaimed,allyHp}=await import('../src/station-mastery.js');
  const g=createGame(), hp=g.hpMax, a={id:'nira',morale:80}, b={id:'guard:asia'};
  assert.equal(awardDrill(g,'lan',a),'Max HP +5');
  assert.equal(g.hpMax,hp);
  assert.equal(allyHp(g,a),84);
  assert.equal(allyHpMax(g,b),100);
  assert.match(awardDrill(g,'lan',a),/Supply pack/);
  assert.equal(awardDrill(g,'lan'),'Max HP +5');
  const restored=createGame();restored.restore(JSON.parse(JSON.stringify(g.snapshot())));
  assert.equal(restored.hpMax,hp+5);
  assert.ok(strengthClaimed(restored,{...a}));
  restored.zone='asia';
  restored.save=()=>false;
  assert.equal(saveDrillWin(restored,'lan',a).prize,'');
  assert.equal(strengthClaimed(restored,a),false);
  assert.equal(awardDrill(restored,'lan',a),'Max HP +5');
  assert.equal(allyHpMax(restored,a),110);
  assert.equal(restored.hpMax,hp+5);
  restored.zone='west';restored.zoneRewards.west={lan:true};restored.stationDrills.lan=1;
  assert.match(awardDrill(restored,'lan',b),/Supply pack/);
  assert.equal(allyHpMax(restored,b),105);
});
