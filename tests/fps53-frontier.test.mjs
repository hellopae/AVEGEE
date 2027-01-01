import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {assertModuleRelease} from './helpers/release-imports.mjs';
import {syncFrontierLayers,reusableRun,lampLayer,STILL_PAN} from '../src/frontier-layers.js';

/** A page of fake canvases; `webgl` says whether a WebGL context can be had. */
function page(t,webgl){
  const old=globalThis.document;
  t.after(()=>{if(old===undefined)delete globalThis.document;else globalThis.document=old;});
  const log={draws:0,uploads:0};
  let lost=false;
  const gl=new Proxy({
    getProgramParameter:()=>true,isContextLost:()=>lost,getExtension:()=>null,createTexture:()=>({}),
    texImage2D(){log.uploads++;},drawArrays(){log.draws++;},
  },{get:(o,k)=>k in o?o[k]:/^[A-Z]/.test(k)?0:()=>({})});
  const element=()=>{
    const ctx=new Proxy({measureText:()=>({width:10})},{get:(o,k)=>k in o?o[k]:()=>({addColorStop(){}}),set:(o,k,v)=>(o[k]=v,true)});
    return {width:300,height:150,hidden:false,dataset:{},style:{},
      getContext:type=>type==='webgl'?(webgl?gl:null):ctx,remove(){this.removed=true;}};
  };
  const host={children:[],setAttribute(){},append(c){this.children.push(c);c.parentElement=this;},remove(){}};
  globalThis.document={createElement:tag=>tag==='div'?host:element()};
  const layers=syncFrontierLayers({after(){}},2);
  const dusk=element(),spill=element();
  const kind=name=>host.children.filter(c=>c.dataset.frontierLayer===name);
  return {layers,host,log,dusk,spill,kind,lose(){lost=true;}};
}
const view={x:0,y:0,w:4000,h:3000};
const frame=(p,items,map=view)=>{
  p.layers.begin(900,700,2);
  p.layers.ground(map,'road',()=>{});
  p.layers.base();
  p.layers.depth(items,map);
  p.layers.weather();
  p.layers.present();
};

test('FPS53 the lit road shows no CSS blend mode: the lamp layer stands in for the screen canvas',t=>{
  const p=page(t,true);
  p.layers.begin(900,700,2);
  p.layers.routeLight(p.dusk,p.spill);
  frame(p,[{bounds:[10,10,60,60],still:{},paint(){}},{bounds:[100,100,200,200],paint(){}}]);
  assert.equal(p.spill.style.display,'none');
  const [lamp]=p.kind('lamp');
  assert.equal(lamp.style.zIndex,9999);
  assert.deepEqual([lamp.width,lamp.height],[p.spill.width*4,p.spill.height*4],'a small surface, never the screen size');
  assert.equal(p.log.draws,1);
  // The guard against the cost coming back: no page-level blend anywhere in the road's layers.
  const shown=p.host.children.filter(c=>!c.hidden&&c.style.display!=='none'&&c.style.mixBlendMode);
  assert.deepEqual(shown,[]);
  assert.doesNotMatch(readFileSync(new URL('../src/dungeon-view.css',import.meta.url),'utf8'),/mix-blend-mode/);
  assert.match(readFileSync(new URL('../src/dungeon-view.js',import.meta.url),'utf8'),/layers\?\.present\(\);/);
  p.layers.destroy();
  assert.equal(lamp.removed,true);
});

test('FPS53 without WebGL, or after the context is lost, the CSS screen blend comes back',t=>{
  const p=page(t,false);
  assert.equal(lampLayer(),null);
  p.layers.begin(900,700,2);
  p.layers.routeLight(p.dusk,p.spill);
  frame(p,[]);
  assert.equal(p.spill.style.mixBlendMode,'screen');
  assert.notEqual(p.spill.style.display,'none');
  assert.equal(p.kind('lamp').length,0);

  const q=page(t,true);
  q.layers.begin(900,700,2);
  q.layers.routeLight(q.dusk,q.spill);
  frame(q,[]);
  q.lose();frame(q,[]);
  assert.equal(q.spill.style.display,'');
  assert.equal(q.spill.style.mixBlendMode,'screen');
});

test('FPS53 the road copy under the lamps is made again only when the road or its scenery was repainted',t=>{
  const p=page(t,true);
  p.layers.begin(900,700,2);
  p.layers.routeLight(p.dusk,p.spill);
  frame(p,[]);
  const first=p.log.uploads;   // road, dusk, spill
  frame(p,[]);
  assert.equal(first,3);
  assert.equal(p.log.uploads-first,2,'only the two small light maps');
});

test('FPS53 a walking camera moves the scenery raster and does not paint it again',t=>{
  const p=page(t,false);
  const piece={};
  let paints=0;
  const at=dx=>[{bounds:[300+dx,200,420+dx,380],still:piece,variant:1,paint(){paints++;}}];
  frame(p,at(0));
  const canvas=p.kind('scenery')[0],first=canvas.style.transform;
  for(let step=1;step<=20;step++)frame(p,at(-step*3),{...view,x:-step*3});
  assert.equal(paints,1);
  assert.notEqual(canvas.style.transform,first);
  assert.equal(p.kind('scenery').length,1);
});

test('FPS53 a swaying tree has a raster of its own and repaints only when its pose changes',t=>{
  const p=page(t,false);
  const wall={},tree={};
  const painted=[];
  const items=beat=>[
    {bounds:[10,10,90,90],still:wall,variant:1,paint(){painted.push('wall');}},
    {bounds:[40,40,200,240],still:tree,live:true,variant:'1:'+beat,paint(){painted.push('tree');}},
  ];
  frame(p,items(0));frame(p,items(0));frame(p,items(1));
  assert.deepEqual(painted,['wall','tree','tree']);
  assert.equal(p.kind('scenery').length,2);
});

test('FPS53 a moved raster is kept only while it still holds exactly what is on screen',()=>{
  const a={},b={};
  const item=(still,x,variant=1)=>({still,variant,bounds:[x,100,x+100,200]});
  const cache={sig:[1],region:[-STILL_PAN,0,900+STILL_PAN,700],items:[item(a,100),item(b,950)]};
  const reuse=(run,dx)=>reusableRun(cache,[1],run,dx,0,900,700);
  assert.equal(reuse([item(a,60),item(b,910)],-40),true,'panned within the margin');
  assert.equal(reuse([item(a,60,.4),item(b,910)],-40),false,'a faded piece is another picture');
  assert.equal(reuse([item(a,100),item({},300)],0),false,'a new piece in view');
  assert.equal(reuse([item(b,950)],0),false,'a piece that left this run is still in view on the raster');
  assert.equal(reuse([item(b,830)],-120),false,'the margin is used up: part of it was never painted');
  const behind={...cache,items:[item(a,0),item(b,500)]};
  assert.equal(reusableRun(behind,[1],[item(b,380)],-120,0,900,700),true,'the piece left behind is off screen');
  assert.equal(reusableRun(cache,[2],[item(a,100)],0,0,900,700),false,'another scale or map');
});

test('FPS53 release aliases cover the changed road modules',()=>{
  for(const file of ['dungeon-view','frontier-layers'])assert.match(assertModuleRelease('src/'+file+'.js'),/-fps53/);
});
