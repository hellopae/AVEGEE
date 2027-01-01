import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

globalThis.location={search:'?blockout=1'};
globalThis.Image=class {};
const {prepareTown,townFor}=await import('../src/route-blockout/town-floor.js');
const {townLighting,visibleLights}=await import('../src/route-blockout/town-light.js');
const {cyberhellLight:style}=await import('../src/route-blockout/town-light-cyberhell.js');
const {STATIONS,syncSceneZone}=await import('../src/data.js');
const {TOWN_SIZE,TOWN_DAIS,TOWN_FRONTIER}=await import('../src/town-layout.js?v=k1d');
const {z4Layout}=await import('../src/z4-poles.js?v=z4-poles');
const {drawZoneClouds}=await import('../src/zone-clouds.js');
const {getGraphicsMode,setGraphicsMode}=await import('../src/graphics-setting.js');
const {resetAfterGpuLoss}=await import('../src/gpu-budget.js');
const {updateTownShade,withTownShade}=await import('../src/town-shade.js?v=l1');
const {setActiveTownZone}=await import('../src/zone-skin.js');
const zone='cyberhell';
await prepareTown(zone,true);
syncSceneZone(zone);
const world={x:0,y:0,...TOWN_SIZE};
const built=STATIONS.map(def=>({def}));
const sources=(stations=[],view=world)=>visibleLights(view,stations,0,0,zone);
const near=(lights,kind,x,y)=>lights.some(f=>f.kind===kind&&Math.hypot(x-f.x,y-f.y)<1);

test('LTZ4: empty and scaffold sites contribute nothing, all 11 fitted sprites follow their anchors',()=>{
  const empty=sources();
  assert.deepEqual(sources(built.map(({def})=>({def,build:1}))),empty);
  assert.equal(built.length,11);
  for(const {def} of built){
    const extra=sources([{def}]).filter(f=>!near(empty,f.kind,f.x,f.y));
    assert.ok(extra.length>=2,def.k);
    const moved=sources([{def:{...def,bx:def.bx+19,by:def.by-9}}]);
    for(const f of extra)assert.ok(near(moved,f.kind,f.x+19,f.y-9),def.k);
  }
  const box=townFor(zone).spriteBox(STATIONS.find(d=>d.k==='krata'));
  assert.ok(box.flip);
  assert.ok(near(sources(built),'plasma',box.x+.4*box.w,box.y+.59*box.h));
  assert.ok(near(empty,'violet',TOWN_DAIS.x,TOWN_DAIS.y-.31*TOWN_DAIS.w));
  assert.equal(empty.filter(f=>f.kind==='portal'&&Math.abs(f.x-TOWN_FRONTIER.bx)<80).length,2);
});

test('LTZ4: falls, decks, quay, pole heads, viewport and independent slow pulses',()=>{
  const lights=sources(built);
  for(const [kind,x,y] of [['magma',935,744],['magma',885,1054],['water',3002,466],
    ['water',2492,1099],['water',3212,1548],['violet',2191,1749],['violet',1860,1561]]){
    const local=sources(built,{x,y,w:1,h:1});
    assert.ok(near(local,kind,x,y));
    assert.ok(local.every(f=>Math.abs(f.x-x)<=1.55*f.r+1));
  }
  assert.deepEqual(sources(built,{x:-600,y:-600,w:5,h:5}),[]);
  const pole=z4Layout().poles[0];
  assert.ok(near(lights,'pole',pole.x,pole.top+pole.h*.06));
  for(const kind of ['violet','magma','water']){
    const [a,b]=lights.filter(f=>f.kind===kind);
    assert.equal(style.power(a,0),1);
    assert.notEqual(style.power(a,600),style.power(b,600));
    for(let t=20;t<6000;t+=50)assert.ok(Math.abs(style.power(a,t)-style.power(a,t+50))<.02);
  }
});

function canvas(log){
  const cv={width:2880,height:1800,getContext:()=>ctx};
  const stack=[];
  const ctx=new Proxy({canvas:cv,globalAlpha:1,globalCompositeOperation:'source-over',
    save(){stack.push([this.getTransform,this.globalAlpha,this.globalCompositeOperation]);},
    restore(){[this.getTransform,this.globalAlpha,this.globalCompositeOperation]=stack.pop();},
    getTransform:()=>({a:2,d:2,e:0,f:0}),
    createImageData:(w,h)=>({width:w,height:h,data:new Uint8ClampedArray(w*h*4)}),
    setTransform(a,b,c,d,e,f){this.getTransform=()=>({a,b,c,d,e,f});},
    putImageData(im){this.bytes=im.data.slice();},
    getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4).fill(255)}),
    createRadialGradient:()=>({addColorStop(){}}),
    drawImage(tile){log.push([tile,this.globalCompositeOperation,this.globalAlpha]);},
    rotate(a){this.angle=a;}
  },{get:(o,k)=>k in o?o[k]:()=>{}});
  return cv;
}

