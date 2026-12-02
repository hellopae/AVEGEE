import test from 'node:test';
import assert from 'node:assert/strict';
import {drawFrontierAmbient} from '../src/frontier-ambient.js';
import {ROUTE_GEOMETRY} from '../src/route-geometry.js';
import {drawTownNightEffects} from '../src/town-night-effects.js';
import {setActiveTownZone} from '../src/zone-skin.js';
import {applyTownZoneLayout} from '../src/town-layout.js';

function recorder(){
 const calls=[];const values={canvas:{width:3840,height:2560},getTransform:()=>({a:1,d:1,e:0,f:0})};
 const ctx=new Proxy(values,{get:(o,k)=>k in o?o[k]:(...a)=>calls.push([k,...a]),set:(o,k,v)=>(o[k]=v,true)});
 return{ctx,calls};
}
test('border23 weather is mixed over the whole picture (E1) and stops under reduced motion',()=>{
 const ambient=ROUTE_GEOMETRY['asia:west'].ambient;
 assert.equal(ROUTE_GEOMETRY['west:cyberhell'].enabled,true);
 assert.equal(ambient.waterfallAnchors.length,4);assert.equal(ambient.waterfalls.length,0,'new material flow replaces hardcoded fall rectangles');assert.equal(ambient.flowUrl,'img/frontier-route/zone2-3-v5-flow.webp','E1: the flow field is traced on the v5 picture');
 assert.equal(ambient.leafArea,null);assert.equal(ambient.snowArea,null,'E1: no left/right halves any more');
 assert.ok(ambient.leafRegions.length>=3&&ambient.snowAreas.length>=3,'leaf groves and snow patches are authored on the picture');
 const spans=[...ambient.leafRegions.map(r=>r.area),...ambient.snowAreas];
 assert.ok(Math.min(...spans.map(a=>a[0]))<.05&&Math.max(...spans.map(a=>a[2]))>.95,'effects reach both edges of the picture');
 assert.ok(ambient.leafRegions.some(r=>r.area[2]>.3)&&ambient.snowAreas.some(a=>a[0]<.3),'a snow patch sits on the maple side and a leaf grove reaches the middle');
 const oldDoc=globalThis.document;globalThis.document={createElement:()=>({getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillRect(){}})})};
 try{
 const r=recorder();drawFrontierAmbient(r.ctx,{w:1672,h:941,time:1000,...ambient,mist:null,snowFog:false});   // mist (fog sprites) needs a real canvas; the flakes, leaves and torches do not
 const leaves=r.calls.filter(x=>x[0]==='rotate'),snow=r.calls.filter(x=>x[0]==='rect'&&x[3]<8);   // Q5: snow flakes are small square rects
 assert.ok(leaves.length>=20&&leaves.length<=40,'leaf budget stays inside the old ceiling');assert.ok(snow.length>=3*160,'Q5: snow is at least 3x the old 160-flake ceiling');
 assert.ok(r.calls.some(x=>x[0]==='drawImage'),'torch glow is drawn on the painted flames');
 const still=recorder();drawFrontierAmbient(still.ctx,{w:1672,h:941,time:1000,...ambient,mist:null,snowFog:false,reduced:true});
 assert.equal(still.calls.filter(x=>['arc','quadraticCurveTo','stroke','drawImage','rotate'].includes(x[0])).length,0,'reduced motion: no moving effect is drawn');
 const later=recorder();drawFrontierAmbient(later.ctx,{w:1672,h:941,time:3000,...ambient,mist:null,snowFog:false});
 assert.notDeepEqual(later.calls,r.calls);
 }finally{globalThis.document=oldDoc;}
});
test('frozen town keeps its existing snow sky and no longer sheds warm canopy leaves',()=>{
 const oldDoc=globalThis.document;
 globalThis.document={createElement:()=>({getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillRect(){}})})};
 try{
  applyTownZoneLayout('west');setActiveTownZone('west');const cold=recorder();drawTownNightEffects(cold.ctx,1000);
  assert.equal(cold.calls.filter(x=>x[0]==='bezierCurveTo').length,0,'no autumn leaves in snow-covered trees');
  assert.equal(cold.calls.filter(x=>x[0]==='arc').length,0,'no duplicate hardcoded east-plateau snow pass');
  applyTownZoneLayout('th');setActiveTownZone('th');const warm=recorder();drawTownNightEffects(warm.ctx,1000);
  assert.ok(warm.calls.some(x=>x[0]==='bezierCurveTo'),'original warm town keeps leaves');
  assert.ok(warm.calls.some(x=>x[0]==='arc'),'original ice plateau keeps snow');
 }finally{applyTownZoneLayout('th');setActiveTownZone('th');globalThis.document=oldDoc;}
});
