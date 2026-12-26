import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {roomBlockout,roomFades} from '../src/route-blockout/room-floor.js';
import {roomCuts,westRooms} from '../src/route-blockout/rooms.js';
import {roomFlames,WEST_FRONT} from '../src/route-blockout/room-flames.js';
import {roomBackground} from '../src/zone-rooms.js';

import {makeRoom,WEST_CANTEEN_ROOM,westServerPoint} from '../src/room.js';
import {wideStationRoom} from '../src/room-art-assets.js';
import {TEA_ENTRY,teaSeatPoint,TEA_SEAT_COUNT} from '../src/tea-staff-rest.js';
import {teaRoom,niraRunPose,TEA_SLEEP_MS,TEA_WAKE_MS,RECOVERY_LIE_MS,
  RECOVERY_NIRA_RUN_MS,RECOVERY_NIRA_SAY_MS} from '../src/tea-recovery.js';

const preview=key=>roomBlockout('west',key,roomBackground('west',key,'?blockout=1'),'?blockout=1');
const box={ox:0,oy:0,w:1000,h:535};
function fireOrder(key,time,x,y){
  const plan=preview(key),fx=roomFlames(plan),acts=[],frames=[],patches=[],lips=[];
  assert.ok(plan.inside(x/1000,y/535),key+' '+[x,y]);
  const ctx={save(){},restore(){},drawImage(img,u,v,w){
    if(img==='sheet' && (v===576||v===696))frames.push(u);
    if(img==='atlas'){
      if(v===0)patches.push(u/w);
      else{
        assert.equal(this.globalCompositeOperation,'destination-out');
        lips.push(u/w);
      }
    }
  }};
  fx.backdrop(ctx,box,'sheet','atlas');
  fx.queue(acts,ctx,box,'sheet',time,'atlas',true);
  acts.push({y:plan.heroDepth(x/1000,y/535),fn:()=>lips.push('hero')});
  acts.sort((a,b)=>a.y-b.y).forEach(a=>a.fn());
  const n=key==='tea'?1:frames.length;
  assert.deepEqual(patches,Array.from({length:n},(_,i)=>i));
  assert.deepEqual(lips.filter(v=>v!=='hero').sort((a,b)=>a-b),patches);
  return {frames,above:lips.slice(lips.indexOf('hero')+1)};
}

function checkFire(key,x,y,count,above){
  const a=fireOrder(key,0,x,y);
  assert.equal(a.frames.length,count);
  assert.deepEqual(a.above,above);
  assert.deepEqual(a,fireOrder(key,0,x,y));
  assert.notDeepEqual(a.frames,fireOrder(key,225,x,y).frames);
}

test('IZ3b hearth patches replace only hot highlights in the original paintings',()=>{
  const plates=[];
  for(const key of ['dab','lan','krajok','sawan','tea','canteen']){
    const fx=roomFlames(preview(key)),tiles=[];
    fx.backdrop({drawImage(src,x,y,w,h,u,v){tiles.push([x,w,h,u,v]);}},box,'sheet','atlas');
    plates.push([westRooms[key].image,fx.patchSrc,tiles]);
  }
  execFileSync('python3',['-c',`
import json, sys
from PIL import Image
for name, path, tiles in json.load(sys.stdin):
    original = Image.open(name).convert("RGB")
    sheet = Image.open(path).getchannel("A")
    for x, w, h, u, v in tiles:
        left, top = round(u * original.width / 1000), round(v * original.height / 535)
        mask = sheet.crop((x, 0, x+w, h))
        assert mask.getbbox(), (path, x)
        for i, j in ((i, j) for i in range(w) for j in range(h) if mask.getpixel((i,j))):
            r, g, b = original.getpixel((left+i, top+j))
            assert (r > 210 and r-b > 80) or (r > 245 and g > 205), (name, left+i, top+j)
`],{cwd:new URL('../',import.meta.url),input:JSON.stringify(plates)});
});

function checkFade(key,name,x,y,opacity){
  const p=preview(key),fade=roomFades(p),cuts=roomCuts(key,'west');
  const fail=()=>assert.fail('unexpected readback');
  for(let i=0;i<20;i++){
    const [u,v]=i<10?[x,y]:[500,390];
    assert.ok(p.inside(u/1000,v/535),key+' '+[u,v]);
    const f=fade(i*40,box,u,v,55,p.heroDepth(u/1000,v/535),fail);
    for(const src of [cuts.front,cuts.table,cuts.counter])if(src)assert.deepEqual(f.parts(src,fail),[]);
    const parts=f.parts(cuts[name],fail);
    if(i===9)assert.deepEqual(parts,[{opacity}]);
    if(i===19)assert.deepEqual(parts,[]);
  }
}

