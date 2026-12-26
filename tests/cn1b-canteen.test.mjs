import test from 'node:test';
import assert from 'node:assert/strict';
import {STATIONS} from '../src/data.js';
import {roomBackground} from '../src/zone-rooms.js';
import {roomBlockout,roomFades} from '../src/route-blockout/room-floor.js';
import {roomCuts} from '../src/route-blockout/rooms.js';
import {roomFlames} from '../src/route-blockout/room-flames.js';
import {ASIA_CANTEEN_ROOM as room,asiaCanteenMotion,westServerPoint} from '../src/canteen-room-motion.js';
import {canteenPoint} from '../src/canteen.js';
import {roomExit,nearRoomExit} from '../src/proximity.js';
import {exitStep} from '../src/exit-marker.js';

const key='canteen',query='?blockout=1';
const def=STATIONS.find(s=>s.k===key);
const original={me:[.5,.9]};
for(const zone of ['west','cyberhell']){
  const image=roomBackground(zone,key,query);
  const p=roomBlockout(zone,key,image,query);
  const cuts=roomCuts(key,zone);

  test(zone+' canteen selects the matching painting, stencils, stove and stair exit together',()=>{
    for(const q of ['','?blockout=0','?light=1','?blockout=2']){
      const old=roomBackground(zone,key,q);
      assert.equal(old,'img/food-art/interior.webp');
      assert.equal(roomBlockout(zone,key,old,q),null);
      assert.deepEqual(roomExit(key,zone,original,q),{x:.5,y:.9});
      assert.equal(roomBlockout(zone,key,old,query),null);
    }
    assert.equal(image,`img/food-art/interior-${zone}-v1.webp`);
    assert.equal(p.lit,true);
    assert.equal(roomBlockout(zone,key,image,query+'&light=0').lit,false);
    assert.deepEqual(new Set([p.front,...p.layers.map(l=>l.src)]),new Set(Object.values(cuts)));
    for(const [name,src] of Object.entries(cuts))
      assert.equal(src,`img/rooms-wide/${zone}-canteen-${name}-v1.webp`);
    assert.equal(roomFlames(p).patchSrc,`img/rooms-wide/${zone}-canteen-hearths-v1.webp`);
    const exit=roomExit(key,zone,original,query);
    assert.deepEqual(exit,{x:.884,y:.95,reach:.041});
    assert.ok(p.clear(...room.me,exit.x,exit.y));
    let latched=true;
    for(const [point,fire] of [[room.me,false],[[exit.x,exit.y],true],[[exit.x,exit.y],false]]){
      const step=exitStep({at:nearRoomExit(point,exit),latched});
      assert.equal(step.fire,fire);
      latched=step.latched;
    }
  });

  test(zone+' canteen uses baked coverage at high rails and behind the counter',()=>{
    const fades=roomFades(p),box={ox:0,oy:0,w:1000,h:535};
    for(const src of [cuts.front,cuts.posts,cuts.counter]){
      const [row,[[x]]]=Object.entries(JSON.parse(p.fades[src].rows)).find(([,v])=>v[0].length);
      const at=(x,y)=>fades(0,box,x,y,55,p.heroDepth(x/1000,y/535),assert.fail,true).parts(src,assert.fail);
      assert.deepEqual(at(x+.5,Number(row)+.5),[{opacity:.55}]);
      assert.deepEqual(at(500,380),[]);
    }
  });

  test(zone+' cooks, diners and servers cross the stairs both ways and stay on the floor',()=>{
    const frame=asiaCanteenMotion(p),g={zone,stations:[{def}],crew:[]};
    const [x,y]=canteenPoint(g);
    const workers=['cook','cook','cook','food','food'].map(kind=>({x,y,stamina:80,job:{kind}}));
    frame(g,[],16);
    g.crew=Array.from({length:3},()=>({x,y,eatOrder:{zone}}));
    const actors=[...workers,...g.crew],before=structuredClone(actors);
    const cross=()=>{
      const seen=new Set();
      let poses;
      for(let i=0;i<500;i++){
        poses=frame(g,workers,16);
        for(const {point:[u,v],actor} of poses){
          if(v>=1)continue;
          assert.ok(p.inside(u,v),[u,v].join(','));
          if(v>.97){assert.ok(u>.82&&u<.94);seen.add(actor);}
        }
      }
      assert.equal(seen.size,actors.length);
      return poses;
    };
    const seated=cross();
    const goals=[...room.cooks,
      westServerPoint(24,0),westServerPoint(24,1),[.43,.476],[.473,.504],[.516,.532]];
    assert.equal(seated.length,goals.length);
    for(const [i,{point:[u,v]}] of seated.entries()){
      const [a,b]=goals[i];
      assert.ok(Math.hypot(u-a,v-b)<1e-12);
    }
    assert.ok(seated.every(a=>!a.moving));
    g.stations=[];
    assert.deepEqual(cross(),[]);
    assert.deepEqual(actors,before);
  });

  test(zone+' keeps the queue off the stairs and shows each meal only after pickup',()=>{
    const frame=asiaCanteenMotion(p),g={zone,stations:[{def}]};
    const [x,y]=canteenPoint(g);
    const staff=room.spots.map(()=>({x,y,stamina:90}));
    const waiting=frame(g,staff,16);
    assert.equal(waiting.length,6);
    for(const {point:[u,v]} of waiting)assert.ok(u<.7&&p.inside(u,v));
    const servers=[0,1].map(()=>({x,y,stamina:90,job:{kind:'food'},meal:false}));
    for(let i=0;i<70;i++)frame(g,servers,16);
    for(const s of servers)s.meal=true;
    const reached=new Set(),carried=new Set();
    for(let i=0;i<400;i++){
      for(const {actor,point:[u,v],meal} of frame(g,servers,16)){
        const lane=servers.indexOf(actor);
        if(lane<0)continue;
        const [a,b]=westServerPoint(24,lane);
        if(Math.hypot(u-a,v-b)<1e-6)reached.add(lane);
        if(meal){
          assert.ok(reached.has(lane));
          carried.add(lane);
        }
      }
    }
    assert.equal(carried.size,2);
  });
}
