import { isTownZone } from '../src/zone-skin.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// Load the same manifest, scene masks and building alpha footprints as the browser.
const manifest = JSON.parse(readFileSync(new URL('../img/manifest.json', import.meta.url)));
globalThis.fetch = async () => ({ ok:true, json:async () => manifest });
const dimensions = new Map();
globalThis.Image = class {
  set src(src) {
    this._src = src;
    const path=new URL(`../${src}`, import.meta.url);
    if (!existsSync(path)) return;
    if (!dimensions.has(src)) dimensions.set(src,JSON.parse(execFileSync('python3', ['-c',
      'from PIL import Image; import json,sys; print(json.dumps(Image.open(sys.argv[1]).size))',
      fileURLToPath(path)],{encoding:'utf8'})));
    [this.naturalWidth,this.naturalHeight]=dimensions.get(src);
    this.onload?.();
  }
  get src() { return this._src; }
};
const pixels = new Map();
globalThis.document = { documentElement:{}, createElement: () => ({ getContext: () => {
  let source, width, height;
  return new Proxy({
    drawImage(im, x, y, w, h) { source = im.src; width = w ?? im.naturalWidth ?? im.width; height = h ?? im.naturalHeight ?? im.height; },
    createImageData(w, h) { return { data:new Uint8ClampedArray(w * h * 4) }; },
    createRadialGradient() { return { addColorStop() {} }; },
    getTransform() { return { a:1, d:1, e:0, f:0 }; },
    createLinearGradient() { return { addColorStop() {} }; },
    putImageData() {},
    getImageData(x,y,rw,rh) {
      if(!source)return {data:new Uint8ClampedArray((rw||width||1)*(rh||height||1)*4)};
      const key = `${source}:${width}:${height}`;
      if (!pixels.has(key)) pixels.set(key, execFileSync('python3', ['-c',
        'from PIL import Image; import sys; im=Image.open(sys.argv[1]).convert("RGBA"); sys.stdout.buffer.write(im.resize((int(sys.argv[2]),int(sys.argv[3])), Image.Resampling.BILINEAR).tobytes())',
        fileURLToPath(new URL(`../${source}`, import.meta.url)), `${width}`, `${height}`], { maxBuffer:64_000_000 }));
      return { data:pixels.get(key) };
    },
  }, { get: (target, key) => key in target ? target[key] : () => {} });
} }) };
const { createGame } = await import('../src/game.js');
const { STATIONS, ZONES, SPOTS, SCENE, BUILD_TIME, REPAIR_TIME, syncSceneZone } = await import('../src/data.js');
const { receiveLamp } = await import('../src/lamp.js');
const { render } = await import('../src/scene.js');
const { bindZone, hiddenAt } = await import('../src/art.js');
const { buildWalk, canWalk, findPath, nearestWalk, resetWalk, setBlocks } = await import('../src/walk.js?v=k1d');
await new Promise(resolve => setImmediate(resolve));

function setup(zone = 'th') {
  const g = createGame();g.bossCleared.th=true;
  g.saveSlot = null; // Snapshot checks below use in-memory saves.
  g.zone = zone; syncSceneZone(zone); bindZone(() => g.zone); resetWalk(); setBlocks([], []);
  g.coin = 100000; g.level = 5;
  receiveLamp(g);   // FB3-T5: the Mirror Tower opens with Sita's lamp, not with rank 5 - this fixture builds every station
  // Satisfy story gates so this fixture exercises construction, not progression.
  g.zoneEventStatus = () => 'cleared';
  assert.equal(g.hire('dam'), true);
  const image = src => ({ src:`img/${src}.webp`, naturalWidth:1678, naturalHeight:937 });
  const bg = image(ZONES.find(z => z.k === zone).scene);
  assert.equal(buildWalk(bg, zone === 'west' ? image('scene-v2-opt') : bg), !isTownZone(zone));
  assert.equal(canWalk(SPOTS.bench.x, SPOTS.bench.y), true, 'town streets or scene mask provide navigation');
  return g;
}
function allBuildings(g) {
  g.stations = [];
  for (const def of STATIONS) {
    assert.equal(g.build(def.k), true, def.k);
    const st = g.stations.at(-1);
    st.build = 0; st.buildWait = false;
    for (const c of g.builders()) c.buildK = null;
  }
  g.syncBlocks(true);
}
function startJob(g, key, mode, owner = 'taan') {
  g.crewOf(owner === 'taan' ? 'dam' : 'taan').at = 'krata';
  if (mode === 'build') {
    g.stations = g.stations.filter(st => st.def.k !== key);
    assert.equal(g.build(key), true);
  } else {
    g.stations.find(st => st.def.k === key).fire = 100;
    assert.equal(g.repairStation(key), true);
  }
  return g.stations.find(st => st.def.k === key);
}
function arrive(g, st, mode, dt = 16) {
  let frames = 0;
  while (st[`${mode}Wait`] && frames++ < Math.ceil(30000 / dt) + 2) g.stepWorld(dt);
  assert.equal(st[`${mode}Wait`], false, `${g.zone}/${st.def.k}/${mode}`);
  const c = g.crew.find(c => c.buildK === st.def.k);
  assert.ok(c, 'ownership remains until work finishes');
  assert.equal(canWalk(c.x, c.y), true, 'work position is walkable');
  assert.equal(c.path, null, 'worker stays at the work position');
  assert.ok(st[mode] >= Date.now() + (mode === 'build' ? BUILD_TIME : REPAIR_TIME) - 1000);
  return c;
}

