import test from 'node:test';
import assert from 'node:assert/strict';
import { wideStationRoom, LAN_LAYERS } from '../src/room-art-assets.js';
import { makeRoom, walkSegmentInside } from '../src/room.js';
import { roomExit, nearRoomExit } from '../src/proximity.js';
import { openAreasOf } from '../src/room-open-areas.js';
import { onRoomFloor, polygonContains } from './helpers/room-floor.mjs';
// ZA9: this file pins the old zone 1 rooms, still reachable with ?blockout=0; the live ones are in in1/in2/rm/rr/za9 tests.
globalThis.location??={search:'?blockout=0'};

const room = wideStationRoom('th','lan');
const [{poly,holes}] = room.walk;
const uv = (x,y) => [x/858,y/459];
const floor = (x,y) => onRoomFloor(room.walk,[x,y]);

test('SL5 courtyard connects the entrance, duty post, service, training, three pads, both stairs and exit', () => {
  assert.ok(poly.length <= 40);
  const exit = roomExit('lan','th',room);
  const center = [.5,.67];
  const route = (...points) => points.slice(1).forEach((p,i)=>{
    assert.ok(walkSegmentInside(...points[i],...p,floor),points[i]+' to '+p);
  });
  for (const p of [room.me,room.guard ?? room.crew,room.crew,room.act,room.training,...room.souls]) {
    route(center,p);
  }
  route(center,uv(210,259),uv(191,209),uv(132,160));
  route(center,uv(385,252),uv(389,200),uv(397,167));
  route(center,room.me,[exit.x,exit.y]);
  assert.ok(nearRoomExit([exit.x,exit.y],exit));
  for (const p of [[116,136],[390,146],[455,190],[198,390],[600,418],[678,201]]) {
    assert.equal(floor(...uv(...p)),false,String(p));
  }
  for (const zone of ['asia','west','cyberhell']) assert.equal(wideStationRoom(zone,'lan').walk[0].holes,undefined);
});

test('SL5 blocks each light, scaffold, crate, rack, post, lantern, stone and cliff tree at its base', () => {
  const points = [...[321,372,401,453,481,532].map(x=>[x,215]),
    ...[315,370,399,455,484,538].map(x=>[x,236]),
    [100,292],[147,340],[670,266],[589,281],[640,359],
    [644,287],[739,276],[649,310],[704,302],[675,332],[726,337],[772,325],[765,350]];
  assert.equal(holes.length,points.length);
  points.forEach(([x,y],i)=>{
    assert.ok(holes[i].every(p=>polygonContains(poly,p)),String(i));
    assert.ok(polygonContains(holes[i],uv(x,y)),String(i));
    assert.equal(floor(...uv(x,y)),false);
  });
  for (const [x,y1,y2] of [[149,313,362],[675,316,354],[370,225,249],[682,248,282]]) {
    assert.ok(floor(...uv(x,y1)) && floor(...uv(x,y2)));
    assert.equal(walkSegmentInside(...uv(x,y1),...uv(x,y2),floor),false);
  }
  assert.equal(LAN_LAYERS.length,14);
});

test('SL5 cloud shadow covers the crane and plaza within the rails',()=>{
  const [ring]=openAreasOf(room.image).cloud;
  for (const p of [[458,100],[389,190],[425,303],[691,327],[429,449]]) assert.ok(polygonContains(ring,uv(...p)));
  for (const p of [[57,114],[762,168],[224,425],[700,399]]) assert.equal(polygonContains(ring,uv(...p)),false);
});

test('SL5 actual renderer sorts both sides of props and paints labels after the rail', async t => {
  const noop = () => {}, draws = [], events = {};
  let api;
  t.after(()=>api?.destroy());
  for (const [key,value] of Object.entries({
    Image:class {
      set src(url) {
        this.url=url;
        if (url.includes('/th-lan-')) {
          this.naturalWidth=1715; this.naturalHeight=917; queueMicrotask(()=>this.onload?.());
        }
      }
    },
    matchMedia:()=>({matches:true}), requestAnimationFrame:()=>1, cancelAnimationFrame:noop,
    devicePixelRatio:1, addEventListener:(k,fn)=>{events[k]=fn;}, removeEventListener:noop,
  })) {
    const original=Object.getOwnPropertyDescriptor(globalThis,key);
    Object.defineProperty(globalThis,key,{value,configurable:true});
    t.after(()=>original ? Object.defineProperty(globalThis,key,original) : delete globalThis[key]);
  }
  const ctx=new Proxy({
    drawImage:im=>draws.push(im.url), fillText:name=>draws.push(name),
    measureText:()=>({width:10}), createRadialGradient:()=>({addColorStop:noop}),
  },{get:(obj,k)=>obj[k] ?? noop});
  const canvas={getContext:()=>ctx, getBoundingClientRect:()=>({width:1194,height:639}),
    addEventListener:noop,removeEventListener:noop};
  const game={zone:'th',items:[],held:[],sentences:[]};
  api=makeRoom(canvas,game,{k:'lan'},room,room.image,null);
  api.st={slots:[{soul:{id:1,who:'สาย',sp:7},intensity:1,progress:0,need:10}]};
  api.start();
  for (let i=0;i<3;i++) { await new Promise(resolve=>setImmediate(resolve)); api.tick(0); }
  function walk(x,y) {
    const p=uv(x,y);
    api.walkTo(...p);
    for (let i=0;i<30;i++) {
      draws.length=0; api.tick(100); assert.ok(floor(...api.pos()));
    }
    const [u,v]=api.pos();
    assert.ok(Math.hypot(u-p[0],v-p[1])<.009,String([x,y]));
  }
  function index(part) {
    const i=draws.findIndex(s=>s?.includes(part));
    assert.notEqual(i,-1,part);
    return i;
  }
  walk(429,330); walk(184,330); walk(154,323);
  assert.ok(index('👑')<index('th-lan-crates'));
  walk(185,330); walk(185,352); walk(149,362);
  assert.ok(index('th-lan-crates')<index('👑'));
  walk(185,346); walk(618,316); walk(675,318);
  assert.ok(index('👑')<index('th-lan-stone-e'));
  events.keydown({key:'ArrowDown',type:'keydown',target:{tagName:'BODY'},preventDefault:noop});
  api.tick(500);
  const stopped=api.pos().slice(0,2);
  assert.ok(floor(...stopped) && stopped[1]<324/459);
  api.tick(500);
  assert.deepEqual(api.pos().slice(0,2),stopped);
  walk(618,320); walk(618,373); walk(675,354);
  assert.ok(index('th-lan-stone-e')<index('👑'));
  assert.ok(index('👑')<index('th-lan-front-v2'));
  assert.ok(index('th-lan-front-v2')<index('สาย'));
  assert.ok(!draws.includes('จุดฝึก'));
});