test('LTZ4: static maps, nearest shadow, one thin veil, no extra fog, lower budget, GPU recovery',t=>{
  const log=[],mode=getGraphicsMode();
  globalThis.document={createElement:()=>canvas(log)};
  t.after(()=>{delete globalThis.document;});
  t.after(()=>setGraphicsMode(mode));
  setGraphicsMode('high');
  const view={x:1470,y:1340,w:820,h:512};
  const high=sources(built,view);
  const ctx=canvas(log).getContext(),g={zone,stations:built,player:{x:1865,y:1561}};
  function draw(time,reduced=true){
    log.length=0;
    const light=townLighting(ctx,view,g,time,reduced,null,null,{width:1440,height:900});
    light.shadow(1865,1561,40,()=>{});
    assert.equal(ctx.angle,0);
    assert.equal(light.fog,undefined);
    light.finish(40);
    const maps=log.filter(([im])=>im.width===180);
    assert.deepEqual(maps.map(([im,op])=>[im.height,op]),[[113,'source-over'],[113,'screen']]);
    assert.equal(maps[0][0].getContext().fillStyle,style.veil);
    return {maps,stamps:log.filter(([im])=>im.width===96).length};
  }
  const a=draw(100);
  assert.ok(a.stamps>0);
  assert.equal(draw(3500).stamps,0);
  assert.ok(draw(3600,false).stamps>0);
  setGraphicsMode('performance');
  assert.ok(sources(built,view).length<high.length);
  assert.ok(draw(3601,false).stamps<a.stamps);
  assert.deepEqual(resetAfterGpuLoss().failed,[]);
  const b=draw(3601,false);
  assert.ok(b.stamps>0);
  for(const i of [0,1])assert.notEqual(a.maps[i][0],b.maps[i][0]);
});

test('LTZ4: overview batches the same sources, keeps transparent margins and recovers after a reset',t=>{
  const log=[];
  globalThis.document={createElement:()=>canvas(log)};
  t.after(()=>{delete globalThis.document;resetAfterGpuLoss();});
  const ctx=canvas(log).getContext(),g={zone,stations:built,player:{x:1920,y:1600}};
  ctx.getTransform=()=>({a:.703125,d:.703125,e:90,f:0});
  function draw(time,reduced){
    log.length=0;
    townLighting(ctx,world,g,time,reduced,null,null,{width:1440,height:900}).finish(40);
    const maps=log.filter(([im])=>im.width===120);
    assert.deepEqual(maps.map(([im,op])=>[im.height,op]),[[75,'source-over'],[75,'screen']]);
    return maps.map(([im])=>im.getContext().bytes);
  }
  const [veil,spill]=draw(1200,true);
  assert.equal(Math.max(...veil.filter((v,i)=>i%4===3)),Math.round(255*style.veilRGBA[3]));
  assert.ok(spill.some((v,i)=>i%4===3&&v>0));
  assert.equal(spill[3],0);
  assert.equal(draw(2500,true)[1],spill);
  assert.notDeepEqual(draw(2600,false)[1],spill);
  assert.deepEqual(resetAfterGpuLoss().failed,[]);
  const restored=draw(1200,true);
  assert.notEqual(restored[1],spill);
  assert.deepEqual(restored,[veil,spill]);
});

test('LTZ4: performance drops infill in the existing clipped cloud layer and invalidates it immediately',t=>{
  const log=[],mode=getGraphicsMode();
  globalThis.document={createElement:()=>canvas(log)};
  t.after(()=>{delete globalThis.document;setGraphicsMode(mode);resetAfterGpuLoss();});
  const ctx=canvas(log).getContext();
  ctx.getTransform=()=>({a:.7,d:.7,e:0,f:0});
  let cuts=0;
  const cutMist=()=>cuts++;
  const draw=(adaptive=true,reduced=false)=>drawZoneClouds(ctx,1200,zone,{cutMist,adaptive,reduced});
  setGraphicsMode('high');
  for(let i=0;i<6;i++)draw();
  const all=draw();
  assert.equal(cuts,1);
  setGraphicsMode('performance');
  const low=draw();
  assert.ok(low>0&&low<all);
  assert.equal(cuts,2);
  assert.equal(draw(false),all);
  assert.equal(draw(true,true),0);
  assert.equal(cuts,3);
});

test('LTZ4: tint only changes on the cyberhell actor layer, including after travel',t=>{
  const log=[];
  globalThis.document={createElement:()=>canvas(log)};
  t.after(()=>{delete globalThis.document;});
  t.after(()=>{setActiveTownZone(zone);resetAfterGpuLoss();});
  for(const name of ['th','asia','west',zone,'th']){
    setActiveTownZone(name);
    updateTownShade(()=>null,()=>'',[]);
    log.length=0;
    withTownShade(canvas(log).getContext(),560,1500,40,()=>{});
    assert.deepEqual(log.filter(([,op])=>op==='source-atop').map(([, ,a])=>a),[name===zone ? .08 : .58]);
  }
});

test('LTZ4: versioned aliases, opt-in layout and light opt-out',async()=>{
  const html=readFileSync('index.html','utf8');
  const {imports}=JSON.parse(html.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
  for(const file of ['scene','town-shade','zone-clouds','route-blockout/town-light','route-blockout/town-light-cyberhell']){
    const path='./src/'+file+'.js';
    assert.match(imports[path],/\?v=(?:stride8-)?(?:r52-)?[^-]+-[^-]+-ltz4-/);
    for(const k in imports)if(k.startsWith(path+'?'))assert.equal(imports[k],imports[path]);
  }
  try{
    location.search='?blockout=1&light=0';
    assert.equal((await import('../src/route-blockout/town-light.js?off')).townLightEnabled,false);
    location.search='';
    const normal=await import('../src/route-blockout/town-floor.js?normal');
    assert.equal(normal.prepareTown(zone,true),null);
    assert.equal(normal.townFor(zone),undefined);
  }finally{location.search='?blockout=1';}
});
