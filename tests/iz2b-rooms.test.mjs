import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {roomBlockout,roomFades} from '../src/route-blockout/room-floor.js';
import {roomCuts} from '../src/route-blockout/rooms.js';
import {roomFlames} from '../src/route-blockout/room-flames.js';
import {roomBackground} from '../src/zone-rooms.js';
import {mirrorHeroSortY,mirrorObstacle,LENS_HOLE} from '../src/mirror-charge.js';
import {polygonContains} from './helpers/room-floor.mjs';
import {makeRoom,ASIA_CANTEEN_ROOM,asiaServerPoint} from '../src/room.js';
import {wideStationRoom} from '../src/room-art-assets.js';
import {TEA_ENTRY,teaSeatPoint,TEA_SEAT_COUNT} from '../src/tea-staff-rest.js';
import {teaRoom,niraRunPose,TEA_SLEEP_MS,TEA_WAKE_MS,RECOVERY_LIE_MS,
  RECOVERY_NIRA_RUN_MS,RECOVERY_NIRA_SAY_MS} from '../src/tea-recovery.js';

const preview=key=>roomBlockout('asia',key,roomBackground('asia',key),'?blockout=1');
for(const key of ['dab','lan','krajok','sawan','tea','canteen']){
  test('IZ2b '+key+' no foreground feet on painted solids 2–8 units below',()=>{
    const p=preview(key),{width:w,height:h}=p;
    const layers=Object.entries(roomCuts(key,'asia'));
    const depth=([name,src])=>name==='front'?p.frontDepth??Infinity:p.layerDepth({src});
    layers.sort((a,b)=>depth(a)-depth(b));
    const depths=layers.map(depth);
    const order=Buffer.alloc(w*h);
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      const x=(i+.5)/w,y=(j+.5)/h;
      if(!p.inside(x,y))continue;
      if(key==='krajok'&&(mirrorObstacle(x,y)||polygonContains(LENS_HOLE,[x,y])))
        assert.fail('optical apparatus '+[i,j]);
      // Stable sort paints scenery first at exactly equal depth.
      const foot=key==='krajok'?mirrorHeroSortY(x,y):p.heroDepth(x,y);
      order[j*w+i]=1+depths.filter(d=>d<=foot).length;
    }
    const header=JSON.stringify({size:[w,h],layers})+'\n';
    execFileSync('python3',['tests/helpers/iz2b-cuts.py'],{
      cwd:new URL('../',import.meta.url),input:Buffer.concat([Buffer.from(header),order]),
    });
  });
}

test('IZ2b dojo fires stay behind the bronze grille and sort with both vessels',()=>{
  const p=preview('dab'),fx=roomFlames(p);
  const room=roomCuts('dab','asia');
  const fireOrder=(y,time)=>{
    const acts=[],calls=[];
    const ctx={save(){},restore(){},fillRect(){},drawImage(image,u,v){
      if(image==='patch')calls.push(v?'grille':'patch');
      if(image==='sheet'&&v===696)calls.push(u);
    }};
    fx.queue(acts,ctx,{ox:0,oy:0,w:1000,h:535},'sheet',time,'patch');
    assert.deepEqual(acts.map(a=>a.y),[room.brazier,room.incense].map(src=>p.layerDepth({src})));
    acts.push({y:y/535,fn:()=>calls.push('hero')});
    acts.sort((a,b)=>a.y-b.y).forEach(a=>a.fn());
    return calls;
  };
  const frame=fireOrder(350,0);
  assert.deepEqual(frame,fireOrder(350,0));
  assert.notDeepEqual(frame,fireOrder(350,125));
  assert.deepEqual(frame.map(v=>typeof v==='number'?'fire':v),[
    ...Array(4).fill(['patch','fire','grille']).flat(),'hero','patch','fire',
  ]);
  assert.equal(fireOrder(320,0)[0],'hero');
  assert.equal(fireOrder(390,0).at(-1),'hero');
});

test('IZ2b the maple and pillars fade and recover without fading the rail or tea table',()=>{
  const p=preview('tea'),cuts=roomCuts('tea','asia');
  const fail=()=>assert.fail('unexpected readback');
  for(const [name,x,y,opacity] of [['maple',375,448,.45],['posts',154,315,.55]]){
    const fade=roomFades(p);
    for(let i=0;i<20;i++){
      const [u,v]=i<10?[x,y]:[500,390];
      assert.ok(p.inside(u/1000,v/535));
      const f=fade(i*40,{ox:0,oy:0,w:1000,h:535},u,v,55,v/535,fail);
      assert.deepEqual(f.parts(cuts.front,fail),[]);
      assert.deepEqual(f.parts(cuts.table,fail),[]);
      const parts=f.parts(cuts[name],fail);
      if(i===9)assert.deepEqual(parts,[{opacity}]);
      if(i===19)assert.deepEqual(parts,[]);
    }
  }
});