test('IZ3b dab rear rack and dummy fade, the flank fire sorts separately from the dragons',()=>{
  checkFade('dab','dragons',384,467,.55);
  checkFade('dab','dummy',804,336,.55);
  checkFade('dab','rack',879,309,.55);
  checkFire('dab',112,396,15,[12,13,14]);
  checkFire('dab',343,467,15,[13,14]);
});

test('IZ3b lan enters through the east opening, passing between the stones',()=>{
  const p=preview('lan');
  const at=(x,y)=>[x/1000,y/535];
  const path=[[950,355],[911,355],[908,344],[920,353],[898,367],[851,377],[791,365],
    [743,322],[720,327],[747,286],[792,304],[839,320],[855,337]];
  let from=[.74,.78];
  for(const to of path.map(([x,y])=>at(x,y))){
    assert.ok(p.inside(...to),'open '+to);
    for(const next of [...p.route(from,to),to]){
      assert.ok(p.clear(...from,...next));
      from=next;
    }
  }
  for(const [x,y] of [[788,329],[721,304],[844,300],[887,326],[685,351],
    [720,355],[761,367],[853,360],[780,394]])assert.ok(!p.inside(...at(x,y)));
  checkFade('lan','beasts',384,450,.55);
  checkFire('lan',651,296,34,[27,18,28,30,29,31,32,33,17]);
  checkFire('lan',790,365,34,[30,29,31,32,33,17]);
  checkFire('lan',384,450,34,[32,33,17]);
});

test('IZ3b krajok reaches behind every pedestal, the lit door and both sides of the optics',()=>{
  const p=preview('krajok'),cuts=roomCuts('krajok','west');
  for(const [name,x] of [['left',394],['middle',500],['right',607]]){
    assert.ok(p.inside(x/1000,220/535));
    assert.ok(!p.inside(x/1000,221/535));
    assert.ok(p.inside(x/1000,250/535));
    assert.equal(p.layerDepth({src:cuts[name]}),244/535);
  }
  for(const [x,y] of [[845,163],[735,309],[735,355],[795,289],[795,315]])
    assert.ok(p.inside(x/1000,y/535));
  checkFade('krajok','wolves',366,449,.55);
  checkFire('krajok',96,319,15,[11,12,13,14,2,3]);
  checkFire('krajok',400,468,15,[13,14,2,3]);
});

test('IZ3b sawan pine and birds recover independently, fire stays over the stair approach',()=>{
  checkFade('sawan','pine',101,443,.45);
  checkFade('sawan','birds',397,413,.55);
  checkFire('sawan',397,413,15,[13,14,12,2]);
  checkFire('sawan',425,445,15,[13,14,12,2]);
  const p=preview('sawan');
  assert.ok(p.inside(.78,.72));
  assert.ok(!p.inside(.865,.5));
});

test('IZ3b tea preserves staff seats, the bedside and the path back to the entry',()=>{
  const p=preview('tea'),r=teaRoom('west');
  for(let i=0;i<TEA_SEAT_COUNT;i++)
    assert.ok(p.clear(...TEA_ENTRY,...teaSeatPoint(i)),'seat '+i);
  for(let t=0;t<=RECOVERY_NIRA_RUN_MS;t+=10)
    assert.ok(p.inside(...niraRunPose(t,r).point));
  assert.ok(p.clear(...TEA_ENTRY,...r.item));
  assert.ok(p.clear(...TEA_ENTRY,...r.wake));
  assert.ok(!p.inside(...r.act));
  assert.ok(!p.inside(...r.bed));
  checkFade('tea','wolves',362,458,.55);
  checkFire('tea',678,276,3,[]);
});

