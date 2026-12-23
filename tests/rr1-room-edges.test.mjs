import test from 'node:test';
import assert from 'node:assert/strict';
import {roomBlockout,coveredFraction,fadeOpacity,roomFades} from '../src/route-blockout/room-floor.js';
import {allRooms,roomCuts} from '../src/route-blockout/rooms.js';
import {wideStationRoom} from '../src/room-art-assets.js';
import {TH_CANTEEN_ROOM,canteenServerPoint} from '../src/room.js';
import {advanceCanteenRoom,canteenRoomFrame} from '../src/canteen-room-motion.js';
import {canteenPoint} from '../src/canteen.js';
import {STATIONS} from '../src/data.js';
import {roomExit} from '../src/proximity.js';
import {teaRoom} from '../src/tea-recovery.js';

const planFor=k=>roomBlockout('th',k,allRooms[k].image,'?blockout=1');
const contacts={
  // Last legal foot pixel behind the front rail, then selected close approaches.
  krata:[[301,440],[200,439],[397,437],[603,437],[753,310],[835,306]],
  sala:[[220,451],[675,284],[675,297],[125,433],[392,441]],
  canteen:[[200,334],[337,405],[411,375]],
  dab:[[168,446],[415,447],[584,447],[812,301]],
  lokan:[[286,476],[423,437],[577,437],[850,298],[920,297]],
  ngiw:[[700,456],[835,401],[871,377],[280,355]],
  lan:[[308,477],[387,446],[614,446]],
  sawan:[[265,465],[372,448],[628,448]],
  tarang:[[300,467],[175,453],[128,449]],
  krajok:[[266,471],[410,450],[590,450]],
  tea:[[203,375],[285,400],[271,211]],
};

test('RR1 walk from the entrance to the last foot-safe rail pixel and back to the exit',()=>{
  assert.deepEqual(Object.keys(contacts).sort(),Object.keys(allRooms).sort());
  for(const [k,points] of Object.entries(contacts)){
    const p=planFor(k);
    const scene=k==='canteen'?TH_CANTEEN_ROOM:k==='tea'?teaRoom('th'):wideStationRoom('th',k);
    const uv=([x,y])=>[(x+.5)/p.width,(y+.5)/p.height];
    const [x,y]=points[0];
    assert.ok(!p.inside(...uv([x,y+1])),k+' rail');
    let from=p.snap(...scene.me);
    function walk(to){
      assert.ok(p.inside(...to),k+' '+to);
      for(const step of [...p.route(from,to),to]){
        assert.ok(p.clear(...from,...step),k+' '+from+' -> '+step);
        from=step;
      }
    }
    for(const at of points)walk(uv(at));
    for(const at of [scene.act,scene.training,scene.practice?.approach,...(scene.spots||[])]){
      if(!at)continue;
      const snap=p.snap(...at);
      assert.ok(Math.hypot(snap[0]-at[0],snap[1]-at[1])<.05,k+' interaction');
      walk(snap);
    }
    if(k==='canteen')for(let i=0;i<=110;i++)walk(canteenServerPoint(i));
    const exit=scene.exit??roomExit(k,'th',scene);
    walk([exit.x,exit.y]);
  }
});

test('RR1 expanding the player floor preserves the RM2 service detour and timing',()=>{
  const g={zone:'th',stations:[{def:STATIONS.find(s=>s.k==='canteen')}],workerState:{}};
  const [x,y]=canteenPoint(g);
  const workers=g.workerState.workers=Array.from({length:4},(_,id)=>({id,x,y}));
  const plan=planFor('canteen');
  // The fourth worker would cut straight to the tree on the expanded floor.
  assert.ok(plan.clear(670/832,339/468,237/832,295/468));
  for(let step=1;step<=350;step++){
    advanceCanteenRoom(g,workers,16,[]);
    const {point:[u,v]}=canteenRoomFrame(g).actors[3];
    if(v<1)assert.ok(plan.inside(u,v));
    if(step===219)assert.deepEqual([Math.round(u*832),Math.round(v*468)],[400,268]);
    if(step===350)assert.deepEqual([u*832,v*468],[237,295]);
  }
});

