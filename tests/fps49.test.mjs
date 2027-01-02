import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildFrontierGrid,createFrontierNavigation,prepareFrontierNavigation} from '../src/dungeon-navigation.js';
import {prepareTownSamples,townSample} from '../src/town-startup.js';

function mock(t,values) {
  for(const [k,value] of Object.entries(values)){
    const previous=Object.getOwnPropertyDescriptor(globalThis,k);
    Object.defineProperty(globalThis,k,{value,configurable:true});
    t.after(()=>previous?Object.defineProperty(globalThis,k,previous):delete globalThis[k]);
  }
}

test('Background navigation keeps branch distances, bank clearance and path order, including local fallback',async t=>{
  let stopped=0,fail=false;
  mock(t,{Worker:class {
    postMessage({mask,corridor,footprint}){
      if(fail)return this.onerror(new Error('worker unavailable'));
      const grid=buildFrontierGrid(mask,corridor,footprint);
      this.onmessage({data:structuredClone(grid,{transfer:Object.values(grid).map(a=>a.buffer)})});
    }
    terminate(){stopped++;}
  }});
  const mask={cols:10,rows:9,runs:[0,14,2,8,2,8,2,54]};
  const line=[[.15,.15],[.15,.75],[.85,.75],[.85,.15]];
  const expected=createFrontierNavigation(mask,line,1);
  for(fail of [false,true]){
    const nav=await prepareFrontierNavigation(mask,line,1);
    assert.deepEqual(nav.cells,expected.cells);
    assert.deepEqual(nav.cellProgress,expected.cellProgress);
    assert.equal(nav.walkable([.45,.25]),false);
    assert.equal(nav.walkable(line.at(-1),.2),false);
    const route=nav.path(line[0],line.at(-1));
    assert.ok(route.length>1);
    assert.deepEqual(route,expected.path(line[0],line.at(-1)));
  }
  assert.equal(stopped,2);
});

test('Town readback keeps exact collision and contact samples and closes the source bitmap',async t=>{
  let closed=0;
  mock(t,{
    OffscreenCanvas:class {
      constructor(w,h){this.width=w;this.height=h;}
      getContext(){return {drawImage:(im,x,y,w,h)=>{this.sample=[im.width,im.height,w,h];}};}
    },
    fetch:async()=>({ok:true,blob:async()=>({})}),
    createImageBitmap:async()=>({width:1200,height:800,close(){closed++;}})
  });
  const im={naturalWidth:1200,naturalHeight:800,src:'img/map-v5/st-lan-asia.webp'};
  assert.equal(prepareTownSamples('img/hero-yama.webp',im),undefined);
  await prepareTownSamples(im.src,im);
  for(const n of [72,96])assert.deepEqual(townSample(im,n).sample,[1200,800,n,n]);
  assert.deepEqual(townSample(im,192).sample,[1200,800,192,128]);
  const changed={...im,naturalWidth:800};
  await prepareTownSamples(im.src,changed);
  assert.equal(townSample(changed,72),changed);
  assert.equal(closed,2);
});

test('Large Mac maps start at CSS density in Performance and retain manual and High choices',async t=>{
  mock(t,{navigator:{platform:'MacIntel'},location:{protocol:'http:',search:''},innerWidth:1440,innerHeight:900});
  const gfx=await import('../src/graphics-setting.js?fps49-test');
  gfx.setGraphicsMode('performance');
  assert.equal(gfx.mapFrameDpr({},0,1.5),1);
  gfx.setGraphicsMode('high');
  assert.equal(gfx.mapFrameDpr({},0,2),2);
  location.search='?mapdpr=1.4';
  const explicit=await import('../src/graphics-setting.js?fps49-manual');
  explicit.setGraphicsMode('performance');
  assert.equal(explicit.mapFrameDpr({},0,explicit.mapDprCap()),1.4);
});

