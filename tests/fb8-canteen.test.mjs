import {test} from 'node:test';
import assert from 'node:assert/strict';
import {STATIONS} from '../src/data.js';
import {roomBackground} from '../src/zone-rooms.js';
import {roomFrontTrees} from '../src/room.js';
import {roomBlockout} from '../src/route-blockout/room-floor.js';
import {exitStep} from '../src/exit-marker.js';
import {roomExit,nearRoomExit} from '../src/proximity.js';
import {canteenPoint} from '../src/canteen.js';
import {ASIA_CANTEEN_ROOM as room,asiaCanteenMotion,asiaServerPoint} from '../src/canteen-room-motion.js';

const def=STATIONS.find(s=>s.k==='canteen');
const image=roomBackground('asia',def.k);
const floor=query=>roomBlockout('asia',def.k,image,query);

test('FB8-C1 the stairs, both pine crowns and the exit stay live regardless of preview flags',()=>{
  const exit=roomExit(def.k,'asia',room);
  for(const query of ['','?blockout=1','?blockout=0','?blockout=0&light=1','?blockout=1&light=0']){
    const p=floor(query);
    assert.equal(p.lit,!query.includes('light=0'));
    const trees=roomFrontTrees(image,def,p);
    assert.deepEqual(trees.map(t=>[t.wind,t.height]),[['pine',.62],['pine',.52]]);
    assert.ok(room.spots.every(([x,y])=>x<.7&&p.inside(x,y)));
    assert.ok(!p.inside(.78,.988)&&!p.inside(.939,.92));
    assert.ok(p.clear(...room.me,exit.x,exit.y));
    assert.ok(exit.x>.85&&exit.y>.92);
    let latched=true;
    for(const [point,fire] of [[room.me,false],[[exit.x,exit.y],true],[[exit.x,exit.y],false]]){
      const step=exitStep({at:nearRoomExit(point,exit),latched});
      assert.equal(step.fire,fire);
      latched=step.latched;
    }
  }
});

test('FB8-C1 cooks, servers and diners walk in and out over the stairs without mutating game actors',()=>{
  const p=floor(''),frame=asiaCanteenMotion(p);
  const g={zone:'asia',stations:[{def}],crew:[]};
  const [x,y]=canteenPoint(g);
  const workers=['cook','cook','cook','food','food'].map(kind=>({x,y,stamina:80,job:{kind}}));
  frame(g,[],16);
  g.crew=Array.from({length:3},()=>({x,y,eatOrder:{zone:'asia'}}));
  const actors=[...workers,...g.crew];
  const original=structuredClone(actors);
  const crossed=new Set();
  let poses;
  function advance(){
    for(let i=0;i<500;i++){
      poses=frame(g,workers,16);
      for(const {actor,point:[u,v]} of poses){
        if(v>=1)continue;
        assert.ok(p.inside(u,v),[u,v].join(','));
        if(v>.97){
          assert.ok(u>.82&&u<.94);
          crossed.add(actor);
        }
      }
    }
    assert.equal(crossed.size,actors.length);
    crossed.clear();
  }
  advance();
  assert.deepEqual(actors,original);
  assert.equal(poses.length,actors.length);
  const destinations=[...room.cooks,asiaServerPoint(24,0),asiaServerPoint(24,1),
    [.43,.476],[.473,.504],[.516,.532]];
  for(const [i,{point:[u,v],moving}] of poses.entries()){
    assert.equal(moving,false);
    const [a,b]=destinations[i];
    assert.ok(Math.hypot(u-a,v-b)<1e-6);
  }
  g.stations=[];
  advance();
  assert.deepEqual(poses,[]);
  assert.deepEqual(actors,original);
});

test('FB8-C1 an early stock debit never turns the server around halfway up the stairs',()=>{
  const frame=asiaCanteenMotion(floor('?blockout=0'));
  const g={zone:'asia',stations:[{def}]};
  const [x,y]=canteenPoint(g);
  const server={x,y,stamina:90,job:{kind:'food'},meal:false};
  frame(g,[],16);
  for(let i=0;i<70;i++)frame(g,[server],16);
  server.meal=true;
  let reached=false,carried=false;
  const [a,b]=asiaServerPoint(24,0);
  for(let i=0;i<400;i++){
    const [pose]=frame(g,[server],16);
    const {point:[u,v],meal}=pose;
    if(Math.hypot(u-a,v-b)<1e-6)reached=true;
    if(meal){
      assert.ok(reached);
      carried=true;
    }
  }
  assert.ok(carried);
});
