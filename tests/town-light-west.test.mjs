import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

globalThis.location={search:'?blockout=1'};
globalThis.Image=class {};
const {prepareTown,townFor}=await import('../src/route-blockout/town-floor.js');
const {townLighting,visibleLights,power}=await import('../src/route-blockout/town-light.js');
const {westLight}=await import('../src/route-blockout/town-light-west.js');
const {TOWN_PROP_SITES,TOWN_HOUSE_SITES,TOWN_SIZE}=await import('../src/town-layout.js?v=k1d');
const {STATIONS,syncSceneZone}=await import('../src/data.js');
const {addZ3FogLayers}=await import('../src/zone3-fog.js');
const {getGraphicsMode,setGraphicsMode}=await import('../src/graphics-setting.js');
const {resetAfterGpuLoss}=await import('../src/gpu-budget.js');
await prepareTown('west',true);
syncSceneZone('west');
const world={x:0,y:0,...TOWN_SIZE};
const sources=(stations=[],view=world)=>visibleLights(view,stations,419/240,1112/512,'west');
const built=STATIONS.map(def=>({def}));
const near=(lights,kind,x,y)=>lights.some(f=>f.kind===kind&&Math.hypot(x-f.x,y-f.y)<1);

test('LTZ3: painted torches, lantern glass, braziers and mirrored house windows',()=>{
  const lights=sources();
  for(const p of TOWN_PROP_SITES){
    if(p.kind==='torch')assert.ok(near(lights,'fire',p.x,p.y-p.w*419/240*.85),p.id);
    if(p.kind==='lamp')assert.ok(near(lights,'lamp',p.x,p.y-p.w*1112/512*.68),p.id);
  }
  for(const x of [1751,1973])assert.ok(near(lights,'fire',x,957));
  assert.ok(near(lights,'lamp',2189,978));
  assert.ok(near(lights,'lamp',761,1168));
  TOWN_HOUSE_SITES.forEach(({x,y,w},i)=>{
    const group=lights.filter(f=>f.kind==='lamp'&&f.base===y&&Math.abs(f.x-x)<w/2);
    assert.equal(group.length,[2,2,2,0,2,2,2,2,2,2][i]);
  });
  for(const kind of ['fire','lamp']){
    const [a,b]=lights.filter(f=>f.kind===kind);
    assert.equal(power(a,0),1);
    assert.notEqual(power(a,1370),power(b,1370));
    assert.notEqual(power(a,1370),power(a,1560));
  }
});

test('LTZ3: construction, two gate directions, fitted and flipped station art',()=>{
  const empty=sources();
  assert.deepEqual(sources(built.map(({def})=>({def,build:1}))),empty);
  assert.deepEqual(empty.filter(f=>f.beam).map(f=>[f.x,f.y,f.beam]),[[1917,2398,-1]]);
  for(const {def} of built){
    const extra=sources([{def}]).filter(f=>!empty.some(b=>b.kind===f.kind&&b.x===f.x&&b.y===f.y));
    assert.equal(extra.length>0,def.k!=='ngiw',def.k);
    const moved=sources([{def:{...def,bx:def.bx+12,by:def.by-7}}]);
    for(const f of extra)assert.ok(near(moved,f.kind,f.x+12,f.y-7),def.k);
    if(def.k==='sawan')assert.ok(extra.some(f=>f.beam===1));
  }
  const all=sources(built);
  for(const [kind,x,y] of [['fire',558,463],['lamp',1449,1320],['fire',1547,391],
      ['fire',1636,391],['ice',3532,334],['gate',2538,284]])assert.ok(near(all,kind,x,y));
});

test('LTZ3: only nearby lights, including beam tails, water under each deck and selected panes',()=>{
  const sample=(x,y)=>sources(built,{x,y,w:2,h:2});
  assert.deepEqual(sample(-800,-800),[]);
  assert.ok(sample(1917,2210).some(f=>f.beam===-1));
  assert.ok(sample(2538,470).some(f=>f.beam===1));
  for(const [x,y] of [[2984,480],[932,710],[909,1068],[2477,1061],[3250,1630],[2046,1801]]){
    const local=sample(x,y);
    assert.ok(near(local,'river',x,y));
    assert.ok(local.every(f=>Math.abs(f.x-x)<=1.55*f.r+2));
  }
  assert.ok(near(sample(3711,874),'ice',3711,874));
  assert.ok(!sample(2426,530).some(f=>f.kind==='ice'));
  assert.ok(!sample(3289,620).some(f=>f.kind==='ice'));
});

