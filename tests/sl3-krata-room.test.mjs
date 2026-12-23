import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame } from '../src/game.js';
import { STATIONS } from '../src/data.js';
import { wideStationRoom } from '../src/room-art-assets.js';
import { makeRoom, walkSegmentInside } from '../src/room.js';
import { openAreasOf } from '../src/room-open-areas.js';
import { roomExit, nearRoomExit } from '../src/proximity.js';
import { exitStep } from '../src/exit-marker.js';
import { onRoomFloor, polygonContains } from './helpers/room-floor.mjs';
// ZA9: this file pins the old zone 1 rooms, still reachable with ?blockout=0; the live ones are in in1/in2/rm/rr/za9 tests.
globalThis.location??={search:'?blockout=0'};

const config = wideStationRoom('th', 'krata');
const def = STATIONS.find(({k}) => k === 'krata');
const fg = 'th-krata-front-v2.webp';
const jars = 'th-krata-jars-v1.webp';
const forge = 'th-krata-forge-v1.webp';
const shed = 'th-krata-shed-v1.webp';
const onFloor = (x,y) => onRoomFloor(config.walk, [x,y]);
const noop = () => {};

async function setup(t) {
  const keys = {}, handlers = {}, draws = [];
  const original = Object.fromEntries(['Image','requestAnimationFrame','cancelAnimationFrame','matchMedia',
    'addEventListener','removeEventListener','devicePixelRatio'].map(key => [key,globalThis[key]]));
  Object.assign(globalThis, {
    Image: class {
      get src() { return this.url; }
      set src(url) {
        this.url = url;
        if (url.includes('/rooms-wide/th-krata-')) {
          this.naturalWidth = 1716; this.naturalHeight = 916;
          queueMicrotask(() => this.onload?.());
        }
      }
    },
    requestAnimationFrame: () => 1, cancelAnimationFrame: noop,
    matchMedia: () => ({matches:true}), devicePixelRatio:1,
    addEventListener: (name, fn) => { keys[name] = fn; },
    removeEventListener: name => { delete keys[name]; },
  });
  const context = new Proxy({
    drawImage(im, ...args) { draws.push({src:im.src, args}); },
    fillText(value) { if (value === '👑') draws.push({src:'yama'}); },
    createRadialGradient: () => ({addColorStop:noop}),
  }, {get: (o,k) => o[k] ?? noop});
  const canvas = {
    getContext: () => context,
    getBoundingClientRect: () => ({left:0, top:0, width:1194, height:639}),
    addEventListener: (name, fn) => { handlers[name] = fn; },
    removeEventListener: noop,
  };
  const g = createGame();
  const room = makeRoom(canvas,g,def,config,config.image,null);
  t.after(() => { room.destroy(); Object.assign(globalThis, original); });
  room.start();
  await new Promise(resolve => setImmediate(resolve));
  room.tick(0);
  await new Promise(resolve => setImmediate(resolve));

  const at = () => room.pos().slice(0,2);
  function advance() {
    for (let i = 0; i < 45; i++) {
      draws.length = 0;
      room.tick(100);
      assert.ok(onFloor(...at()), `feet left the walk polygon at ${at()}`);
    }
    return at();
  }
  function click(point, reaches = true) {
    const [clientX,clientY] = room.project(point);
    handlers.pointerdown({clientX,clientY});
    const [x,y] = advance();
    if (reaches) assert.ok(Math.hypot(x-point[0],y-point[1]) < .009, `could not reach ${point} from ${[x,y]}`);
    return [x,y];
  }
  function hold(key) {
    keys.keydown({key, type:'keydown', target:{tagName:'BODY'}, preventDefault:noop});
    const result = advance();
    keys.keyup({key, type:'keyup', target:{tagName:'BODY'}, preventDefault:noop});
    return result;
  }
  function drawIndex(name) {
    const index = draws.findIndex(({src}) => src?.split('?')[0].endsWith(name));
    assert.notEqual(index, -1, name);
    return index;
  }
  function isBehind(name) {
    const back = drawIndex(config.image), actor = drawIndex('yama'), rail = drawIndex(fg);
    assert.ok(actor < rail);
    for (const name of [jars,forge,shed,fg]) {
      const index = drawIndex(name);
      assert.ok(index > back && index <= rail);
      assert.match(draws[index].src, /\?v=sl3-/);
      assert.deepEqual(draws[index].args, draws[back].args, 'cutout shares the backdrop projection');
    }
    return actor < drawIndex(name);
  }
  return {room, at, click, hold, isBehind};
}

