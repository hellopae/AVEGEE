// PF6 (24 Dec): the causes of the stutter, so that they do not come back.
import test from 'node:test';
import assert from 'node:assert/strict';
import {drawMapAmbientOver,drawBiomeWeather} from '../src/map-ambient.js';

const gradient={addColorStop(){}};
const stub=()=>new Proxy({createRadialGradient:()=>gradient},{get:(t,k)=>k in t?t[k]:()=>{},set:()=>true});
const fakeDocument={documentElement:{},createElement:()=>({width:0,height:0,getContext:stub})};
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
  globalThis.document=fakeDocument;
  try{
  for(const zone of ['cyberhell','west'])for(const draw of [ctx=>drawMapAmbientOver(ctx,zone,5000,3840,2560,false),ctx=>drawBiomeWeather(ctx,zone,5000,3840,2560,false)]){
    const r=shapes();draw(r.ctx);
    // a splash is one ring and two droplets = 3 shapes; a lightning bolt is one polyline
    assert.ok(Math.max(0,...r.perPaint)<=3,`${zone}: ${Math.max(...r.perPaint)} shapes in one path`);
    assert.ok(r.perPaint.length+r.direct.fillRect>20,`${zone}: the weather is still drawn (${r.perPaint.length+r.direct.fillRect} shapes)`);
  }
  }finally{delete globalThis.document;}
});

// t3-one-body G6 failed at random: an idle reaper's pick that is off the floor is snapped to the nearest floor, sometimes past the home radius.
test('PF6/G6 an idle reaper never sets off for a point outside his home radius', async()=>{
  globalThis.Image=class{};
  const {createGame}=await import('../src/game.js'),{resetWalk}=await import('../src/walk.js?v=k1d'),{HOME_RADIUS}=await import('../src/crew-presence.js');
  resetWalk();const g=createGame();g.save=()=>true;g.onChange=()=>{};g.coin=99999;g.hire('kan');g.syncBlocks?.(true);
  const c=g.crewOf('kan');g.crew=[c];c.sayUntil=Date.now()+1e9;   // only the stroll draws random numbers now
  const real=Math.random;
  try{
    // x, y, pause: the left edge of Kan's stroll box, off the floor - snapped to a point 181 from his post (one pick in about 2500 in play)
    let n=0;Math.random=()=>[0,.68,.5][n++%3];
    let far=0;
    for(let i=0;i<60;i++){g.stepWorld(250);const end=c.path?.at(-1);if(end)far=Math.max(far,Math.hypot(end[0]-c.hx,end[1]-c.hy));}
    assert.ok(n>=6,'he did pick strolls: '+n);
    assert.ok(far<=HOME_RADIUS,`Kan set off for a point ${Math.round(far)} from his post`);
  }finally{Math.random=real;}
});
test('PF6 the tea room buttons that are plain Thai text are not looked up as i18n keys', async()=>{
  const {readFileSync}=await import('node:fs');
  assert.match(readFileSync(new URL('../src/ui.js',import.meta.url),'utf8'),/label\.includes\('\.'\) \? t\(label\) : label/);
});