test('LTZ3: the entire rolling fog envelope clears all paved cells',()=>{
  const {paved}=townFor('west');
  for(const [x,y,w,h] of westLight.fog){
    for(let u=Math.floor(x-.7*w);u<=Math.ceil(x+.7*w);u++)
      for(let v=Math.floor(y-.65*h);v<=Math.ceil(y+.65*h);v++)
        if(paved(u,v))assert.fail('west fog over floor at '+[u,v]);
  }
});

test('LTZ3: one sorted fog pass, static maps, nearest shadow, quality and GPU reset',()=>{
  const old=globalThis.document,mode=getGraphicsMode(),log=[];
  function canvas(){
    const cv={width:2880,height:1800,getContext:()=>ctx};
    const stack=[];
    const ctx=new Proxy({canvas:cv,globalCompositeOperation:'source-over',globalAlpha:1,
      save(){stack.push([this.globalCompositeOperation,this.globalAlpha]);},
      restore(){[this.globalCompositeOperation,this.globalAlpha]=stack.pop();},
      getTransform:()=>({a:2,d:2,e:0,f:0}),
      createRadialGradient:()=>({addColorStop(){}}),
      drawImage(tile){log.push([tile,this.globalCompositeOperation]);},
      rotate(a){this.angle=a;}
    },{get:(o,k)=>k in o?o[k]:()=>{}});
    return cv;
  }
  globalThis.document={createElement:canvas};
  try{
    setGraphicsMode('high');
    const ctx=canvas().getContext(),g={zone:'west',stations:built,player:{x:1720,y:1080}};
    function draw(t,reduced=true){
      log.length=0;
      const light=townLighting(ctx,world,g,t,reduced,null,null,{width:1440,height:900});
      light.shadow(1720,1080,40,()=>{});
      assert.equal(ctx.angle,0);
      light.finish(40);
      assert.ok(!log.some(([im])=>im.width===320));
      const maps=log.filter(([im])=>im.width===180);
      assert.deepEqual(maps.map(([im,op])=>[im.height,op]),[[113,'source-over'],[113,'screen']]);
      return {maps,stamps:log.filter(([im])=>im.width===96).length,fog:light.fog};
    }
    const a=draw(10);
    assert.ok(a.stamps>0);
    assert.equal(draw(5200).stamps,0);
    assert.ok(draw(5500,false).stamps>0);
    const fog=()=>{
      log.length=0;
      const count=addZ3FogLayers((depth,fn)=>{assert.ok(depth>0);fn();},ctx,world,3200,TOWN_SIZE,a.fog);
      assert.equal(count,westLight.fog.length);
      return log.filter(([im])=>im.width===320).length;
    };
    assert.equal(fog(),2*westLight.fog.length);
    setGraphicsMode('performance');
    assert.equal(fog(),westLight.fog.length);
    assert.deepEqual(resetAfterGpuLoss().failed,[]);
    const b=draw(10);
    for(const i of [0,1])assert.notEqual(a.maps[i][0],b.maps[i][0]);
    assert.equal(fog(),westLight.fog.length);
  }finally{
    setGraphicsMode(mode);
    if(old===undefined)delete globalThis.document;else globalThis.document=old;
  }
});

test('LTZ3: all aliases share the version and light=0 opts out',async()=>{
  const html=readFileSync('index.html','utf8');
  const {imports}=JSON.parse(html.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
  assert.match(imports['./src/town-map.js?v=l1'],/\?v=(?:stride8-)?(?:r52-)?[^-]+-[^-]+-ltz3-/);
  for(const file of ['scene','town-scenery','zone3-fog','route-blockout/town-light','route-blockout/town-light-west']){
    const path='./src/'+file+'.js';
    const shared=file==='scene'||file==='route-blockout/town-light';
    assert.match(imports[path],shared?/\?v=(?:stride8-)?(?:r52-)?[^-]+-[^-]+-ltz4-ltz3-/:/\?v=(?:stride8-)?(?:r52-)?[^-]+-[^-]+-ltz3-/);
    for(const k in imports)if(k.startsWith(path+'?'))assert.equal(imports[k],imports[path]);
  }
  const search=location.search;
  try{
    location.search='?blockout=1&light=0';
    assert.equal((await import('../src/route-blockout/town-light.js?disabled')).townLightEnabled,false);
    location.search='';
    const normal=await import('../src/route-blockout/town-floor.js?normal');
    assert.equal(normal.prepareTown('west',true),null);
    assert.equal(normal.townFor('west'),undefined);
  }finally{location.search=search;}
});
