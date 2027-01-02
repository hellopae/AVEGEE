import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {nextMotion,nextWeapon,nextFormation,cancelMotion} from '../src/battle-frame.js';
import {arenaPending,preparePainting,placePainting} from '../src/battle-reveal.js';
import {prepareFighter,fighterPicture,releaseHeldPictures} from '../src/battle-bitmaps.js';

function mock(t,values) {
  for(const [key,value] of Object.entries(values)){
    const descriptor=Object.getOwnPropertyDescriptor(globalThis,key);
    Object.defineProperty(globalThis,key,{value,configurable:true});
    t.after(()=>descriptor?Object.defineProperty(globalThis,key,descriptor):delete globalThis[key]);
  }
}

test('Dash and blade update before pose lighting even when scheduled after the atlas', t=>{
  const raf=[],events=[];
  mock(t,{requestAnimationFrame:cb=>raf.push(cb)});
  nextFormation(t=>events.push(['light',t]));
  nextWeapon(t=>events.push(['blade',t]));
  cancelMotion(nextMotion(()=>events.push('stale')));
  nextMotion(t=>{events.push(['step',t]);nextFormation(t=>events.push(['new',t]));});
  assert.equal(raf.length,1);
  raf.shift()(42);
  assert.deepEqual(events,[['step',42],['blade',42],['light',42]]);
  assert.equal(raf.length,1);
  raf.shift()(58);
  assert.deepEqual(events.at(-1),['new',58]);
});

test('Only the latest background can mount and special crops stay in CSS',async t=>{
  const decoded={},mounted=[];
  mock(t,{fetch:async url=>({ok:true,blob:async()=>url}),
    createImageBitmap:src=>new Promise(resolve=>decoded[src]=resolve),
    document:{createElement:()=>({style:{},setAttribute(){},addEventListener(){},getContext:()=>({transferFromImageBitmap(){}})})}});
  const a=preparePainting('a.webp'),b=preparePainting('b.webp');
  await new Promise(r=>setImmediate(r));
  const closed=[];
  for(const url of ['b.webp','a.webp'])decoded[url]({width:800,height:500,close:()=>closed.push(url)});
  await Promise.all([a,b]);
  const world={style:{backgroundImage:'url("a.webp")'},prepend:node=>mounted.push(node),classList:{add(){}}};
  const stage={querySelector:()=>world};
  placePainting(stage);
  world.style.backgroundImage='url("b.webp")';world.style.backgroundSize='210% 210%';
  placePainting(stage);
  assert.equal(mounted.length,0);
  world.style.backgroundSize='';placePainting(stage);placePainting(stage);
  assert.equal(mounted.length,2);assert.equal(mounted[0],mounted[1]);
  assert.deepEqual(closed,['b.webp','a.webp']);
});

test('Shared foe preview is released with the battle and late work does not repopulate it',async t=>{
  let n=0,closed=0;
  mock(t,{document:{baseURI:'https://example.test/'},
    Image:class {set src(v){this.currentSrc=new URL(v,document.baseURI).href;this.complete=true;this.naturalWidth=1254;this.onload();}},
    fetch:async()=>({ok:true,blob:async()=>new Blob()}),
    createImageBitmap:async()=>({width:1254,height:1254,close(){closed++}}),
    OffscreenCanvas:class {constructor(w,h){assert.equal(w,448);assert.equal(h,448)}getContext(){return {drawImage(){n++;}}}async convertToBlob(){return new Blob();}}});
  const a=prepareFighter('a.webp');
  assert.equal(prepareFighter('a.webp'),a);await a;
  assert.equal(n,1);assert.match(fighterPicture('a.webp'),/srcset="blob:/);
  const late=prepareFighter('b.webp');
  releaseHeldPictures();await late;
  assert.equal(fighterPicture('a.webp'),'');assert.equal(fighterPicture('b.webp'),'');assert.equal(closed,1);
});

test('A standing picture with no idle atlas does not hold the arena cover open',()=>{
  const manifest=JSON.parse(readFileSync(new URL('../img/combat-animation-v1/manifest.json',import.meta.url))).sprites;
  assert.ok(manifest['foe:char-musashi-asia:attack']);
  assert.ok(!manifest['foe:char-musashi-asia:idle']);
  const stage={querySelector:()=>null,querySelectorAll:()=>[],classList:{contains:()=>true},
    dataset:{formation:'perspective',combatAtlasMounted:'true'}};
  assert.equal(arenaPending(stage),'');
});

test('Release URLs agree for every modified renderer and animation clock',()=>{
  const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
  const {imports}=JSON.parse(html.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
  for(const file of ['art','battle-frame','battle-bitmaps','battle-light','battle-reveal','battle-scale','combat-sprites',
    'dungeon-view','nira-rig-walk','nira-combat','scene-atmosphere','tree-sway','ui','yama-sword','yama-cast-fire']){
    const key='./src/'+file+'.js';
    if(file==='dungeon-view')assert.match(imports[key],/^[^?]+\?v=(?:(?!-fps).)*-wk2-fps/);
    assert.match(imports[key],/fps50(?:-fps51)?(?:-fps54)?(?:-fps55)?(?:-fx2)?(?:-fps57)?(?:-fps58)?$/,file);
    for(const [alias,value] of Object.entries(imports))if(alias.split('?')[0]===key)assert.equal(value,imports[key]);
  }
});
