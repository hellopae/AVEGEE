import test from 'node:test';
import assert from 'node:assert/strict';
import {assertModuleRelease} from './helpers/release-imports.mjs';
import {baked} from '../src/route-blockout/courtyard-baked.js';
import {courtyardView} from '../src/route-blockout/courtyard-view.js';
import {courtyardDepth,courtyardFaces,courtyardTilt} from '../src/route-blockout/courtyard-depth.js';

test('PX1 leaves the centre on the legacy path and limits both axes',()=>{
  assert.equal(courtyardTilt({x:.5,y:.5}),null);
  for(const x of [0,1])for(const y of [0,1]){
    const {dx,dy}=courtyardTilt({x,y});
    assert.equal(dx,x?-.055:.055);
    assert.equal(dy,y?-.032:.032);
    assert.deepEqual(courtyardTilt({x:x?.82:.18,y:y?.77:.23}),{dx,dy});
  }
});

test('PX1 every projected cutout has one BP3 foot anchor and fits the fill band',()=>{
  const faces=courtyardFaces(baked),ids=new Set();
  for(const face of faces){
    assert.equal(face.depth,baked.layers.find(p=>p.id===face.id).depth);
    assert.equal(face.outline.length%2,0);
    for(const id of face.ids){
      assert.ok(baked.layers.some(p=>p.id===id),id);
      assert.ok(!ids.has(id),id);
      ids.add(id);
    }
    for(let i=1;i<face.outline.length;i+=2){
      const height=Math.abs(face.depth-face.outline[i]);
      assert.ok((height+152)*.055<24);
    }
  }
  for(const id of ['arch','shrine','north-west-wall','east-grove','southeast-post-0',
    'west-altar','east-parapet','south-2','west-lamp'])assert.ok(ids.has(id),id);
});

test('PX1 shears the BP3 mask about its actual base, keeping sprite coordinates unchanged',()=>{
  const view=courtyardView({ok:true,el:{}});
  const box={ox:-131,oy:-47,w:3344,h:1882};
  const dx=.055,dy=-.032,feet=new Map([['shrine',332]]);
  const events=[];
  const paint=view.clip(286/1672,287/941,128,()=>events.push('hero'),box,true,false,{feet,dx,dy});
  paint({save(){},restore(){},drawImage(){},transform(...m){events.push(m);}});
  assert.equal(events[0],'hero');
  const [a,b,c,d,e,f]=events[1];
  const y=box.oy+332*2;
  assert.equal(a,1);
  assert.equal(b,0);
  assert.ok(Math.abs(c*y+e)<1e-8&&Math.abs(d*y+f-y)<1e-8);
  assert.ok(Math.abs(c*(y-200)+e-dx*200)<1e-8);
  assert.ok(Math.abs(d*(y-200)+f-(y-200+dy*200))<1e-8);
});

test('PX1 waits for fill and angle, then falls back once if WebGL is unavailable',t=>{
  const old=globalThis.document;
  t.after(()=>{if(old===undefined)delete globalThis.document;else globalThis.document=old;});
  const fill={ok:false},away={x:.15,y:.5};
  let calls=0;
  globalThis.document={createElement:()=>({getContext(name){calls++;assert.equal(name,'webgl');return null;}})};
  const depth=courtyardDepth(baked,()=>fill);
  assert.equal(depth.project(away),null);
  fill.ok=true;
  assert.equal(depth.project({x:.5,y:.5}),null);
  assert.equal(calls,0);
  assert.equal(depth.project(away),null);
  assert.equal(depth.project(away),null);
  assert.equal(calls,1);
  depth.destroy();
});

test('PX1 release map resolves all projection modules',()=>{
  for(const file of ['frontier-layers','route-blockout/courtyard-depth',
    'route-blockout/courtyard-view','route-blockout/courtyard-light']){
    assert.match(assertModuleRelease('src/'+file+'.js',undefined,'src/frontier.js'),/px1/);
  }
  assert.match(assertModuleRelease('src/route-blockout/layout.js',undefined,'src/route-blockout/courtyard-view.js'),/px1/);
  assert.match(assertModuleRelease('src/frontier.js',undefined,'src/ui.js'),/px1/);
});

test('PX1 projected hero cover keeps the BP3 hysteresis and transition',async()=>{
  const {heroSilhouette}=await import('../src/route-blockout/layout.js');
  const fade=heroSilhouette({heroCover:[],walkMask:{cols:1672,rows:941}});
  const at=[.5,.5];
  assert.equal(fade(at,0,149),0);
  assert.equal(fade(at,50,149),0);
  const enter=fade(at,100,150);
  assert.ok(enter>0);
  const held=fade(at,150,128);
  assert.ok(held>enter);
  assert.ok(fade(at,200,127)<held);
  assert.equal(fade(at,250),0);
});