test('all stations in all four zones: both builders arrive for build and repair among other buildings', () => {
  let natural = 0, recovered = 0;
  for (const zone of ZONES) for (const key of STATIONS.map(s => s.k))
    for (const mode of ['build','repair']) for (const owner of ['taan','dam']) {
      const g = setup(zone.k); allBuildings(g);
      const st = startJob(g, key, mode, owner);
      const c = g.crewOf(owner);
      [c.x,c.y] = nearestWalk(SPOTS.bench.x, SPOTS.bench.y); c.path = null;
      // Exercise the full matrix at a supported 48 ms frame; the focused cases still use 16 ms.
      arrive(g, st, mode, 48);
      assert.equal(g.stations.some(s => !s.build && hiddenAt(s.def, c.x, c.y)), false,
        `${zone.k}/${key}: worker visible`);
      if (st.arrivalElapsed < 30000) natural++; else { recovered++; console.log(`Recovered: ${zone.k}/${key}/${mode}/${owner}`); }
    }
  console.log(`Arrival matrix: ${natural} walked, ${recovered} recovered at timeout`);
  assert.equal(recovered, 0, 'all connected routes must finish before the fallback');
});

test('blocked definition point plus mob: build and repair reach a walkable visible work point', () => {
  for (const mode of ['build','repair']) {
    const g = setup(); allBuildings(g);
    const st = startJob(g, 'lan', mode);
    const { x,y } = st.def;
    // Use one static test footprint. Re-applying it each frame would invalidate the path grid.
    setBlocks([[x-24,y-24,x+24,y+24]], []);
    g.syncBlocks = () => {};
    assert.equal(canWalk(x,y), false);
    const c = g.crewOf('taan'); [c.x,c.y] = nearestWalk(SPOTS.bench.x, SPOTS.bench.y); c.path = null; c.wait = 3000;
    // Repair is requested before the mob appears, as canRepair intentionally requires a clear map.
    g.mobs = [{ id:1900, x:SPOTS.bench.x+100, y:SPOTS.bench.y, hp:100, kind:0 }];
    arrive(g, st, mode);
    assert.ok(Math.hypot(c.x-x,c.y-y) >= 24);
  }
});

