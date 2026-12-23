import test from 'node:test';
import assert from 'node:assert/strict';
import { wideStationRoom } from '../src/room-art-assets.js';
import { makeRoom, walkSegmentInside } from '../src/room.js';
import { createGame } from '../src/game.js';
import { STATIONS } from '../src/data.js';
import { roomExit, nearRoomExit } from '../src/proximity.js';
import { onRoomFloor, polygonContains } from './helpers/room-floor.mjs';
import { openAreasOf } from '../src/room-open-areas.js';
// ZA9: this file pins the old zone 1 rooms, still reachable with ?blockout=0; the live ones are in in1/in2/rm/rr/za9 tests.
globalThis.location??={search:'?blockout=0'};

const config = wideStationRoom('th','tarang');
const floor = (x,y) => onRoomFloor(config.walk,[x,y]);
const exit = roomExit('tarang','th',config);
const lamps = [[.390,.541],[.463,.541],[.538,.541],[.611,.541],
  [.763,.637],[.870,.634],[.792,.732],[.906,.725]];

test('SL4 Thai prison keeps the cell pads, roster, guard, carpet and bottom gate connected', () => {
  const [{poly,holes}] = config.walk;
  assert.ok(poly.length <= 40);
  assert.equal(holes.length,8);
  const plaza = [.50,.70];
  const guard = config.guard ?? [config.crew[0]+.13, config.crew[1]];
  for (const p of [config.me, config.crew, guard, config.act, ...config.souls, [.83,.68], [exit.x,exit.y]]) {
    assert.ok(walkSegmentInside(...plaza,...p,floor), String(p));
  }
  for (const [x,y] of config.souls) {
    assert.ok(walkSegmentInside(x,y,exit.x,exit.y,floor));
    assert.ok(walkSegmentInside(x-.016,y-.025,exit.x-.016,exit.y-.025,floor));
  }
  for (const [i,[x,y]] of lamps.entries()) {
    assert.ok(polygonContains(holes[i],[x,y]));
    assert.equal(floor(x,y),false);
    assert.ok(floor(x,y-.018) && floor(x,y+.018));
    assert.equal(walkSegmentInside(x,y-.018,x,y+.018,floor),false);
  }
  for (const p of [[.5,.45],[.14,.63],[.7,.95]]) assert.equal(floor(...p),false);
  for (const zone of ['asia','west','cyberhell']) assert.equal(wideStationRoom(zone,'tarang').walk[0].holes,undefined);
});

test('SL4 cloud shadow follows the roof and terrace, including the carpet and stairs', () => {
  const [ring] = openAreasOf(config.image).cloud;
  for (const p of [[.5,.1],[.22,.16],[.5,.55],[.83,.68],[.5,.97]]) assert.ok(polygonContains(ring,p));
  for (const p of [[.13,.18],[.87,.22],[.75,.96],[.25,.95]]) assert.equal(polygonContains(ring,p),false);
});

test('SL4 room movement stops at a plinth, sorts Yama on both sides and keeps the soul name above the rail', async t => {
  const noop = () => {}, keys = {}, draws = [];
  let room;
  t.after(()=>room?.destroy());
  for (const [key,value] of Object.entries({
    Image:class {
      set src(url) {
        this.url=url;
        if (url.includes('/th-tarang-')) {
          this.naturalWidth=1713; this.naturalHeight=918; queueMicrotask(()=>this.onload?.());
        }
      }
    },
    matchMedia:()=>({matches:true}), requestAnimationFrame:()=>1, cancelAnimationFrame:noop,
    devicePixelRatio:1, addEventListener:(k,fn)=>{keys[k]=fn;}, removeEventListener:noop,
  })) {
    const original = Object.getOwnPropertyDescriptor(globalThis,key);
    Object.defineProperty(globalThis,key,{value,configurable:true});
    t.after(()=>original ? Object.defineProperty(globalThis,key,original) : delete globalThis[key]);
  }
  const ctx = new Proxy({
    drawImage:im=>draws.push(im.url), fillText:name=>draws.push(name),
    measureText:()=>({width:10}), createRadialGradient:()=>({addColorStop:noop}),
  },{get:(obj,k)=>obj[k] ?? noop});
  const cv = {getContext:()=>ctx, getBoundingClientRect:()=>({width:1194,height:639}),
    addEventListener:noop,removeEventListener:noop};
  const g=createGame();
  g.held.push({id:12,who:'ดวงที่หนึ่ง',sp:7});
  room=makeRoom(cv,g,STATIONS.find(d=>d.k==='tarang'),config,config.image,null);
  room.start();
  for (let i=0;i<3;i++) { await new Promise(resolve=>setImmediate(resolve)); room.tick(0); }
  const at=()=>room.pos().slice(0,2);
  function advance() {
    for (let i=0;i<30;i++) {
      draws.length=0; room.tick(100); assert.ok(floor(...at()),String(at()));
    }
  }
  function walk(point) {
    room.walkTo(...point); advance();
    assert.ok(Math.hypot(at()[0]-point[0],at()[1]-point[1])<.009, String(point));
  }
  function index(name) {
    const i=draws.findIndex(v=>v?.includes(name));
    assert.notEqual(i,-1,name); return i;
  }
  walk([.5,.70]); walk([.74,.61]); walk([.763,.61]);
  assert.ok(index('👑')<index('th-tarang-lamp-5'));
  keys.keydown({key:'ArrowDown',type:'keydown',target:{tagName:'BODY'},preventDefault:noop});
  advance();
  const stopped=at(); assert.ok(stopped[1]>.615 && stopped[1]<.627);
  advance(); assert.deepEqual(at(),stopped);
  keys.keyup({key:'ArrowDown',type:'keyup',target:{tagName:'BODY'},preventDefault:noop});
  walk([.74,.62]); walk([.74,.67]); walk([.763,.67]);
  assert.ok(index('th-tarang-lamp-5')<index('👑'));
  assert.ok(index('👑')<index('th-tarang-front-v2'));
  assert.ok(index('th-tarang-front-v2')<index('ดวงที่หนึ่ง'));
  walk([.83,.68]); walk(config.act); assert.ok(room.inReach());
  walk([.5,.7]); walk([exit.x,exit.y]); assert.ok(nearRoomExit(at(),exit));
});
