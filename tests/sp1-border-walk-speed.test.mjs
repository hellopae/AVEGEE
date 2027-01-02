import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {townDefaultZoom,townZoomLevels} from '../src/town-map.js';
import {TOWN_SIZE} from '../src/town-layout.js';
import {FRONTIER_WORLD as world,frontierCameraTarget} from '../src/frontier-view-metrics.js';
import {BORDER_WALK_SPEED,BORDER_SPEED_RATIO,CHASE,newChase,stepChase} from '../src/dungeon-chase.js';
import {ROUTE_GEOMETRY} from '../src/route-geometry.js';
import {initializeZoneTravel,beginDungeon} from '../src/zone-travel.js';
import {BORDER_ZOOM,BORDER_FOLLOWERS,DUNGEON_GATE_GAP,dungeonPoint,dungeonWalkStep,
  dungeonNavigation,dungeonFollowStep,dungeonCheckpointProgress,dungeonEnemyPositions,
  dungeonAutoEncounter} from '../src/dungeon-view.js';

const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);
const id='th:asia', start=dungeonPoint(.093,id);
const pixels=(a,b)=>Math.hypot((b[0]-a[0])*world.w,(b[1]-a[1])*world.h);
// Exercise the view's real catch-up loop, as in fps54-road-walk.
const source=readFileSync(new URL('../src/dungeon-view.js',import.meta.url),'utf8');
const advance=Function('ms','update','destroyed',source.match(/const advance=ms=>\{(.*)\};\n/)[1]);
const game=readFileSync(new URL('../src/game.js',import.meta.url),'utf8');
const speed=Number(game.match(/stepWorld\(dt\)[\s\S]*?const speed = ([\d.]+);/)[1]);
const zoom=townZoomLevels('th')[townDefaultZoom('th')];

test('SP1 keys, stick and multi-leg clicks cover the same screen distance at every frame rate',()=>{
  for(const [x,y] of [[1,0],[0,1],[1,1]])for(const input of ['key','stick','click']){
    const offset=px=>[start[0]+px*x/world.w/Math.hypot(x,y),start[1]+px*y/world.h/Math.hypot(x,y)];
    const heading=input==='click'?null:input==='key'?[x,y]:[42*x,42*y];
    for(const frame of [16,50,200]){
      const path=heading?null:[offset(3),offset(17),offset(98)];
      let p=start,walkDistance=0;
      for(let t=0;t<800;t+=frame)advance(frame,dt=>{
        const step=dungeonWalkStep(p,heading,path,dt,id);
        walkDistance+=step.distance;
        p=step.position;
      });
      near(walkDistance,pixels(start,p));
      near(pixels(p,offset(800*BORDER_WALK_SPEED*world.h)),0);
      for(const [w,h] of [[1792,958],[1440,900],[1920,1080]]){
        const town=speed*1000*zoom*Math.min(w/TOWN_SIZE.w,h/TOWN_SIZE.h);
        const road=pixels(start,p)/.8*frontierCameraTarget(w,h,p,false,BORDER_ZOOM[0]).scale;
        assert.ok(Math.abs(road/town-1)<.05,`${input} ${w} ${road} vs ${town}`);
      }
    }
  }
});

test('SP1 Nira and guide close an initial gap, stay behind and stop on their trail',()=>{
  const a=dungeonPoint(.1,id);
  for(const {gap,speed} of Object.values(BORDER_FOLLOWERS)){
    let p=a,hero=a;
    const trail=[];
    for(let t=0;t<1800;t+=50){
      trail.push(hero);
      hero=dungeonWalkStep(hero,[0,1],null,50,id).position;
      if(t>=100)p=dungeonFollowStep(p,trail,hero,gap,50*speed,id);
      assert.ok(hero[1]-p[1]>=Math.min(gap,hero[1]-a[1])-1e-8);
    }
    near(hero[1]-p[1],gap);
    near(pixels(p,dungeonFollowStep(p,trail,hero,gap,50*speed,id)),0);
  }
});

test('SP1 chase retains its speed ratio, sight and contact, with escape through the leash',()=>{
  near(CHASE.speed/BORDER_WALK_SPEED,.00016/.000082);
  near(CHASE.sight,.16);
  near(CHASE.contact,.045);
  // Recorded with the pre-SP1 corridor rates after waiting 500 ms.
  for(const [gap,expected] of [[.10,'contact'],[.12,'contact'],[.14,'idle'],[.15,'idle']]){
    const c=newChase(1);
    let hero=1-gap;
    assert.equal(stepChase(c,hero,16),'alert');
    for(let t=0;t<500;t+=50)stepChase(c,hero,50);
    assert.equal(c.phase,'chase');
    for(let t=0;t<1600;t+=50){
      hero-=50*BORDER_WALK_SPEED;
      stepChase(c,hero,50);
    }
    assert.equal(c.phase,expected);
  }
});

test('SP1 patrol at equal travel distance still allows moving away inside contact radius',()=>{
  const g={zone:'th',bossCleared:{th:true}};
  initializeZoneTravel(g);beginDungeon(g,'asia');
  const patrolClock=Function('dt','BORDER_SPEED_RATIO','let enemyTime=0;'+
    source.match(/enemyTime\+=.*?;/)[0]+'return enemyTime;');
  const time=patrolClock(1000*.000082/BORDER_WALK_SPEED,BORDER_SPEED_RATIO);
  near(time,1000);
  const enemy=dungeonEnemyPositions(g,time).find(e=>e.patrol);
  const [x,y]=enemy.position,p=[x+.012,y];
  assert.ok(dungeonNavigation(id).clear(enemy.position,p));
  assert.equal(dungeonAutoEncounter(g,p,time,{from:[x+.015,y],heading:[-1,0]})?.patrol,enemy.id);
  assert.equal(dungeonAutoEncounter(g,p,time,{from:[x+.009,y],heading:[1,0]}),null);
});

for(const route of Object.keys(ROUTE_GEOMETRY))test(`SP1 ${route} banks and every closed gate hold at 250 ms`,()=>{
  const nav=dungeonNavigation(route);
  for(const checkpoint of dungeonCheckpointProgress(route)){
    const limit=checkpoint-DUNGEON_GATE_GAP;
    const third=checkpoint===dungeonCheckpointProgress(route)[2];
    const [x,top,bottom]=ROUTE_GEOMETRY[route].exitCut;
    const goal=third?[x/nav.cols,(top+bottom)/2/nav.rows]:dungeonPoint(checkpoint+.01,route);
    const a=nav.snap(third?goal:dungeonPoint(limit,route),limit);
    assert.ok(!nav.walkable(goal,limit));
    for(const heading of [null,[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){
      let p=a;
      const path=heading?null:[goal];
      advance(250,dt=>{
        const step=dungeonWalkStep(p,heading,path,dt,route,limit);
        p=step.position;
        assert.ok(nav.walkable(p,limit)&&nav.progress(p)<=limit);
      });
    }
  }
  for(let i=0;i<=20;i++){
    const p=nav.snap(dungeonPoint(i/20,route));
    for(const dir of [[1,0],[-1,0],[0,1],[0,-1]]){
      let q=p;
      advance(250,dt=>{
        q=dungeonWalkStep(q,dir,null,dt,route).position;
        assert.ok(nav.walkable(q));
      });
    }
  }
});