test('disconnected route recovers after 30 active seconds, preserving elapsed time on reload and pause', () => {
  for (const mode of ['build','repair']) {
    let g = setup(); allBuildings(g);
    let st = startJob(g, 'lan', mode);
    const trap = game => {
      // K1d: a closed ring of blocks on the painted central plaza (the old ring sat on the retired plaza).
      game.syncBlocks = () => setBlocks([
        [1830,1070,1850,1130], [1890,1070,1910,1130], [1830,1070,1910,1090], [1830,1110,1910,1130],
      ], []);
      game.syncBlocks();
    };
    const c = g.crewOf('taan'); c.x = 1870; c.y = 1100; c.path = null;
    trap(g);
    assert.equal(canWalk(c.x,c.y), true, `trap start ${mode}`);
    for (let i = 0; i < 100; i++) g.stepWorld(120);
    assert.equal(st[`${mode}Wait`], true);
    assert.equal(st.arrivalElapsed, 12000);
    const saved = JSON.parse(JSON.stringify(g.snapshot()));
    g = setup(); assert.equal(g.restore(saved), true); trap(g);
    st = g.stations.find(st => st.def.k === 'lan');
    assert.equal(st.arrivalElapsed, 12000);
    g.paused = true;
    const before = [g.crewOf('taan').x,g.crewOf('taan').y];
    g.stepWorld(180000);
    assert.deepEqual([g.crewOf('taan').x,g.crewOf('taan').y], before);
    assert.equal(st.arrivalElapsed, 12000);
    g.paused = false;
    // A delayed frame after a tab switch contributes at most one normal frame.
    g.stepWorld(180000);
    assert.equal(st.arrivalElapsed, 12120);
    arrive(g, st, mode, 120);
    assert.equal(st.arrivalElapsed, 30000);
  }
});

test('escort suspends arrival, then releases the worker; battle help keeps the job owner', () => {
  for (const mode of ['build','repair']) {
    const g = setup(); allBuildings(g);
    const st = startJob(g, 'lan', mode);
    const c = g.crewOf('taan'); c.x = SPOTS.bench.x; c.y = SPOTS.bench.y;
    g.party.members = ['taan'];
    g.startBattle({ id:701, name:'คู่ซ้อม', who:'คู่ซ้อม', sp:1, deserved:20 });
    g.battle.foeHp = 10000;
    assert.equal(g.battleAct('crew:taan'), true);
    assert.equal(c.buildK, st.def.k);
    assert.equal(st[`${mode}Wait`], true);
    g.battle = null; g.paused = false;
    c.escort = 123;
    g.transits = [{ id:123, crew:c.k, arriveAt:Date.now()+10000 }];
    g.stepWorld(16);
    assert.equal(st[`${mode}Wait`], true);
    assert.equal(st.arrivalElapsed, 0);
    g.transits[0].arriveAt = Date.now()-1;
    arrive(g, st, mode);
    assert.equal(c.escort, null);
  }
});

test('two builds approach concurrently and retain each owner and build-work render state', () => {
  const g = setup();
  assert.equal(g.build('lan'), true); assert.equal(g.build('krajok'), true);
  for (const c of g.builders()) { c.x = SPOTS.bench.x; c.y = SPOTS.bench.y; }
  const sites = ['lan','krajok'].map(k => g.stations.find(st => st.def.k === k));
  for (let i = 0; i < 1877 && sites.some(st => st.buildWait); i++) g.stepWorld(16);
  for (const [i,st] of sites.entries()) {
    assert.equal(st.buildWait, false);
    assert.equal(g.crewOf(i === 0 ? 'taan' : 'dam').buildK, st.def.k);
  }
  const drawn = [];
  const ctx = new Proxy({ canvas:{ width:SCENE.w, height:SCENE.h },
    drawImage(im) { drawn.push(im.src); },
    measureText() { return { width:10 }; },
    getTransform() { return { a:1, d:1, e:0, f:0 }; },
    createRadialGradient() { return { addColorStop() {} }; },
    createLinearGradient() { return { addColorStop() {} }; },
  }, { get(target, key) { return key in target ? target[key] : () => {}; } });
  render(ctx, g, 0, null, null);
  for (const owner of ['taan','dam']) assert.ok(drawn.includes(`img/crew-${owner}-build-work.webp`), owner);
});

test('Thai city quarry is reachable from the civic square before bounded recovery', () => {
  const g = setup(); allBuildings(g);
  const st = startJob(g, 'lan', 'build');
  const c = g.crewOf('taan');
  [c.x,c.y] = nearestWalk(SPOTS.bench.x, SPOTS.bench.y); c.path = null;
  arrive(g, st, 'build');
  assert.ok(st.arrivalElapsed < 30000, 'connected city streets allow natural arrival');
  assert.equal(canWalk(...c.workTarget), true, 'work target lies on the declared city floor');
  assert.ok(Math.hypot(c.x-c.workTarget[0],c.y-c.workTarget[1]) <= 42);
});
