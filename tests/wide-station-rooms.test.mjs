import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { onRoomFloor } from './helpers/room-floor.mjs';
// ZA9: this file pins the old zone 1 rooms, still reachable with ?blockout=0; the live ones are in in1/in2/rm/rr/za9 tests.
globalThis.location??={search:'?blockout=0'};

// Exercise the real renderer and pointer/tick movement with a recording canvas.
// This does not substitute for a browser screenshot or a gameplay QA run.
const manifest = JSON.parse(readFileSync(new URL('../img/manifest.json', import.meta.url)));
globalThis.fetch = async () => ({ok:true, json:async () => manifest});
const keys = ['sala','krata','dab','ngiw','lan','sawan','krajok','tarang','lokan'];
const { wideStationRoom, WIDE_ROOM_ART } = await import('../src/room-art-assets.js');
function dimensions(src) {
  const b = readFileSync(new URL('../' + src, import.meta.url));
  assert.equal(b.toString('ascii', 0, 4), 'RIFF');
  assert.equal(b.toString('ascii', 8, 12), 'WEBP');
  for (let i = 12; i < b.length;) {
    const n = b.readUInt32LE(i + 4);
    if (b.toString('ascii', i, i + 4) === 'VP8 ') {
      assert.equal(b.subarray(i + 11, i + 14).toString('hex'), '9d012a');
      return [b.readUInt16LE(i + 14) & 0x3fff, b.readUInt16LE(i + 16) & 0x3fff];
    }
    // F3 local repairs use lossless WebP to preserve original pixels outside the patch.
    if (b.toString('ascii', i, i + 4) === 'VP8L') {
      assert.equal(b[i + 8], 0x2f);
      const bits = b.readUInt32LE(i + 9);
      return [(bits & 0x3fff) + 1, ((bits >>> 14) & 0x3fff) + 1];
    }
    i += 8 + n + (n % 2);
  }
  throw Error('Expected VP8/VP8L WebP: ' + src);
}
globalThis.Image = class {
  set src(v) {
    this._src = v;
    if (/img\/rooms-wide\//.test(v)) {
      [this.naturalWidth, this.naturalHeight] = dimensions(v);
      queueMicrotask(() => this.onload?.());
    }
  }
  get src() { return this._src; }
};
globalThis.devicePixelRatio = 1;
globalThis.addEventListener = () => {};
globalThis.removeEventListener = () => {};
globalThis.requestAnimationFrame = () => 1;
globalThis.cancelAnimationFrame = () => {};
const { ROOMS, STATIONS } = await import('../src/data.js');
const { makeRoom, walkSegmentInside } = await import('../src/room.js');
const { roomExit, nearRoomExit } = await import('../src/proximity.js');
const art = await import('../src/art.js');
await new Promise(resolve => setImmediate(resolve));
art.bindZone(() => 'asia');

async function fixture(key, zone) {
  const config = wideStationRoom(zone,key);
  const calls = [], paints = [], handlers = {};
  const context = new Proxy({
    createLinearGradient: () => ({addColorStop(){}}),
    createRadialGradient: () => ({addColorStop(){}}),
    drawImage(...args) { calls.push(args); paints.push(args[0].src); },
    fillText(text) { paints.push(text); },
    measureText: () => ({width:20}),
  }, {get:(o,k) => k in o ? o[k] : () => {}});
  // Actual desktop CSS frame at 1280x800: dialog width 1280-32;
  // round backing-store height exactly as room.js does.
  const canvas = {width:0,height:0,getContext:() => context,
    getBoundingClientRect:() => ({left:0,top:0,width:1248,height:1248*1025/1913}),
    addEventListener:(name,fn) => {handlers[name]=fn;}, removeEventListener:() => {}};
  const src = config.image;
  const room = makeRoom(canvas, {zone,items:[],held:[],sentences:[]},
    STATIONS.find(s => s.k===key), config, src, null);
  room.start(); await new Promise(resolve => setImmediate(resolve)); room.tick(0);
  return {config,canvas,calls,paints,room,handlers,src};
}

