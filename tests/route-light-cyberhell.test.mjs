import test from 'node:test';
import assert from 'node:assert/strict';
import {routeLightProfile,routeLights,routeLighting} from '../src/route-blockout/route-light.js';
import {power} from '../src/route-blockout/town-light.js';
import {westCyberhell} from '../src/route-blockout/west-cyberhell.js';
import {baked} from '../src/route-blockout/west-cyberhell-baked.js';
import {getGraphicsMode,setGraphicsMode} from '../src/graphics-setting.js';
import {resetAfterGpuLoss} from '../src/gpu-budget.js';
import {assertModuleRelease} from './helpers/release-imports.mjs';

const id='west:cyberhell',preview='?blockout=1',masks={clip(){}};
const style=routeLightProfile(id,preview,masks);
const world={x:0,y:0,w:1672,h:941};
const pt=(x,y)=>[x/world.w,y/world.h];

test('LTB3 requires both the decoded B34 masks and the explicit lit preview',()=>{
  for(const query of ['','?blockout=true','?blockout=0','?light=1','?blockout=1&light=0'])
    assert.equal(routeLightProfile(id,query,masks),null);
  assert.equal(routeLightProfile(id,preview,undefined),null);
  assert.ok(style);
  assert.equal(routeLightProfile(id,'?light=1&blockout=1',masks),style);
  for(const path of ['dungeon-view','route-blockout/route-light'])
    assert.match(assertModuleRelease('src/'+path+'.js'),/-ltb3-/);
});

test('LTB3 paired pools match each painted tip, bowl and base including the 12 static cores',()=>{
  const all=routeLights(style,world);
  const posts=westCyberhell.posts.filter(p=>p.flame);
  assert.equal(posts.length,79);
  const phases=new Set();
  for(const {id,at:[x,base],flame,rings} of posts){
    const found=all.filter(f=>f.x===x&&f.base===base&&['fire','lamp'].includes(f.kind));
    assert.equal(found.length,1,id);
    const [f]=found;
    assert.equal(f.y,base-(flame+rings.at(-1)[0])/2,id);
    assert.ok(style.casts(f));
    assert.equal(power(f,0),1);
    const values=[310,850,1530].map(t=>power(f,t));
    assert.ok(Math.max(...values)>Math.min(...values),id);
    phases.add(values.join());
    const edge={x,y:base+f.r*.6,w:1,h:1};
    assert.ok(routeLights(style,edge).some(g=>g.x===x&&g.base===base),id);
  }
  assert.equal(phases.size,posts.length);
  assert.deepEqual(routeLights(style,{x:-200,y:-200,w:1,h:1}),[]);
  for(const f of all){
    assert.ok(style.colors[f.kind]&&style.strength[f.kind]>0&&style.opening[f.kind]>0,f.kind);
    if(['window','crystal','sky','lava','river'].includes(f.kind))assert.ok(!style.casts(f));
  }
  for(const [kind,x,y] of [['frost',175,132],['ice',1091,104],['gate',859,607],['crystal',904,758],
    ['lava',1338,697],['ice',1530,696]])assert.ok(all.some(f=>f.kind===kind&&f.x===x&&f.y===y));
});

test('LTB3 the full moving mist bounds clear every baked walk span',()=>{
  const {spans}=baked.windows[0];
  assert.ok(style.banks.length);
  for(const [x,y,w,h] of style.banks){
    const l=Math.floor(x-.7*w),r=Math.ceil(x+.7*w);
    for(let v=Math.floor(y-.65*h);v<=Math.ceil(y+.65*h);v++){
      const row=spans[v];
      for(let i=0;i<row.length;i+=2)
        assert.ok(row[i]>r||row[i+1]<=l,'bank '+[x,y]+' overlaps row '+v);
    }
  }
});

test('LTB3 freezes both maps and mist, resets after GPU loss and casts away from the nearest post',t=>{
  const old=globalThis.document,mode=getGraphicsMode();
  t.after(()=>{
    setGraphicsMode(mode);
    if(old)globalThis.document=old;else delete globalThis.document;
  });
  const fields=[];
  const canvas=()=>{
    const c=new Proxy({calls:[],globalCompositeOperation:'source-over',createRadialGradient:()=>({addColorStop(){}}),
      drawImage(im,...args){
        if(this.globalCompositeOperation==='copy')fields.push(im.getContext());
        this.calls.push([this.globalCompositeOperation,this.globalAlpha,...args]);},
      rotate(angle){this.angle=angle;}
    },{get:(o,k)=>k in o?o[k]:()=>{}});
    return c.canvas={getContext:()=>c};
  };
  globalThis.document={createElement:canvas};
  const hero=pt(860,651),cam={x:-1100,y:-1100,scale:2.2};
  const light=routeLighting(id,style,pt(200,190),.026);
  const c=canvas().getContext(),actors=[{kind:'nira',p:pt(820,662)},{kind:'guide',p:pt(914,675)},
    {enemy:{},p:pt(986,678)},{enemy:{},p:pt(1600,810)}];
  let shade,color;
  const layers={routeLight(a,b){shade=a.getContext();color=b.getContext();}};
  function render(time){
    c.calls=[];
    light.begin(cam,{width:1440,height:900},hero,actors,time);
    light.finish(c,layers,cam,time);
    return c.calls;
  }
  setGraphicsMode('high');
  const fog=render(0);
  assert.ok(fog.length);
  assert.deepEqual([shade.canvas.width,color.canvas.height],[180,113]);
  assert.equal(color.calls.filter(([op])=>op==='destination-out').length,4);
  const stamps=color.calls.slice();
  assert.deepEqual(render(0),fog);
  assert.deepEqual(color.calls,stamps);
  setGraphicsMode('performance');
  assert.equal(render(0).length*2,fog.length);
  assert.deepEqual(resetAfterGpuLoss().failed,[]);
  render(0);
  assert.deepEqual(color.calls,[...stamps,...stamps]);
  color.calls=[];
  render(850);
  assert.notDeepEqual(color.calls,stamps);
  cam.x+=3;
  render(866);
  const spill=fields[1],count=spill.calls.length;
  assert.ok(count>20);
  cam.x+=8;
  color.calls=[];
  render(882);
  assert.equal(spill.calls.length,count);
  assert.deepEqual(color.calls[0],['copy',1,-1,-2]);
  const opening=color.calls[1];
  hero[0]+=1/world.w;
  color.calls=[];
  render(890);
  assert.equal(spill.calls.length,count);
  assert.deepEqual(color.calls[0],['copy',1,-1,-2]);
  assert.notDeepEqual(color.calls[1],opening);
  cam.x+=20;
  render(898);
  assert.ok(spill.calls.length>count);
  const afterJump=spill.calls.length;
  assert.deepEqual(resetAfterGpuLoss().failed,[]);
  cam.x+=1;
  render(914);
  assert.ok(spill.calls.length>afterJump);
  // Moving the camera with reduced motion must produce the same frozen
  // stamps after a reset, even if the previous view was animated.
  cam.x+=4;
  color.calls=[];
  render(0);
  const frozen=color.calls.slice();
  assert.ok(frozen.length>20);
  assert.deepEqual(resetAfterGpuLoss().failed,[]);
  color.calls=[];
  render(0);
  assert.deepEqual(color.calls,frozen);
  for(const dx of [-5,5]){
    light.shadow(c,cam,pt(795+dx,659),65,false);
    assert.ok(Math.abs(c.angle-Math.atan2(5/.55,dx))<1e-10);
  }
});
