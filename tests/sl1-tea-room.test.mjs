import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame } from '../src/game.js';
import { STATIONS } from '../src/data.js';
import { makeRoom } from '../src/room.js';
import { teaBackground, teaRoom, TEA_REST_TOTAL_MS } from '../src/tea-recovery.js';
import { nearRoomExit, roomExit } from '../src/proximity.js';
import { exitStep } from '../src/exit-marker.js';
import { onRoomFloor } from './helpers/room-floor.mjs';
// ZA9: this file pins the old zone 1 rooms, still reachable with ?blockout=0; the live ones are in in1/in2/rm/rr/za9 tests.
globalThis.location??={search:'?blockout=0'};

const bg = teaBackground('th');
const rail = 'img/rooms-wide/th-tea-front-v2.webp';
const table = 'img/rooms-wide/th-tea-table-v2.webp';
const def = STATIONS.find(({k}) => k === 'tea');
const config = teaRoom('th');
const onFloor = at => onRoomFloor(config.walk, at);
const keys = {};
const noop = () => {};

globalThis.addEventListener = (name, fn) => { keys[name] = fn; };
globalThis.removeEventListener = name => { delete keys[name]; };
globalThis.requestAnimationFrame = () => 1;
globalThis.cancelAnimationFrame = noop;
globalThis.devicePixelRatio = 1;
globalThis.matchMedia = () => ({matches: true});
globalThis.Image = class {
  get src() { return this.url; }
  set src(url) {
    this.url = url;
    if ([bg, rail, table].includes(url.split('?')[0])) {
      this.naturalWidth = 1672;
      this.naturalHeight = 941;
      queueMicrotask(() => this.onload?.());
    } else {
      this.onerror?.();
    }
  }
};

async function fixture(t) {
  const calls = [];
  const context = new Proxy({
    drawImage(im, ...args) { calls.push([im.src, ...args]); },
    fillText(text) { if (text === '👑') calls.push(['yama']); },
    createRadialGradient: () => ({addColorStop: noop}),
  }, {get: (o, k) => o[k] ?? noop});
  const handlers = {};
  const canvas = {
    getContext: () => context,
    getBoundingClientRect: () => ({left: 0, top: 0, width: 1248, height: 669}),
    addEventListener: (name, fn) => { handlers[name] = fn; },
    removeEventListener: noop,
  };
  const g = createGame();
  g.save = () => true;
  g.onChange = noop;
  g.hp = 1;
  g.mp = 0;
  const room = makeRoom(canvas, g, def, config, bg, null);
  t.after(() => room.destroy());
  room.start();
  await new Promise(resolve => setImmediate(resolve));
  room.tick(0);
  await new Promise(resolve => setImmediate(resolve));

  const position = () => room.pos().slice(0, 2);
  const advance = () => {
    for (let i = 0; i < 30; i++) {
      calls.length = 0;
      room.tick(100);
      assert.ok(onFloor(position()), `feet stay on the walk polygon at ${position()}`);
    }
  };
  const click = point => {
    const [clientX, clientY] = room.project(point);
    handlers.pointerdown({clientX, clientY});
    advance();
  };
  const press = key => {
    keys.keydown({key, type: 'keydown', target: {tagName: 'BODY'}, preventDefault: noop});
    advance();
    keys.keyup({key, type: 'keyup', target: {tagName: 'BODY'}, preventDefault: noop});
  };
  return {room, calls, click, press, position};
}

