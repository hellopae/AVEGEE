import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {castShadow,frontBanks,power,townLighting,visibleLights} from '../src/route-blockout/town-light.js';
import {paved} from '../src/route-blockout/town-floor.js';
import {TOWN_PROP_SITES,TOWN_HOUSE_SITES,TOWN_STATION_SITES,TOWN_SIZE} from '../src/town-layout.js?v=k1d';
import {getGraphicsMode,setGraphicsMode} from '../src/graphics-setting.js';
import {resetAfterGpuLoss} from '../src/gpu-budget.js';

const world={x:0,y:0,...TOWN_SIZE};
const sources=(stations=[],view=world)=>visibleLights(view,stations,419/240,1112/512);
test('LT2: lamps follow layout feet, use the painted flame height and pulse independently',()=>{
  const lamps=sources();
  for(const p of TOWN_PROP_SITES.filter(p=>['lamp','torch'].includes(p.kind))){
    const f=lamps.find(f=>f.x===p.x&&f.base===p.y);
    assert.ok(f,p.id);
    assert.equal(f.y,p.y-p.w*(p.kind==='lamp'?1112/512:419/240)*(p.kind==='lamp'?.73:.85));
    assert.equal(power(f,0),1);
  }
  assert.notEqual(power(lamps[0],1300),power(lamps[1],1300));
  assert.notEqual(power(lamps[0],1300),power(lamps[0],1600));
  assert.deepEqual(sources([],{x:-800,y:-800,w:50,h:50}),[]);
  const edge=lamps[0];
  assert.ok(sources([],{x:edge.x+edge.r,y:edge.y,w:10,h:10}).some(f=>f.x===edge.x));
});

test('LT2: only completed fixtures emit, including the canteen slot, both gates and ice',()=>{
  const empty=sources(),slot=TOWN_HOUSE_SITES[3];
  const tower={...TOWN_STATION_SITES.tarang,k:'tarang'};
  const below=sources([{def:tower}],{x:tower.bx,y:tower.by+10,w:15,h:15});
  assert.ok(below.some(f=>f.base===tower.by&&f.y===tower.by-141));
  assert.equal(empty.filter(f=>f.beam).length,1);
  assert.ok(!empty.some(f=>f.base===slot.y));
  for(const [k,site] of Object.entries({...TOWN_STATION_SITES,canteen:{bx:slot.x,by:slot.y}})){
    const def={...site,k};
    assert.deepEqual(sources([{def,build:1}]),empty);
    const built=sources([{def,build:0}]);
    assert.ok(built.length>empty.length,k);
    assert.equal(built.filter(f=>f.beam).length,k==='sawan'?2:1);
    if(k==='lokan')assert.ok(built.some(f=>f.kind==='ice'&&f.base===site.by));
  }
  for(const kind of ['lava','river','ice','lamp','fire','gate'])assert.ok(empty.some(f=>f.kind===kind));
});

test('LT2: even the outer rolling puff bounds miss the projected walk floor',()=>{
  for(const [x,y,w,h] of frontBanks){
    // Two-layer drawFogBank extends at most .645w horizontally and .63h vertically.
    for(let u=Math.floor(x-.7*w);u<=Math.ceil(x+.7*w);u++)
      for(let v=Math.floor(y-.65*h);v<=Math.ceil(y+.65*h);v++)
        if(paved(u,v))assert.fail('fog crosses '+[u,v]);
  }
});

test('LT2: projected shadow points away from the nearest base, shortens at ties',()=>{
  let angle,length;
  const c={save(){},restore(){},translate(){},scale(x){length=x;},rotate(a){angle=a;}};
  const lights=[{x:0,base:0},{x:100,base:0}];
  const cast=(x,y)=>castShadow(c,lights,x,y,40,()=>{});
  cast(10,0);assert.equal(angle,0);
  const full=length;
  cast(95,0);assert.equal(angle,Math.PI);
  cast(50,0);assert.ok(length<full);
  cast(0,-15);assert.equal(angle,-Math.PI/2);
});

test('LT2: reduced motion freezes all layers, graphics mode thins fog, GPU reset rebuilds both surfaces',()=>{
  const old=globalThis.document,mode=getGraphicsMode();
  const log=[];
  function mock(){
    const canvas={width:1440,height:900,getContext:()=>ctx};
    const stack=[];
    const ctx=new Proxy({canvas,globalCompositeOperation:'source-over',globalAlpha:1,
      save(){stack.push([this.globalCompositeOperation,this.globalAlpha]);},
      restore(){[this.globalCompositeOperation,this.globalAlpha]=stack.pop();},
      getTransform:()=>({a:1,d:1,e:0,f:0}),
      createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}}),
      drawImage:(tile,...args)=>log.push([ctx.globalCompositeOperation,ctx.globalAlpha,tile,...args])
    },{get:(o,k)=>k in o?o[k]:()=>{}});
    return canvas;
  }
  globalThis.document={createElement:mock};
  try{
    const ctx=mock().getContext(),g={stations:[],player:{x:1862,y:1080}};
    function draw(t,reduced=true){
      log.length=0;
      townLighting(ctx,world,g,t,reduced).finish(40);
      return [...log];
    }
    setGraphicsMode('high');
    const a=draw(800);
    const cached=draw(3200);
    assert.deepEqual(a.filter(([, ,im])=>im.width!==96),cached);
    assert.ok(!cached.some(([, ,im])=>im.width===96));
    assert.notDeepEqual(a,draw(3200,false));
    const tile=(calls,op)=>calls.find(([mode, ,im])=>mode===op&&im.width===180)[2];
    const dusk=tile(a,'source-over');
    assert.deepEqual([dusk.width,dusk.height],[180,113]);
    setGraphicsMode('performance');
    const puffs=calls=>calls.filter(([, ,im])=>im.width===320).length;
    assert.ok(puffs(a)>0);
    assert.equal(puffs(draw(800))*2,puffs(a));
    assert.deepEqual(resetAfterGpuLoss().failed,[]);
    const b=draw(800);
    for(const op of ['source-over','screen'])assert.notEqual(tile(a,op),tile(b,op));
  }finally{
    setGraphicsMode(mode);
    if(old===undefined)delete globalThis.document;else globalThis.document=old;
  }
});

test('LT2: versioned aliases resolve to one copy of each changed module',()=>{
  const html=readFileSync('index.html','utf8');
  const {imports}=JSON.parse(html.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
  for(const file of ['scene','town-night-effects','route-blockout/town-light']){
    const path='./src/'+file+'.js';
    assert.match(imports[path],/lt2/);
    for(const [key,value] of Object.entries(imports))if(key.startsWith(path+'?'))assert.equal(value,imports[path]);
  }
});
