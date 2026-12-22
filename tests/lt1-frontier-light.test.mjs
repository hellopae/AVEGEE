import test from 'node:test';
import assert from 'node:assert/strict';
import {assertModuleRelease} from './helpers/release-imports.mjs';
import {courtyard} from '../src/route-blockout/courtyard.js';
import {baked} from '../src/route-blockout/courtyard-baked.js';
import {courtyardView} from '../src/route-blockout/courtyard-view.js';
import {courtyardLight,courtyardFires,firePower,lightActor} from '../src/route-blockout/courtyard-light.js';
import {syncFrontierLayers} from '../src/frontier-layers.js';

const fires=courtyardFires(baked);
const box={ox:0,oy:0,w:1672,h:941};
const at=(x,y)=>courtyardLight(baked).at(x/box.w,y/box.h);

test('LT1 each pair uses both BP3 foot anchors and independent flicker',()=>{
  const expected=['inner-west','inner-east','outer-west','outer-east'];
  for(const side of ['west','east'])for(const id of ['lamp','stair-fire','landing-fire','altar'])expected.push(side+'-'+id);
  assert.deepEqual(fires.map(f=>f.id).sort(),expected.sort());
  const phases=new Set();
  for(const f of fires){
    assert.deepEqual([f.x,f.y],courtyard.posts.find(p=>p.id===f.id).at);
    assert.ok(f.flame<f.y);
    const samples=Array.from({length:60},(_,i)=>firePower(f,50*i,false));
    assert.ok(samples.every(a=>a>0&&a<=1));
    assert.ok(Math.max(...samples)-Math.min(...samples)>.1);
    phases.add(samples.join());
    assert.equal(firePower(f,0,true),firePower(f,15432,true));
  }
  assert.equal(phases.size,fires.length);
});

test('LT1 light falls off with distance, switches at the nearest base and reaches both NPCs',()=>{
  assert.equal(at(836,475),null);
  assert.ok(at(250,499).weight>at(300,499).weight);
  assert.equal(at(1672*.43,941*.265).fire.id,'outer-west');
  assert.equal(at(1672*.575,941*.265).fire.id,'outer-east');
  assert.equal(at(820,172).fire.id,'inner-west');
  assert.equal(at(823,172).fire.id,'inner-east');
  assert.ok(at(821.5,172).direction<1e-10);
});

function context(){
  const calls=[];
  return {calls,canvas:{},save(){},restore(){},translate(){},scale(){},
    rotate(a){calls.push(['angle',a]);},
    createRadialGradient:()=>({addColorStop(){}}),
    fillRect(){calls.push([this.globalCompositeOperation,this.globalAlpha]);},
    drawImage(im,...args){calls.push([im.width,this.globalAlpha,...args]);}};
}

test('LT1 source-atop precedes shadow, which points away from the lamp',()=>{
  const c=context(),light=at(250,524);
  lightActor(c,250,524,64,light,1200,false);
  assert.deepEqual(c.calls.map(a=>a[0]),['source-atop','angle','destination-over']);
  assert.ok(Math.abs(c.calls[1][1]-Math.PI/4)<1e-8);
  assert.ok(c.calls[0][1]>0&&c.calls[0][1]<.3);
});

test('LT1 a lit actor stays isolated even without a mask, at both densities',t=>{
  const old=globalThis.document;
  t.after(()=>{if(old===undefined)delete globalThis.document;else globalThis.document=old;});
  globalThis.document={createElement:tag=>tag==='div'?{setAttribute(){},append(){},remove(){}}:
    {dataset:{},style:{},getContext:()=>({...context(),setTransform(){},clearRect(){}})}};
  const view=courtyardView({ok:false});
  for(const dpr of [1,2]){
    const layers=syncFrontierLayers({after(){}},dpr,null,true);
    layers.begin(900,700,dpr,dpr);
    const seen=[];
    const items=[false,true,false].map(lit=>{
      const paint=c=>seen.push(c);
      const draw=view.clip(.5,.5,60,paint,box,true,lit);
      return {paint:draw,isolated:draw!==paint,bounds:[250,200,410,380]};
    });
    layers.depth(items,{x:0,y:0,w:900,h:700});
    assert.equal(new Set(seen).size,3);
    layers.destroy();
  }
});

test('LT1 both fog passes and fire glows freeze on reduced motion',t=>{
  const old=globalThis.document;
  t.after(()=>{if(old===undefined)delete globalThis.document;else globalThis.document=old;});
  const full=()=>({...context(),setTransform(){},clearRect(){},createLinearGradient:()=>({addColorStop(){}}),beginPath(){},moveTo(){},lineTo(){},closePath(){},fill(){}});
  globalThis.document={createElement:()=>({getContext:full})};
  const light=courtyardLight(baked);
  for(const front of [false,true]){
    const frame=(time,reduced)=>{
      const c=full();
      light.draw(c,box,time,reduced,front);
      return c.calls;
    };
    const still=frame(0,true);
    assert.ok(still.some(([width])=>width===320));
    assert.equal(still.filter(([width])=>width===160).length,front?0:12);
    assert.deepEqual(still,frame(8350,true));
    assert.notDeepEqual(frame(0,false),frame(8350,false));
  }
});

test('LT1 the dusk opens one hole in the dusk per lamp plus the arch, and freezes on reduced motion',t=>{
  const old=globalThis.document;
  t.after(()=>{if(old===undefined)delete globalThis.document;else globalThis.document=old;});
  const made=[];
  globalThis.document={createElement:()=>{
    const ctx={...context(),setTransform(){},clearRect(){}};
    const canvas={width:0,height:0,getContext:()=>ctx,ctx};made.push(canvas);return canvas;
  }};
  const target=()=>Object.assign(context(),{createLinearGradient:()=>({addColorStop(){}}),beginPath(){},moveTo(){},lineTo(){},closePath(){},fill(){}});
  const frame=(time,reduced)=>{
    made.length=0;
    const c=target();
    courtyardLight(baked).draw(c,box,time,reduced);
    const dusk=made.find(m=>m.width===418);
    return {dusk,holes:dusk?dusk.ctx.calls.filter(([w])=>w===128):[],calls:c.calls};
  };
  const still=frame(0,true);
  assert.equal(still.holes.length,fires.length+1);
  assert.equal(still.calls[0][0],418,'dusk goes under mist and glow');
  assert.deepEqual(still.holes,frame(8350,true).holes);
  assert.notDeepEqual(frame(0,false).holes,frame(8350,false).holes);
});

test('LT1 the release import map covers the changed modules',()=>{
  for(const file of ['frontier-layers','route-blockout/courtyard-light','route-blockout/courtyard-view']){
    assertModuleRelease('src/'+file+'.js',undefined,'src/frontier.js');
  }
  assertModuleRelease('src/frontier.js',undefined,'src/ui.js');
});
