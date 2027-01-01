import test from 'node:test';
import assert from 'node:assert/strict';
import {syncFrontierLayers,frontierSpriteBounds} from '../src/frontier-layers.js';
import {compareSceneryDepth} from '../src/route-scenery.js';
import {resetAfterGpuLoss} from '../src/gpu-budget.js';

function fixture(t,dpr=2) {
  const original=globalThis.document;
  t.after(()=>{if(original===undefined)delete globalThis.document;else globalThis.document=original;});
  globalThis.document={createElement(tag) {
    if(tag==='div')return {children:[],append(c){this.children.push(c);},setAttribute(){},remove(){this.removed=true;}};
    const canvas={dataset:{},style:{},getContext:()=>ctx};
    const ctx={canvas,clears:0,clearRect(){this.clears++;},setTransform(...transform){this.transform=transform;},
      save(){},restore(){},measureText:()=>({width:80})};
    return canvas;
  }};
  const input={after(host){this.host=host;}};
  const layers=syncFrontierLayers(input,dpr);
  return {input,layers,host:input.host};
}

test('PF3: DPR 1 and below allocate no visual layers; switching back from DPR 2 removes them',t=>{
  const {input,layers}=fixture(t,1);
  assert.equal(layers,null);
  assert.equal(syncFrontierLayers(input,.75),null);
  assert.equal(input.host,undefined);
  const retina=syncFrontierLayers(input,2);
  const host=input.host;
  assert.equal(host.children.length,3);
  assert.equal(syncFrontierLayers(input,1.5,retina),retina);
  assert.equal(syncFrontierLayers(input,1,retina),null);
  assert.equal(host.removed,true);
});

test('PF3: nearby moving sprites share a raster only at matching density and depth order',t=>{
  const {layers,host}=fixture(t);
  const map={x:0,y:0,w:1600,h:900},paints=[];
  const item=(name,x,fields={})=>({bounds:[x,250,x+100,350],paint:()=>paints.push(name),...fields});
  layers.begin(1600,900,2);
  layers.depth([item('yama',100),item('nira',130),item('tree',150,{soft:true}),item('rail',160,{still:{}}),item('enemy',150),item('far',1000)],map);
  assert.deepEqual(paints,['yama','nira','tree','rail','enemy','far']);
  const visible=host.children.slice(3);
  assert.deepEqual(visible.map(c=>c.dataset.frontierLayer),['sprite','sprite','scenery','sprite','sprite']);
  assert.equal(visible[0].width/parseFloat(visible[0].style.width),2);
  assert.equal(visible[1].width/parseFloat(visible[1].style.width),1.5);
  assert.ok(visible[0].width<300,'the nearby pair uses one bounded surface');
});

test('PF3: static runs retain their raster at 1.5× while bounded characters redraw at device DPR',t=>{
  const {layers,host}=fixture(t);
  const map={x:0,y:0,w:3180,h:1788};
  const paintCounts={rail:0,yama:0,nira:0};
  const rail={bounds:[450,300,650,600],still:{},paint:()=>paintCounts.rail++};
  const yama={bounds:frontierSpriteBounds(525,505,90),paint:()=>paintCounts.yama++};
  const nira={bounds:frontierSpriteBounds(680,585,80),paint:()=>paintCounts.nira++};
  layers.begin(1600,900,2);
  layers.depth([yama,rail,nira],map);
  layers.depth([yama,rail,nira],map);
  const scenery=host.children.find(c=>c.dataset.frontierLayer==='scenery');
  const sprites=host.children.filter(c=>c.dataset.frontierLayer==='sprite');
  assert.deepEqual(paintCounts,{rail:1,yama:2,nira:2});
  assert.equal(scenery.width/parseFloat(scenery.style.width),1.5);
  for(const sprite of sprites){
    assert.equal(sprite.width/parseFloat(sprite.style.width),2);
    assert.equal(sprite.getContext().transform[0],2);
    assert.ok(sprite.width<500&&sprite.height<400);
  }
  assert.ok(sprites[0].style.zIndex<scenery.style.zIndex&&scenery.style.zIndex<sprites[1].style.zIndex);
  const weather=layers.weather().canvas;
  assert.deepEqual([weather.width,weather.height],[1600,900]);
  assert.ok(weather.style.zIndex>sprites[1].style.zIndex);

  layers.depth([yama,rail,nira],{...map,x:-1});
  assert.equal(paintCounts.rail,1,'FPS53: a small pan only moves the scenery raster');
  layers.depth([yama,rail,nira],{...map,x:-1,w:3500});
  assert.equal(paintCounts.rail,2,'zoom invalidates the scenery raster');
  layers.begin(1590,880,2);
  rail.bounds=[450,300,650,950];
  layers.depth([yama,rail,nira],{...map,x:-1,w:3500});
  assert.equal(paintCounts.rail,3,'an unpainted part coming into view invalidates the scenery raster');
  resetAfterGpuLoss();layers.begin(1590,880,2);
  layers.depth([yama,rail,nira],{...map,x:-1,w:3500});
  assert.equal(paintCounts.rail,4,'GPU reset invalidates the scenery raster');
  layers.destroy();assert.equal(host.removed,true);
});

test('PF3: a depth strip covers the actor at equal depth and falls behind when the actor crosses its base',t=>{
  const {layers,host}=fixture(t);
  const order=(a,b)=>compareSceneryDepth(a.y,b.y,!!a.still,!!b.still);
  const map={x:0,y:0,w:2000,h:1125},bounds=[270,310,350,390];
  const rail={bounds,y:.5,still:{},paint:()=>{}},yama={bounds,y:.5,paint:()=>{}};
  layers.begin(1600,900,2,2);
  layers.depth([rail,yama].sort(order),map);
  const [sprite,scenery]=host.children.slice(3);
  assert.ok(sprite.style.zIndex<scenery.style.zIndex);
  assert.equal(scenery.getContext().transform[0],.75,'courtyard drawing units are backing pixels');
  assert.equal(sprite.getContext().transform[0],1);
  yama.y=.51;
  layers.depth([rail,yama].sort(order),map);
  assert.ok(sprite.style.zIndex>scenery.style.zIndex);
  layers.depth([rail],map);
  assert.equal(sprite.hidden,true,'a removed sprite leaves no stale pixels');
});

test('PF3: buffered ground translates without a new raster until the pan exceeds its margin',t=>{
  const {layers,host}=fixture(t);
  const map={x:0,y:0,w:2300,h:1400};
  let paints=0;
  const source={},paint=()=>paints++;
  layers.begin(1600,900,2);
  layers.ground(map,source,paint);
  const ground=host.children[0],original=ground.style.transform;
  layers.ground({...map,x:-50},source,paint);
  assert.equal(paints,1);
  assert.notEqual(ground.style.transform,original);
  layers.ground({...map,x:-105},source,paint);
  assert.equal(paints,2);
});