test('RR1 alpha weights exclude transparent sprite padding and cover holes',()=>{
  const rgba=alpha=>Uint8Array.from(alpha.flatMap(a=>[77,80,99,a]));
  assert.equal(coveredFraction(rgba([0,0]),rgba([255,255])),0);
  assert.equal(coveredFraction(rgba([0,255,255,0]),rgba([255,0,0,255])),0);
  assert.equal(coveredFraction(rgba([0,255,255,0]),rgba([0,255,0,0])),.5);
  assert.equal(coveredFraction(rgba([0,255,128,0]),rgba([0,128,255,0])),256/383);
});

test('RR1 the fade takes multiple frames, holds at the edge and reverses',()=>{
  for(const [tree,threshold,min] of [[true,.5,.45],[false,.7,.55]]){
    const state={opacity:1};
    const frame=fraction=>fadeOpacity(state,fraction,16,tree);
    assert.equal(frame(threshold),1);
    assert.ok(frame(threshold+.01)<1&&state.opacity>min);
    for(let i=0;i<20;i++)frame(threshold+(i%2 ? .01 : -.04));
    assert.equal(state.opacity,min);
    assert.ok(frame(threshold-.1)>min&&state.opacity<1);
    for(let i=0;i<20;i++)frame(threshold-.01);
    assert.equal(state.opacity,1);
  }
});

test('RR1 only the hero behind a tall part drives its fade, leaving rails and desks opaque',t=>{
  const previous=globalThis.document;
  t.after(()=>{if(previous)globalThis.document=previous;else delete globalThis.document;});
  const noop=()=>{};
  const ctx={clearRect(){this.alpha=0;},save:noop,restore:noop,setTransform:noop,
    beginPath:noop,rect:noop,clip:noop,getImageData(){return {data:[0,0,0,this.alpha]};}};
  globalThis.document={createElement:()=>({getContext:()=>ctx})};
  const box={ox:0,oy:0,w:1000,h:535},paint=c=>{c.alpha=255;};
  const begin=roomFades(planFor('krajok')),front=roomCuts('krajok').front;
  const tree={},area=[300,300,200,200];
  for(let i=0;i<=16;i++){
    const frame=begin(i*16,box,410,450,55,450/535,paint);
    const parts=frame.parts(front,paint);
    frame.tree(tree,area,paint);
    if(i===16){
      assert.equal(parts.length,1);
      assert.equal(parts[0].opacity,.55);
      assert.equal(tree.opacity,.45);
    }
  }
  for(let i=17;i<=33;i++){
    const frame=begin(i*16,box,410,450,55,510/535,noop);
    frame.tree(tree,area,paint);
    const parts=frame.parts(front,paint);
    if(i===33)assert.deepEqual(parts,[]);
  }
  assert.equal(tree.opacity,1);
  // Owner 23 Dec: both parapets of the pavilion fade a little, each on its own.
  const tea=roomFades(planFor('tea')),teaFront=roomCuts('tea').front;
  for(let i=0;i<=16;i++){
    const parts=tea(i*16,box,189,369,55,369/535,paint).parts(teaFront,paint);
    if(i===16)assert.deepEqual(parts.map(p=>p.opacity),[.55]);
  }
  for(let i=17;i<=33;i++){
    const parts=tea(i*16,box,800,428,55,.8,paint).parts(teaFront,paint);
    if(i===33)assert.deepEqual(parts.map(p=>[p.opacity,p.rect[0]]),[[.55,600]]);
  }
  for(let i=34;i<=50;i++){
    const parts=tea(i*16,box,500,300,55,.56,paint).parts(teaFront,paint);
    if(i===50)assert.deepEqual(parts,[]);
  }
  const sala=roomFades(planFor('sala')),cuts=roomCuts('sala');
  for(let i=0;i<=16;i++){
    assert.deepEqual(sala(i*16,box,675,295,55,.55,paint).parts(cuts.desk,paint),[]);
    assert.deepEqual(sala(i*16,box,125,440,55,.82,paint).parts(cuts.front,paint),[]);
  }
});
