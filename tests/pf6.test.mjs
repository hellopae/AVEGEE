// PF6 (24 Dec): the causes of the stutter, so that they do not come back.
import test from 'node:test';
import assert from 'node:assert/strict';
import {drawMapAmbientOver,drawBiomeWeather} from '../src/map-ambient.js';

const gradient={addColorStop(){}};
const stub=()=>new Proxy({createRadialGradient:()=>gradient},{get:(t,k)=>k in t?t[k]:()=>{},set:()=>true});
globalThis.document={createElement:()=>({width:0,height:0,getContext:stub})};
/** Counts the separate shapes (subpaths) that each stroke() / fill() has to rasterise. */
function shapes(){
  let open=0; const perPaint=[],direct={fillRect:0};
  const ctx=new Proxy({canvas:{width:1920,height:1280},getTransform:()=>({a:.5,b:0,c:0,d:.5,e:0,f:0}),createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},{
    get:(t,k)=>{
      if(k in t)return t[k];
      if(k==='beginPath')return()=>{open=0;};
      if(k==='moveTo'||k==='rect')return()=>{open++;};
      if(k==='stroke'||k==='fill')return()=>{perPaint.push(open);};
      if(k==='fillRect')return()=>{direct.fillRect++;};
      return()=>{};
    },set:(t,k,v)=>(t[k]=v,true)});
  return {ctx,perPaint,direct};
}
// One path of hundreds of drops over the whole screen cost about 20 ms of GPU time a frame at Retina size (44-79 late frames of 145 in the towns of zones 3 and 4).
test('PF6 rain and snow: no stroke or fill holds the drops / flakes of the whole screen in one path',()=>{
  for(const zone of ['cyberhell','west'])for(const draw of [ctx=>drawMapAmbientOver(ctx,zone,5000,3840,2560,false),ctx=>drawBiomeWeather(ctx,zone,5000,3840,2560,false)]){
    const r=shapes();draw(r.ctx);
    // a splash is one ring and two droplets = 3 shapes; a lightning bolt is one polyline
    assert.ok(Math.max(0,...r.perPaint)<=3,`${zone}: ${Math.max(...r.perPaint)} shapes in one path`);
    assert.ok(r.perPaint.length+r.direct.fillRect>20,`${zone}: the weather is still drawn (${r.perPaint.length+r.direct.fillRect} shapes)`);
  }
});