// Drive the room clock, including the scripted hops off the walking surface.
for(const [zone,group,cushion] of [['west','IZ3b',[.865,.5]],['cyberhell','IZ4b',[.855,.576]]])
test(group+' meditation, tea, ordinary nap and defeat recovery return to the aisle',async t=>{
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
  Object.assign(g,{zone,outfit:zone,hp:1,mp:0,save:noop,onChange:noop});
  function open(key,room){
    const r=makeRoom(cv,g,STATIONS.find(s=>s.k===key),room,roomBackground(zone,key),null);
    rooms.push(r);
    return r;
  }
  const shrine=open('sawan',wideStationRoom(zone,'sawan'));
  const tick=(r,ms)=>{now+=ms;r.tick(ms);};
  let seated=false,stood=false;
  shrine.meditate(()=>{seated=true;});
  for(let i=0;i<100&&!seated;i++)tick(shrine,80);
  assert.ok(seated);
  assert.deepEqual(shrine.pos().slice(0,2),cushion);
  shrine.breathPose(3);
  shrine.standFromMeditation(()=>{stood=true;});
  for(let i=0;i<100&&!stood;i++)tick(shrine,80);
  assert.ok(stood);
  assert.deepEqual(shrine.pos().slice(0,2),[.78,.72]);

  const scene=teaRoom(zone),r=open('tea',scene),p=roomBlockout(zone,'tea',roomBackground(zone,'tea'),'?blockout=1');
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
  g.hp=1;g.pendingRecovery={zone,stage:'return'};
  assert.ok(r.setSleep(true));assert.equal(r.recoveryBeat(),'lie');
  tick(r,RECOVERY_LIE_MS);assert.equal(r.recoveryBeat(),'run');
  tick(r,RECOVERY_NIRA_RUN_MS);assert.equal(r.recoveryBeat(),'say');
  tick(r,RECOVERY_NIRA_SAY_MS);assert.equal(r.recoveryBeat(),'wake');
  tick(r,TEA_WAKE_MS);assert.equal(g.pendingRecovery,null);
  assert.equal(g.hp,g.hpMax);assert.deepEqual(at(),scene.wake);
  walk(scene.item);
  walk(scene.me);
});

test('IZ3b canteen keeps the cooks and stove behind the counter and clears both service lanes',()=>{
  const q=preview('canteen'),cuts=roomCuts('canteen','west');
  const counter=q.layerDepth({src:cuts.counter});
  assert.equal(WEST_CANTEEN_ROOM.cooks.length,3);
  for(const [x,y] of WEST_CANTEEN_ROOM.cooks){
    assert.ok(q.inside(x,y));
    assert.ok(q.heroDepth(x,y)<counter);
  }
  assert.equal(WEST_CANTEEN_ROOM.spots.length,6);
  for(const lane of [0,1]){
    const pickup=westServerPoint(24,lane),stairs=westServerPoint(110,lane);
    assert.ok(q.clear(...pickup,...stairs));
    for(const point of WEST_CANTEEN_ROOM.spots)assert.ok(q.clear(...point,...pickup));
    for(let d=0;d<=110;d++)assert.ok(q.inside(...westServerPoint(d,lane)));
  }
  const acts=[];
  roomFlames(q).queue(acts,{save(){},restore(){},drawImage(){}},box,'sheet',0,'patch',true);
  assert.equal(acts.length,1);
  assert.equal(acts[0].y,q.layerDepth({src:cuts.kitchen}));
  assert.ok(acts[0].y<counter);
  checkFire('canteen',500,375,1,[]);
  checkFade('canteen','posts',337,425,.55);
});

test('no cutout of a zone 3 room erases a flame: the painting shows every one of them in full',()=>{
  const rooms=[];
  for(const key of Object.keys(westRooms)){
    const plan=preview(key),fx=roomFlames(plan);
    if(!fx)continue;
    const acts=[],flames=[];
    let y;
    const ctx={save(){},restore(){},fillRect(){},drawImage(img,u,v,w,h,...at){
      if(img==='sheet'&&(v===576||v===696))flames.push([y,...at]);
    }};
    fx.queue(acts,ctx,box,'sheet',0,'atlas',true);
    for(const act of acts){y=act.y;act.fn();}
    const cuts=plan.layers.map(o=>[o.src,o.y]);
    if(plan.front)cuts.push([plan.front,plan.frontDepth??WEST_FRONT]);
    rooms.push([key,cuts,flames]);
  }
  assert.equal(rooms.length,11);
  const bad=execFileSync('python3',['-c',`
import json, sys
from PIL import Image
for key, cuts, flames in json.load(sys.stdin):
    for src, depth in cuts:
        near = [f for f in flames if f[0] < depth]
        if not near: continue
        alpha = Image.open(src.split("?")[0]).convert("RGBA").getchannel("A").resize((2000, 1070), 0).point(lambda v: 255 * (v > 40))
        for order, x, y, w, h in near:
            body = alpha.crop([int(2 * v) for v in (max(0, x + w * .36), max(0, y + h * .2), x + w * .64, y + h * .62)])
            cover = body.histogram()[255] / (body.width * body.height)
            if cover > .045: print(key, round(x + w / 2), round(y + h * .64), src, round(cover, 2))
`],{input:JSON.stringify(rooms),encoding:'utf8'});
  assert.equal(bad,'');
});