test('all 36 regional rooms draw their new background and allow service, training and exit travel', async () => {
  for (const zone of ['th','asia','west','cyberhell']) for (const key of keys) {
    const f = await fixture(key,zone), allowed=(x,y)=>onRoomFloor(f.config.walk,[x,y]);
    async function walkTo(target) {
      assert.ok(allowed(...target),`${zone}/${key}: floor destination`);
      const [cx,cy] = f.room.project(target);
      f.handlers.pointerdown({clientX:cx,clientY:cy});
      for(let n=0;n<1200 && Math.hypot(f.room.pos()[0]-target[0],f.room.pos()[1]-target[1])>.009;n++) {
        f.room.tick(16); assert.ok(allowed(...f.room.pos().slice(0,2)));
      }
      assert.ok(Math.hypot(f.room.pos()[0]-target[0],f.room.pos()[1]-target[1])<=.009,`${zone}/${key}: reaches ${target}`);
    }
    try {
      const draw=f.calls.findLast(a=>a.length===9 && a[0].src===f.src);
      assert.ok(draw,`${zone}/${key}: new room rendered`);
      const [,,,,,ox,oy,w,h]=draw;
      assert.ok(ox<=.5 && oy<=.5 && w>=f.canvas.width-.5 && h>=f.canvas.height-.5);
      if (zone === 'th' && ['krata','lan','tarang'].includes(key)) {
        await new Promise(resolve => setImmediate(resolve)); f.room.tick(0);
        const foreground = f.calls.at(-1);
        const [path, query] = foreground[0].src.split('?');
        assert.equal(path, `img/rooms-wide/th-${key}-front-v2.webp`);
        assert.match(query, /^v=[\w-]+$/);
        assert.deepEqual(foreground.slice(1), draw.slice(1), 'foreground follows the exact room transform');
      }
      const exit=roomExit(key,zone,f.config);
      assert.equal(nearRoomExit(f.room.pos(),exit),false);
      await walkTo([.5,.78]); await walkTo(f.config.act); assert.ok(f.room.inReach());
      await walkTo([.5,.78]);
      if(f.config.training) {
        await walkTo(f.config.training); assert.ok(f.room.inTrainingReach()); await walkTo([.5,.78]);
      }
      await walkTo([exit.x,exit.y]); assert.ok(nearRoomExit(f.room.pos(),exit));
      assert.equal(walkSegmentInside(.5,.94,.1,.94,allowed),false);
    } finally { f.room.destroy(); }
  }
});

test('CR2 Thai rooms snap prop clicks onto the floor and paint soul names above the front rail', async () => {
  for (const key of ['dab','krajok','sawan','lokan','sala','ngiw']) {
    const {config,room,paints} = await fixture(key,'th');
    try {
      await new Promise(resolve=>setImmediate(resolve));
      const art = WIDE_ROOM_ART.th[key];
      room.walkTo(...art.trainingProp);
      const target = room.pos().slice(2);
      assert.ok(onRoomFloor(config.walk,target),key);
      assert.ok(Math.hypot(target[0]-art.trainingProp[0],target[1]-art.trainingProp[1]) < .1,key);
      room.st = {slots:[{soul:{id:1,who:'สาย',sp:7},intensity:1,progress:0,need:10}]};
      paints.length = 0;
      room.tick(0);
      const revision = key === 'ngiw' ? 'fb5c7' : 'cr2';
      const front = paints.findIndex(path=>path?.includes(`th-${key}-front-v1.webp?v=${revision}-`));
      assert.ok(front>0 && paints.indexOf('สาย')>front,key);
    } finally { room.destroy(); }
  }
});

test('NG1 Yama stops at the thorn stump, can walk around it and changes depth across its base', async () => {
  const {room,paints} = await fixture('ngiw','th');
  try {
    await new Promise(resolve=>setImmediate(resolve));
    function move(x,y) {
      room.walkTo(x,y);
      for (let i=0;i<100 && room.pos()[2]!=null;i++) room.tick(50);
    }
    function checkDepth(behind) {
      paints.length=0;
      room.tick(0);
      // The fixture loads room art only. Yama draws the crown fallback.
      const hero=paints.indexOf('👑');
      const trunk=paints.findIndex(src=>src?.includes('th-ngiw-thorns-'));
      const front=paints.findIndex(src=>src?.includes('th-ngiw-front-'));
      assert.ok(hero>=0 && trunk>=0 && front>Math.max(hero,trunk),JSON.stringify(paints));
      assert.equal(hero<trunk,behind);
    }
    move(.5,.68);
    move(.68,.53);
    move(.79,.53);
    move(.79,.66);
    const [x,y]=room.pos();
    assert.ok(Math.abs(x-.79)<.008 && y>.56 && y<.58,String(room.pos()));
    checkDepth(true);
    move(.79,.53);
    move(.69,.53);
    move(.69,.68);
    move(.79,.68);
    move(.79,.63);
    assert.ok(Math.hypot(room.pos()[0]-.79,room.pos()[1]-.63)<.009);
    checkDepth(false);
  } finally { room.destroy(); }
});