test('SL1 floor follows one normalized polygon and stops keyboard movement at the front rail and bed', async t => {
  assert.equal(config.walk.length, 1);
  assert.ok(config.walk[0].poly.length <= 40);
  assert.ok(config.walk[0].poly.every(p => p.length === 2 && p.every(n => n >= 0 && n <= 1)));
  for (const p of [config.me, config.wake, [.50,.94], [.16,.53], [.91,.63]]) assert.ok(onFloor(p), String(p));
  for (const p of [config.bed, [.27,.77], [.87,.82], [.50,.27]]) assert.equal(onFloor(p), false, String(p));

  const {click, press, position} = await fixture(t);
  click([.27,.67]);
  press('ArrowDown');
  const atRail = position();
  assert.ok(atRail[1] > .71 && atRail[1] < .732, String(atRail));
  press('ArrowDown');
  assert.deepEqual(position(), atRail);

  click([.50,.625]);
  click([.736,.585]);
  press('ArrowUp');
  const atBed = position();
  assert.ok(atBed[1] > .52 && atBed[1] < .534, String(atBed));
  press('ArrowUp');
  assert.deepEqual(position(), atBed);
});

test('SL1 seat, bed and stairs are reachable through room pointer movement', async t => {
  const {room, click, position} = await fixture(t);
  const exit = roomExit('tea', 'th', config);
  const transition = exitStep({at: nearRoomExit(position(), exit), latched: true});
  assert.deepEqual(transition, {latched: true, fire: false}, 'the entrance does not trigger a bounce out');

  click(config.act);
  assert.ok(onFloor(position()));
  assert.ok(room.inReach());
  assert.ok(room.setSit(true));
  room.skipJump();
  assert.deepEqual(position(), config.act);
  assert.ok(room.setSit(false));
  assert.ok(onFloor(position()));

  click([.445,.57]);  // clear the cushions before heading diagonally toward the bed
  click(config.bed);
  assert.ok(room.nearBed(), `bed click snaps to a reachable point at ${position()}`);
  assert.ok(room.setSleep());
  room.skipJump();
  assert.deepEqual(position(), config.bed);
  room.tick(TEA_REST_TOTAL_MS);
  assert.deepEqual(position(), config.wake);
  const leftStairs = exitStep({at: nearRoomExit(position(), exit), latched: transition.latched});
  assert.equal(leftStairs.latched, false);
  assert.ok(onFloor([exit.x, exit.y]));
  click([exit.x, exit.y]);
  assert.ok(exitStep({at: nearRoomExit(position(), exit), latched: leftStairs.latched}).fire);
});

test('SL2 table and cushions block walking from either side and preserve the table and rail draw order', async t => {
  for (const point of [[.29,.46], [.22,.50], [.33,.494], [.366,.447]]) {
    assert.equal(onFloor(point), false, `furniture footprint at ${point}`);
  }
  assert.equal(onFloor(config.act), false, 'the seat is reached by the tea action');
  const {calls, click, press, position} = await fixture(t);
  function drawOrder() {
    const [backdrop, yama, furniture, foreground] = [bg, 'yama', table, rail].map(
      name => calls.findIndex(([src]) => src?.split('?')[0] === name));
    assert.ok([backdrop, yama, furniture, foreground].every(index => index >= 0));
    for (const index of [furniture, foreground]) {
      assert.match(calls[index][0], /\?v=sl1-/);
      assert.deepEqual(calls[index].slice(1), calls[backdrop].slice(1), 'same crop/cover as the backdrop');
    }
    assert.ok(yama < foreground && furniture < foreground);
    return yama < furniture;
  }
  click([.29,.558]);
  press('ArrowUp');
  const front = position();
  assert.ok(front[1] >= .512 && front[1] < .525, String(front));
  assert.equal(drawOrder(), false, 'Yama draws in front right up against the cushions');
  press('ArrowUp');
  assert.deepEqual(position(), front);

  click([.42,.56]);
  click([.42,.411]);
  click([.348,.405]);
  click([.29,.385]);
  press('ArrowDown');
  const back = position();
  assert.ok(back[0] < .30 && back[1] < .409, String(back));
  assert.equal(drawOrder(), true, 'the table draws over Yama behind it');
  press('ArrowDown');
  assert.deepEqual(position(), back);
  click([.29,.59]);
  assert.ok(position()[1] < .409, 'a pointer target across the table cannot cross the footprint');
});