test('IZ2b all seats, Nira’s run and both canteen service lanes clear the floor',()=>{
  const p=preview('tea'),r=teaRoom('asia');
  for(let i=0;i<TEA_SEAT_COUNT;i++)
    assert.ok(p.clear(...TEA_ENTRY,...p.snap(...teaSeatPoint(i))),'seat '+i);
  assert.ok(p.clear(...TEA_ENTRY,...niraRunPose(RECOVERY_NIRA_RUN_MS,r).point));
  assert.ok(p.clear(...p.snap(...r.bed),...r.wake));
  const q=preview('canteen'),cuts=roomCuts('canteen','asia');
  for(const [x,y] of ASIA_CANTEEN_ROOM.cooks){
    // The new aisle opens behind the left end of the counter.
    assert.ok(q.inside(x,y));
    let from=ASIA_CANTEEN_ROOM.me;
    for(const to of [...q.route(from,[x,y]),[x,y]]){
      assert.ok(q.clear(...from,...to));
      from=to;
    }
    assert.ok(q.heroDepth(x,y)<q.layerDepth({src:cuts.counter}));
    assert.ok(y<q.layerDepth({src:cuts.counter}));
  }
  for(const lane of [0,1]){
    const pickup=asiaServerPoint(24,lane),stairs=asiaServerPoint(110,lane);
    assert.ok(q.clear(...pickup,...stairs));
    for(const point of ASIA_CANTEEN_ROOM.spots)assert.ok(q.clear(...point,...pickup));
    for(let d=0;d<=110;d++)assert.ok(q.inside(...asiaServerPoint(d,lane)));
  }
  const acts=[],calls=[];
  roomFlames(q).queue(acts,{save(){},restore(){},drawImage(image,u,v){
    if(image==='patch'||v===696)calls.push([image,v]);
  }},{ox:0,oy:0,w:1000,h:535},'sheet',0,'patch');
  assert.equal(acts.length,1);
  assert.equal(acts[0].y,q.layerDepth({src:cuts.kitchen}));
  assert.ok(acts[0].y<q.layerDepth({src:cuts.counter}));
  acts[0].fn();
  assert.deepEqual(calls,[['patch',0],['sheet',696],['patch',80]]);
});

// Drive the room clock, including the scripted hops off the walking surface.
test('IZ2b meditation, tea, ordinary nap and defeat recovery return to the aisle',async t=>{
  const {createGame}=await import('../src/game.js');
  const {STATIONS}=await import('../src/data.js');
  let now=1000;
  t.mock.method(performance,'now',()=>now);
  const noop=()=>{},gradient=()=>({addColorStop:noop});
  const ctx=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient,
    measureText:()=>({width:12}),getImageData:()=>assert.fail('runtime readback')},
    {get:(o,k)=>o[k]??noop});
  const cv={getContext:()=>ctx,getBoundingClientRect:()=>({width:1000,height:535}),
    addEventListener:noop,removeEventListener:noop};
  const globals={location:{search:'?blockout=1&light=0'},devicePixelRatio:1,
    matchMedia:()=>({matches:true}),addEventListener:noop,removeEventListener:noop,
    requestAnimationFrame:noop,cancelAnimationFrame:noop,
    Image:class{set src(url){this.naturalWidth=1000;this.naturalHeight=535;this.onload?.();}}};
  const rooms=[];
  t.after(()=>rooms.forEach(r=>r.destroy()));
  for(const [k,value] of Object.entries(globals)){
    const old=Object.getOwnPropertyDescriptor(globalThis,k);
    Object.defineProperty(globalThis,k,{value,configurable:true});
    t.after(()=>old?Object.defineProperty(globalThis,k,old):delete globalThis[k]);
  }
  const g=createGame();
  Object.assign(g,{zone:'asia',outfit:'asia',hp:1,mp:0,save:noop,onChange:noop});
  function open(key,room){
    const r=makeRoom(cv,g,STATIONS.find(s=>s.k===key),room,roomBackground('asia',key),null);
    rooms.push(r);
    return r;
  }
  const shrine=open('sawan',wideStationRoom('asia','sawan'));
  const tick=(r,ms)=>{now+=ms;r.tick(ms);};
  let seated=false,stood=false;
  shrine.meditate(()=>{seated=true;});
  for(let i=0;i<100&&!seated;i++)tick(shrine,80);
  assert.ok(seated);
  assert.deepEqual(shrine.pos().slice(0,2),[.841,.503]);
  shrine.breathPose(3);
  shrine.standFromMeditation(()=>{stood=true;});
  for(let i=0;i<100&&!stood;i++)tick(shrine,80);
  assert.ok(stood);
  assert.deepEqual(shrine.pos().slice(0,2),[.78,.72]);

  const scene=teaRoom('asia'),r=open('tea',scene),p=preview('tea');
  const at=()=>r.pos().slice(0,2);
  function walk(to){
    r.walkTo(...to);
    for(let i=0;i<100&&r.pos()[2]!=null;i++){
      tick(r,60);
      assert.ok(p.inside(...at()));
    }
    assert.deepEqual(at(),p.snap(...to));
  }
  walk(scene.act);
  assert.ok(r.inReach()&&r.setSit(true));
  tick(r,280);assert.ok(r.jumping());
  tick(r,280);assert.ok(r.sitting());assert.deepEqual(at(),scene.act);
  assert.ok(r.setSit(false)&&p.inside(...at()));
  tick(r,1000);
  walk(scene.bed);
  assert.ok(r.nearBed()&&r.setSleep());
  tick(r,280);assert.ok(r.jumping());
  tick(r,280);assert.equal(r.sleepPhase(),'sleep');assert.deepEqual(at(),scene.bed);
  tick(r,TEA_SLEEP_MS);assert.equal(r.sleepPhase(),'wake');
  tick(r,TEA_WAKE_MS);assert.deepEqual(at(),scene.wake);
  g.hp=1;g.pendingRecovery={zone:'asia',stage:'return'};
  assert.ok(r.setSleep(true));assert.equal(r.recoveryBeat(),'lie');
  tick(r,RECOVERY_LIE_MS);assert.equal(r.recoveryBeat(),'run');
  tick(r,RECOVERY_NIRA_RUN_MS);assert.equal(r.recoveryBeat(),'say');
  tick(r,RECOVERY_NIRA_SAY_MS);assert.equal(r.recoveryBeat(),'wake');
  tick(r,TEA_WAKE_MS);assert.equal(g.pendingRecovery,null);
  assert.equal(g.hp,g.hpMax);assert.deepEqual(at(),scene.wake);
  walk(scene.me);
});
