import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadRouteScenery, routeSceneryProgress } from '../src/route-scenery.js';
import { ROOM_CUTOUT_BOUNDS } from '../src/room-cutout-bounds.js';
import { roomFloors } from '../src/route-blockout/rooms-baked.js';
import { bakeCutout } from '../src/cutout-stamp.js';
import { paintGlow } from '../src/battle-glow.js';

test('Zone 1 cutouts use source coordinates, with readback only on a size mismatch', t => {
  const keys = Object.values(roomFloors).flatMap(r => [...Object.keys(r.depth),r.front])
    .filter(s => s?.startsWith('img/rooms-wide/th-'));
  let reads = 0;
  const before = globalThis.document;
  t.after(() => { if(before) globalThis.document=before; else delete globalThis.document; });
  globalThis.document = {createElement:()=>({getContext:()=>({
    drawImage(){}, getImageData(){reads++;return {data:new Uint8Array(16)};}
  })})};
  assert.ok(keys.length>0);
  for(const key of keys){
    const [w,h,l,y,r,b] = ROOM_CUTOUT_BOUNDS[key];
    assert.ok(l>=0 && y>=0 && r<=w && b<=h && r>l && b>y);
    const stamp = bakeCutout({naturalWidth:w,naturalHeight:h},4,5,1,key);
    assert.deepEqual([stamp.left,stamp.top,stamp.canvas.width,stamp.canvas.height],[l+4,y+5,r-l,b-y]);
  }
  assert.equal(reads,0);
  bakeCutout({naturalWidth:2,naturalHeight:2},0,0,1,keys[0]);
  assert.equal(reads,1);
});

test('Route decode is bounded, shared and ordered even if later layers finish first', async t=>{
  const before = globalThis.Image;
  t.after(()=>{if(before)globalThis.Image=before;else delete globalThis.Image;});
  let active=0,peak=0,fail=true;
  globalThis.Image = class {
    async decode(){
      active++;peak=Math.max(peak,active);
      await new Promise(resolve=>setTimeout(resolve,this.src===0?10:1));
      active--;
      if(this.src===1 && fail)throw Error('retry');
    }
  };
  const tiles=Array.from({length:13},(_,src)=>({src,x:0,y:0,w:1,h:1,depth:1}));
  const scene={size:[1,1],tiles:tiles.slice(0,9),layers:tiles.slice(9)};
  await assert.rejects(loadRouteScenery(scene),/retry/);
  assert.equal(routeSceneryProgress(scene).ready,false);
  fail=false;
  const next=loadRouteScenery(scene);
  assert.equal(next,loadRouteScenery(scene));
  const result=await next;
  assert.ok(peak<tiles.length);
  assert.deepEqual([...result.terrain,...result.foreground].map(p=>p.image.src),tiles.map(p=>p.src));
  assert.deepEqual(routeSceneryProgress(scene),{ready:true,done:13,total:13});
});

test('Attack glow preserves unmatte colour, alpha and black transparency',()=>{
  for(const lift of [false,true]){
    const data=new Uint8ClampedArray([0,0,0,255,128,64,0,128]);
    const ctx={drawImage(){},getImageData(){return {data};},putImageData(){}};
    paintGlow({getContext:()=>ctx}, {},lift);
    assert.deepEqual([...data],[0,0,0,0,lift?255:128,lift?128:64,0,64]);
  }
});

test('All new and previously versioned scene modules resolve to the same current code',()=>{
  const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
  const {imports}=JSON.parse(html.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
  for(const file of ['ui','room','decoded-art','sun-shafts','dungeon-navigation','frontier','frontier-layers','nira-combat','cutout-stamp','room-cutout-bounds','battle-fx-tex','battle-glow',
    'minigames/training/sword-panel','minigames/stone-yard','minigames/drill-light',
    'route-scenery','dungeon-view','scene-atmosphere','scene-fluid-fx']){
    const urls=Object.entries(imports).filter(([key])=>key.split('?')[0]==='./src/'+file+'.js').map(([,url])=>url);
    assert.equal(new Set(urls).size,1,file);
    if(['dungeon-view','dungeon-navigation'].includes(file))assert.match(urls[0],/^[^?]+\?v=(?:(?!-fps).)*-wk2-fps/);
    assert.match(urls[0],['scene-atmosphere','scene-fluid-fx','ui','room','battle-fx-tex','battle-glow','nira-combat'].includes(file)?/fps47(?:-fps48)?(?:-fps49)?(?:-fps50)?(?:-fps51)?(?:-fps54)?(?:-fps55)?(?:-fx2)?(?:-fps57)?(?:-fps58)?$/:file==='minigames/stone-yard'?/fps46$/:/fps45(?:-fps49)?(?:-fps50)?(?:-fps51)?(?:-fps54)?(?:-fps55)?(?:-fx2)?(?:-fps57)?(?:-fps58)?$/,file);
  }
});

test('Border 3 wind masks can find a decoded bitmap by URL independently of its sway data', async t=>{
  const original={fetch:globalThis.fetch,createImageBitmap:globalThis.createImageBitmap};
  t.after(()=>{
    for(const [name,value] of Object.entries(original)){
      if(value===undefined)delete globalThis[name];else globalThis[name]=value;
    }
  });
  globalThis.fetch=async()=>({ok:true,blob:async()=>({})});
  globalThis.createImageBitmap=async()=>({width:10,height:10});
  const src='img/frontier-route/zone3-4-v3/tree-8-only.webp';
  const scene={size:[10,10],tiles:[],layers:[{src,sway:'leaf-data',x:0,y:0,w:10,h:10,depth:8}]};
  const art=await loadRouteScenery(scene);
  const piece=art.foreground.find(p=>p.tree && p.image.src.endsWith('/tree-8-only.webp'));
  assert.equal(piece.image.__treeSrc,'leaf-data.webp');
});
