import test from 'node:test';
import assert from 'node:assert/strict';
import {routeLightProfile,routeLights,routeLighting} from '../src/route-blockout/route-light.js';
import {power} from '../src/route-blockout/town-light.js';
import {junction} from '../src/route-blockout/th-asia.js';
import {patches} from '../src/route-blockout/asia-west-baked.js';
import {dungeonNavigation} from '../src/dungeon-view.js';
import {syncFrontierLayers} from '../src/frontier-layers.js';
import {getGraphicsMode,setGraphicsMode} from '../src/graphics-setting.js';
import {resetAfterGpuLoss} from '../src/gpu-budget.js';
import {assertModuleRelease} from './helpers/release-imports.mjs';

const routes=['th:asia','asia:west'];
const preview=id=>routeLightProfile(id,'?blockout=1');
const world={x:0,y:0,w:1672,h:941};

test('LTB requires an explicit preview on either border, never on the third',()=>{
  for(const id of routes){
    for(const query of ['','?blockout=0','?light=1','?blockout=1&light=0'])
      assert.equal(routeLightProfile(id,query),null);
    assert.ok(preview(id));
  }
  assert.ok(!preview('west:cyberhell'));
});

test('LTB fixtures follow the painted flame, preserve the toe pool at the viewport edge and flicker independently',()=>{
  const thai=routeLights(preview(routes[0]),world);
  for(const {at:[x,y],flame} of junction.posts.filter(p=>p.flame))
    assert.ok(thai.some(f=>f.kind==='fire'&&f.x===x&&f.y===y-flame&&f.base===y));
  const west=routeLights(preview(routes[1]),world);
  for(const [x,y,kind] of [[190,110,'gate'],[1311,181,'lamp'],[1263,400,'ember'],[1540,678,'frost']])
    assert.ok(west.some(f=>f.kind===kind&&f.x===x&&f.y===y));
  assert.ok(thai.some(f=>f.kind==='lava'));
  assert.ok(!west.some(f=>f.kind==='lava'));
  for(const id of routes){
    const style=preview(id);
    assert.deepEqual(routeLights(style,{x:-200,y:-200,w:10,h:10}),[]);
    const [a,b]=routeLights(style,world);
    assert.equal(power(a,0),1);
    assert.notEqual(power(a,829),power(b,829));
    const edge=routeLights(style,{x:a.x,y:a.base+a.r*.6,w:2,h:2});
    assert.ok(edge.some(f=>f.x===a.x&&f.base===a.base));
  }
});

test('LTB rolling fog stays off both preview floors, including the outermost puff at full swell',()=>{
  const {cells,cols}=dungeonNavigation(routes[0]);
  const {spans}=patches[0];
  const floors=[(x,y)=>cells[y*cols+x],(x,y)=>spans[y].filter(edge=>edge<=x).length%2];
  for(const [i,id] of routes.entries()){
    for(const [x,y,w,h] of preview(id).banks){
      for(let u=Math.floor(x-.7*w);u<=Math.ceil(x+.7*w);u++)
        for(let v=Math.floor(y-.65*h);v<=Math.ceil(y+.65*h);v++)
          if(floors[i](u,v))assert.fail(id+' mist at '+[x,y]+' reaches '+[u,v]);
    }
  }
});

test('LTB single and split canvases, stationary cache, cheaper fog, actor pools and GPU reset',t=>{
  const previous=globalThis.document,mode=getGraphicsMode();
  t.after(()=>{
    setGraphicsMode(mode);
    if(previous)globalThis.document=previous;else delete globalThis.document;
  });
  const canvas=()=>{
    const tile={width:1440,height:900,dataset:{},style:{},getContext:()=>ctx};
    const ctx=new Proxy({canvas:tile,calls:[],globalCompositeOperation:'source-over',createRadialGradient:()=>({addColorStop(){}}),
      drawImage(im,...args){this.calls.push([this.globalCompositeOperation,im.width,this.globalAlpha,...args]);}
    },{get:(o,k)=>k in o?o[k]:()=>{}});
    return tile;
  };
  const host={children:[],setAttribute(){},append(c){this.children.push(c);c.parentElement=this;}};
  globalThis.document={createElement:tag=>tag==='div'?host:canvas()};
  const layers=syncFrontierLayers({after(){}},2);
  layers.begin(1440,900,2);
  const ctx=layers.weather(),cam={x:0,y:0,scale:2.2},hero=[.13,.21];
  const id='asia:west',light=routeLighting(id,preview(id),hero,.026);
  const render=(time,split=true)=>{
    ctx.calls=[];
    light.begin(cam,ctx.canvas,hero,[{p:[.2,.25],enemy:{}},{p:[.95,.8],enemy:{}}],time);
    light.finish(ctx,split?layers:null,cam,time);
    return ctx.calls;
  };
  setGraphicsMode('high');
  const first=render(0);
  const [dusk,spill]=host.children.slice(-2);
  assert.deepEqual([dusk.width,dusk.height],[180,113]);
  assert.ok(dusk.style.zIndex<spill.style.zIndex&&spill.style.zIndex<ctx.canvas.style.zIndex);
  assert.equal(spill.style.mixBlendMode,'screen');
  const calls=spill.getContext().calls;
  assert.equal(calls.filter(([op])=>op==='destination-out').length,2);
  const count=calls.length;
  assert.deepEqual(render(0),first);
  assert.equal(calls.length,count);
  assert.equal(host.children.length,5);
  assert.ok(first.length>0);
  setGraphicsMode('performance');
  assert.equal(render(0).length*2,first.length);
  assert.deepEqual(resetAfterGpuLoss().failed,[]);
  render(0);
  assert.equal(calls.length,count*2);
  assert.deepEqual(render(330,false).slice(0,2).map(a=>a[0]),['source-over','screen']);
  assert.notDeepEqual(calls.slice(0,count),calls.slice(count*2));
});

test('LTB release aliases cover all changed lighting and frontier modules',()=>{
  for(const file of ['dungeon-view','frontier-ambient','frontier-layers','route-blockout/town-light','route-blockout/route-light'])
    assert.match(assertModuleRelease('src/'+file+'.js'),/-ltb/);
});