test('SL3 keeps the stone courtyard, three pads, training and carpet reachable', async t => {
  const [walk] = config.walk;
  const points = [walk.poly, ...walk.holes].flat();
  assert.ok(points.length <= 40 && points.every(p => p.every(n => n >= 0 && n <= 1)));
  const exit = roomExit('krata','th',config);
  for (const target of [config.me, config.act, config.crew, ...config.souls, [exit.x,exit.y]]) {
    assert.ok(onFloor(...target), String(target));
  }
  const {room, at, click, hold} = await setup(t);
  let latch = exitStep({at:nearRoomExit(at(),exit), latched:true});
  assert.equal(latch.fire,false);
  click([.50,.70]);
  latch = exitStep({at:nearRoomExit(at(),exit), latched:latch.latched});
  click(config.crew);
  for (const target of config.souls) click(target);
  click(config.act);
  assert.ok(room.inReach());
  click([.63,.73]);
  const front = hold('ArrowDown');
  assert.ok(front[1] > .797 && front[1] < .813, String(front));
  assert.deepEqual(hold('ArrowDown'),front);
  click([.50,.72]);
  click([exit.x,exit.y]);
  assert.ok(exitStep({at:nearRoomExit(at(),exit), latched:latch.latched}).fire);
});

test('SL3 stops at the jar, forge and shed bases; each occluder sorts by Yama’s feet', async t => {
  for (const p of [[.124,.599],[.799,.634],[.902,.700],[.65,.85]]) assert.equal(onFloor(...p),false,String(p));
  assert.equal(walkSegmentInside(.126,.56,.126,.648,onFloor),false);
  const {click, hold, isBehind} = await setup(t);
  click([.50,.70]); click([.37,.54]); click([.19,.54]); click([.126,.563]);
  const backOfJars = hold('ArrowDown');
  assert.ok(backOfJars[1] > .57 && backOfJars[1] < .581, String(backOfJars));
  assert.equal(isBehind(jars),true);
  assert.deepEqual(hold('ArrowDown'),backOfJars);
  const snapped = click([.126,.589],false);
  assert.ok(snapped[1] < .582, String(snapped));
  click([.165,.558]); click([.164,.648]); click([.129,.648]);
  assert.equal(isBehind(jars),false);
  const frontOfJars = hold('ArrowUp');
  assert.ok(frontOfJars[1] > .630 && frontOfJars[1] < .642, String(frontOfJars));
  assert.equal(isBehind(jars),false);
  assert.deepEqual(hold('ArrowUp'),frontOfJars);

  click([.177,.648]); click([.58,.59]); click([.69,.53]); click([.796,.548]);
  const backOfForge = hold('ArrowDown');
  assert.ok(backOfForge[1] > .55 && backOfForge[1] < .57, String(backOfForge));
  assert.equal(isBehind(forge),true);
  assert.deepEqual(hold('ArrowDown'),backOfForge);
  click([.696,.54]); click([.696,.738]); click([.788,.742]);
  const frontOfForge = hold('ArrowUp');
  assert.ok(frontOfForge[1] > .710 && frontOfForge[1] < .724, String(frontOfForge));
  assert.equal(isBehind(forge),false);
  assert.deepEqual(hold('ArrowUp'),frontOfForge);
  click([.788,.774]); click([.89,.776]);
  assert.equal(isBehind(shed),false);
  const frontOfShed = hold('ArrowUp');
  assert.ok(frontOfShed[1] > .756 && frontOfShed[1] < .772, String(frontOfShed));
  assert.deepEqual(hold('ArrowUp'),frontOfShed);
});

test('SL3 cloud mask covers the buildings, stone and front rail while leaving the lava and cliffs out', () => {
  const {cloud} = openAreasOf(config.image);
  const shaded = (x,y) => cloud.filter(ring => polygonContains(ring,[x/1200,y/641])).length % 2 === 1;
  for (const target of [[600,88],[258,45],[116,279],[499,400],[974,363],[1090,268],
    [784,530],[435,561],[599,620]]) assert.ok(shaded(...target), String(target));
  for (const target of [[809,30],[936,99],[981,167],[1100,181],[147,102],[154,193],
    [1064,320],[1157,339],[266,581],[907,592],[102,565],[74,450]]) assert.equal(shaded(...target),false,String(target));
  assert.notDeepEqual(openAreasOf(wideStationRoom('asia','krata').image).cloud, openAreasOf(config.image).cloud);
});
