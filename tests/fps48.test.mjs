import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {orderRound} from '../src/battle-turns.js';
import {warmRig,decodedRig,releaseRig} from '../src/entry-rigs.js';

test('Turn order for tied sides, numbered and custom IDs stays lexicographic',()=>{
  const units=['prison-2','prison-10','prison-1',9,11,'boss-a','boss-บ'].map(id=>({id,side:'foe',speed:9}));
  units.push({id:'you',side:'ally',speed:9},{id:'helper',side:'ally',speed:10});
  const expected=[...units].sort((a,b)=>b.speed-a.speed||a.side.localeCompare(b.side)||String(a.id).localeCompare(String(b.id)));
  assert.deepEqual(orderRound(units).map(u=>u.id),expected.map(u=>u.id));
});

test('Late decode cannot replace another outfit or leave a bitmap alive after release',async t=>{
  const closed=[],loads=[];
  const mocks={
    fetch:async url=>({ok:true,blob:async()=>url}),
    createImageBitmap:async url=>{loads.push(url);return {url,close(){closed.push(url);}}}
  };
  for(const [key,value] of Object.entries(mocks)){
    const previous=Object.getOwnPropertyDescriptor(globalThis,key);
    Object.defineProperty(globalThis,key,{value,configurable:true});
    t.after(()=>{if(previous)Object.defineProperty(globalThis,key,previous);else delete globalThis[key]});
  }
  const old=warmRig('book','old.webp');
  const active=warmRig('book','new.webp');
  assert.equal(active,warmRig('book','new.webp'));
  await Promise.all([old,active]);
  assert.equal(decodedRig('book','old.webp'),null);
  assert.equal(decodedRig('book','new.webp').url,'new.webp');
  assert.deepEqual(closed,['old.webp']);
  releaseRig('book');
  releaseRig('book');
  assert.deepEqual(closed,['old.webp','new.webp']);
  assert.equal(loads.length,2);
});

test('Scene entry module aliases all load the same build',()=>{
  const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
  const {imports}=JSON.parse(html.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
  for(const name of ['ui','room','zone-rooms','entry-rigs','battle-turns','yama-animation','battle-light','scene-fluid-fx','sfx']){
    const urls=Object.entries(imports).filter(([key])=>key.split('?')[0]==='./src/'+name+'.js').map(([,url])=>url);
    assert.equal(new Set(urls).size,1,name);
    assert.match(urls[0],/-?fps48(?:-fps49)?(?:-fps50)?(?:-fps51)?(?:-fps54)?(?:-fps55)?(?:-fx2)?(?:-fps57)?(?:-fps58)?$/,name);
  }
});