test('All release aliases resolve to a single current renderer',()=>{
  const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
  const {imports}=JSON.parse(html.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
  for(const file of ['battle-fx-tex','route-scenery','sun-shafts','tree-sway','town-startup','town-lighting','town-shade','graphics-setting','scene','art','preload','frontier',
    'dungeon-view','dungeon-navigation','route-blockout/asia-west-view','route-blockout/west-cyberhell-view',
    'battle-light','battle-bitmaps','combat-sprites','battle-fx','room','zone-rooms','scene-fluid-fx','ui']){
    const key='./src/'+file+'.js';
    if(['dungeon-view','dungeon-navigation','route-blockout/asia-west-view','route-blockout/west-cyberhell-view'].includes(file))assert.match(imports[key],/^[^?]+\?v=(?:(?!-fps).)*-wk2-fps/);
    assert.match(imports[key],/-fps49(?:-fps50)?(?:-fps51)?(?:-fps54)?(?:-fps55)?(?:-fx2)?(?:-fps57)?(?:-fps58)?$/,file);
    for(const [alias,value] of Object.entries(imports))if(alias.split('?')[0]===key)assert.equal(value,imports[key]);
  }
});

test('Battle repaint shares one decoded pose, without adopting a late copy from a closed fight', async t=>{
  const {heldPicture,warmHeldPicture,releaseHeldPictures}=await import('../src/battle-bitmaps.js');
  const jobs=[],closed=[];
  mock(t,{
    fetch:async()=>({ok:true,blob:async()=>({})}),
    createImageBitmap:()=>new Promise(resolve=>jobs.push(resolve))
  });
  t.after(releaseHeldPictures);
  const img={src:'img/test.webp',complete:true,naturalWidth:512};
  const first=warmHeldPicture(img);
  assert.equal(warmHeldPicture({...img}),first);
  await new Promise(setImmediate);
  releaseHeldPictures();
  const active=warmHeldPicture({...img});
  await new Promise(setImmediate);
  assert.equal(jobs.length,2);
  jobs[0]({close:()=>closed.push('old')});
  await first;
  assert.equal(heldPicture(img),img);
  const next={close:()=>closed.push('new')};
  jobs[1](next);
  await active;
  assert.equal(heldPicture({...img}),next);
  assert.deepEqual(closed,['old']);
  releaseHeldPictures();
  assert.deepEqual(closed,['old','new']);
});

test('A flipbook without a TEX row keeps subsequent procedural effects on the worker',async t=>{
  const posted=[];
  mock(t,{
    document:{baseURI:'http://localhost/'},location:{protocol:'http:'},
    Image:class {},OffscreenCanvas:class {},createImageBitmap:async()=>({}),
    Worker:class {
      postMessage(data){
        posted.push(data);
        queueMicrotask(()=>this.onmessage({data:{key:data.key,result:{close(){}}}}));
      }
      terminate(){}
    },
    setTimeout:()=>0,clearTimeout:()=>{}
  });
  const fx=await import('../src/battle-fx-tex.js?worker-regression');
  fx.preloadTex(['fx-tn-lotus']);
  fx.warmProcedural('fx-fire2-puff-warm');
  await Promise.resolve();
  assert.deepEqual(posted.map(o=>o.key),['fx-tn-lotus','fx-fire2-puff-warm']);
  assert.equal(posted[0].decodeOnly,true);
  assert.equal(posted[0].unmatte,false);
});

test('Sun shafts yield to the renderer and remain pixel-identical to immediate baking',async t=>{
  const frames=[],images=[];
  mock(t,{requestAnimationFrame:fn=>frames.push(fn),document:{createElement:()=>({getContext:()=>({
    createImageData:(w,h)=>({data:new Uint8ClampedArray(4*w*h)}),
    putImageData:im=>images.push(im.data)
  })})}});
  const warm=await import('../src/sun-shafts.js?sliced');
  const cold=await import('../src/sun-shafts.js?immediate');
  warm.warmSunShafts();
  frames.shift()();
  assert.equal(images.length,0);
  while(frames.length)frames.shift()();
  const ctx={save(){},restore(){},drawImage(){}};
  cold.drawAsiaSunRays(ctx,{x:0,y:0,w:300,h:200},0);
  assert.equal(images.length,2);
  assert.deepEqual(images[0],images[1]);
});
